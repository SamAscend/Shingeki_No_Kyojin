"use client";

import {
  Suspense,
  useCallback,
  useRef,
  useState,
  type RefObject,
} from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import * as THREE from "three";

import CharacterRenderer, {
  CharacterModelBoundary,
} from "../character/CharacterRenderer";
import OriginalCharacterModel from "../character/OriginalCharacterModel";
import TitanRenderer from "../titan/TitanRenderer";
import { resolveWorldCollisions } from "../../systems/CollisionSystem";
import type {
  CharacterProfile,
  TransformationEffect,
} from "../../systems/CharacterProfiles";
import {
  humanSprintStaminaDrain,
  humanStaminaRegeneration,
  maximumHumanStamina,
} from "../../systems/TitanAbilitySystem";
import {
  getTitanProfile,
  transformationCooldown,
  transformationDuration,
} from "../../systems/TitanRoster";

export type CameraMode = "first-person" | "third-person";
export type PlayerForm = "human" | "titan";

export type GameMetrics = {
  characterName: string;
  titanName: string;
  form: PlayerForm;
  transforming: boolean;
  transformationCooldown: number;
  health: number;
  maxHealth: number;
  titanHealth: number;
  titanMaxHealth: number;
  titanHeight: number;
  speed: number;
  altitude: number;
  fps: number;
  cameraMode: CameraMode;
  stamina: number;
  maxStamina: number;
  sprinting: boolean;
  abilityCooldown: number;
  abilityActiveRemaining: number;
};

type ControlName =
  | "forward"
  | "backward"
  | "left"
  | "right"
  | "jump"
  | "sprint"
  | "transform"
  | "specialAbility"
  | "viewToggle";
type Controls = Record<ControlName, boolean>;

type Props = {
  characterRef: RefObject<THREE.Group | null>;
  onMetrics: (metrics: GameMetrics) => void;
  onCameraModeChange: (mode: CameraMode) => void;
  profile: CharacterProfile;
  health: number;
  titanHealth: number;
  transported: boolean;
  paused: boolean;
  onTransformationEffect: (effect: TransformationEffect) => void;
  onTransformationBlast: (position: THREE.Vector3) => void;
  onAbilityActivated: (
    ability: ReturnType<typeof getTitanProfile>["ability"],
    origin: THREE.Vector3,
    direction: THREE.Vector3,
    createdAt: number,
  ) => void;
  onModelError: (message: string) => void;
};

const fixedStep = 1 / 120;
const gravity = 22;

export default function GameController({
  characterRef,
  onMetrics,
  onCameraModeChange,
  profile,
  health,
  titanHealth,
  transported,
  paused,
  onTransformationEffect,
  onTransformationBlast,
  onAbilityActivated,
  onModelError,
}: Props) {
  const titan = getTitanProfile(profile.id);
  const velocity = useRef(new THREE.Vector3());
  const stamina = useRef(maximumHumanStamina);
  const isSprinting = useRef(false);
  const sprintExhausted = useRef(false);
  const previousKeys = useRef<Partial<Controls>>({});
  const accumulator = useRef(0);
  const simulationTime = useRef(0);
  const metricsTimer = useRef(0);
  const smoothedFps = useRef(0);
  const transitionPhase = useRef<"human" | "toTitan" | "titan" | "toHuman">(
    "human",
  );
  const transitionRemaining = useRef(0);
  const transitionReadyAt = useRef(0);
  const transitionStartScale = useRef(1);
  const currentScale = useRef(1);
  const abilityReadyAt = useRef(0);
  const abilityActiveUntil = useRef(0);
  const humanModel = useRef<THREE.Group>(null);
  const titanModel = useRef<THREE.Group>(null);
  const [moving, setMoving] = useState(false);
  const [sprinting, setSprinting] = useState(false);
  const [abilityAnimationId, setAbilityAnimationId] = useState(0);
  const cameraMode = useRef<CameraMode>("third-person");
  const [, getKeys] = useKeyboardControls<ControlName>();
  const { camera } = useThree();
  const titanScale = titan.modelScale;
  const completeTransformation = useCallback(
    (toTitan: boolean) => {
      transitionPhase.current = toTitan ? "titan" : "human";
      if (!toTitan && humanModel.current && titanModel.current) {
        humanModel.current.visible = true;
        titanModel.current.visible = false;
      }
    },
    [],
  );

  useFrame((state, delta) => {
    const character = characterRef.current;
    if (!character) return;

    const keys = getKeys();
    if (paused || transported) {
      if (transported) velocity.current.set(0, 0, 0);
      previousKeys.current = { ...keys };
      accumulator.current = 0;
      return;
    }

    const justPressed = (key: ControlName) =>
      keys[key] && !previousKeys.current[key];

    accumulator.current += Math.min(delta, 0.1);
    while (accumulator.current >= fixedStep) {
      const position = character.position;
      const speed = velocity.current;

      if (justPressed("viewToggle")) {
        cameraMode.current =
          cameraMode.current === "first-person"
            ? "third-person"
            : "first-person";
        onCameraModeChange(cameraMode.current);
      }

      if (
        justPressed("transform") &&
        (transitionPhase.current === "human" ||
          transitionPhase.current === "titan") &&
        simulationTime.current >= transitionReadyAt.current
      ) {
        const toTitan = transitionPhase.current === "human";
        transitionStartScale.current = currentScale.current;
        transitionPhase.current = toTitan ? "toTitan" : "toHuman";
        transitionRemaining.current = transformationDuration;
        velocity.current.x = 0;
        velocity.current.z = 0;
        transitionReadyAt.current =
          simulationTime.current +
          transformationDuration +
          transformationCooldown;
        onTransformationEffect(titan.transformationAnimation);
        if (toTitan) {
          if (humanModel.current) humanModel.current.visible = false;
          if (titanModel.current) titanModel.current.visible = true;
          if (profile.id === "bram") {
            onTransformationBlast(
              character.getWorldPosition(new THREE.Vector3()),
            );
          }
        }
      }

      const transitionIsActive =
        transitionPhase.current === "toTitan" ||
        transitionPhase.current === "toHuman";
      const specialFormActive =
        transitionPhase.current === "titan" &&
        titan.specialForm !== undefined &&
        simulationTime.current < abilityActiveUntil.current &&
        titan.ability.effect === "special-form";
      if (transitionIsActive) {
        speed.x = THREE.MathUtils.damp(speed.x, 0, 12, fixedStep);
        speed.z = THREE.MathUtils.damp(speed.z, 0, 12, fixedStep);
        transitionRemaining.current = Math.max(
          0,
          transitionRemaining.current - fixedStep,
        );
        const progress =
          1 - transitionRemaining.current / transformationDuration;
        const easedProgress = THREE.MathUtils.smoothstep(progress, 0, 1);
        const fromScale = transitionStartScale.current;
        const toScale =
          transitionPhase.current === "toTitan" ? titanScale : 1;
        currentScale.current = THREE.MathUtils.lerp(
          fromScale,
          toScale,
          easedProgress,
        );
        if (transitionRemaining.current === 0) {
          completeTransformation(transitionPhase.current === "toTitan");
        }
      } else {
        const targetScale =
          transitionPhase.current !== "titan"
            ? 1
            : specialFormActive
              ? (titan.specialForm?.modelScale ?? titanScale)
              : titanScale;
        currentScale.current = THREE.MathUtils.damp(
          currentScale.current,
          targetScale,
          8,
          fixedStep,
        );
      }
      character.scale.setScalar(currentScale.current);

      if (justPressed("jump") && position.y <= 0.02) {
        const canJump =
          transitionPhase.current === "human" || titan.canJump;
        if (canJump) speed.y = transitionPhase.current === "human" ? 8.5 : 6.5;
      }

      const formCanMove = !transitionIsActive;
      const forwardAmount = Number(keys.forward) - Number(keys.backward);
      const rightAmount = Number(keys.right) - Number(keys.left);
      const hasMovementInput =
        forwardAmount !== 0 || rightAmount !== 0;
      const isTitan = transitionPhase.current === "titan";
      if (!keys.sprint && stamina.current >= 10) {
        sprintExhausted.current = false;
      }
      const sprintingNow =
        !isTitan &&
        formCanMove &&
        keys.sprint &&
        hasMovementInput &&
        !sprintExhausted.current &&
        stamina.current > 0;
      if (sprintingNow) {
        stamina.current = Math.max(
          0,
          stamina.current - humanSprintStaminaDrain * fixedStep,
        );
      } else {
        stamina.current = Math.min(
          maximumHumanStamina,
          stamina.current + humanStaminaRegeneration * fixedStep,
        );
      }
      if (stamina.current === 0) sprintExhausted.current = true;
      isSprinting.current = sprintingNow && stamina.current > 0;

      if (
        justPressed("specialAbility") &&
        isTitan &&
        formCanMove &&
        simulationTime.current >= abilityReadyAt.current
      ) {
        const ability = titan.ability;
        const origin = character.getWorldPosition(new THREE.Vector3());
        const direction = new THREE.Vector3(
          Math.sin(character.rotation.y),
          0,
          Math.cos(character.rotation.y),
        );
        abilityReadyAt.current = simulationTime.current + ability.cooldown;
        abilityActiveUntil.current =
          simulationTime.current + ability.duration;
        setAbilityAnimationId((id) => id + 1);
        onAbilityActivated(
          ability,
          origin,
          direction,
          state.clock.elapsedTime,
        );
      }

      const activeTitanSpeedMultiplier =
        titan.ability.effect === "charge"
          ? 1.7
          : titan.ability.effect === "speed-boost"
            ? 1.45
            : 1;
      const maxSpeed = isTitan
        ? titan.speed *
          (simulationTime.current < abilityActiveUntil.current
            ? activeTitanSpeedMultiplier
            : 1)
        : 5 *
          profile.humanMovementMultiplier *
          (sprintingNow && stamina.current > 0
            ? profile.sprintMultiplier
            : 1);
      if (formCanMove && hasMovementInput) {
        const cameraForward = camera.getWorldDirection(new THREE.Vector3());
        cameraForward.y = 0;
        if (cameraForward.lengthSq() < 0.0001) {
          cameraForward.set(0, 0, -1);
        }
        cameraForward.normalize();
        const cameraRight = new THREE.Vector3()
          .crossVectors(cameraForward, new THREE.Vector3(0, 1, 0))
          .normalize();
        const direction = cameraForward
          .multiplyScalar(forwardAmount)
          .addScaledVector(cameraRight, rightAmount)
          .normalize();
        const acceleration = isTitan ? 11 : 24;
        speed.x += direction.x * acceleration * fixedStep;
        speed.z += direction.z * acceleration * fixedStep;

        const facing = Math.atan2(direction.x, direction.z);
        character.rotation.y = THREE.MathUtils.damp(
          character.rotation.y,
          facing,
          isTitan ? 2.4 : 9,
          fixedStep,
        );
      }
      const horizontalSpeed = Math.hypot(speed.x, speed.z);
      if (horizontalSpeed > maxSpeed) {
        const factor = maxSpeed / horizontalSpeed;
        speed.x *= factor;
        speed.z *= factor;
      }

      speed.y -= gravity * fixedStep;
      const damping = Math.exp(
        -(position.y <= 0.02 ? (isTitan ? 2.1 : 3.2) : 1.5) * fixedStep,
      );
      speed.x *= damping;
      speed.z *= damping;

      const previousPosition = position.clone();
      position.addScaledVector(speed, fixedStep);
      resolveWorldCollisions(
        position,
        speed,
        simulationTime.current,
        previousPosition,
        currentScale.current,
        isTitan
          ? specialFormActive
            ? (titan.specialForm?.collisionRadiusMultiplier ??
              titan.collisionRadiusMultiplier)
            : titan.collisionRadiusMultiplier
          : 1,
      );

      if (position.y < 0) {
        position.y = 0;
        if (speed.y < 0) speed.y = 0;
      }

      simulationTime.current += fixedStep;
      previousKeys.current = { ...keys };
      accumulator.current -= fixedStep;
    }

    metricsTimer.current += delta;
    if (metricsTimer.current >= 0.1) {
      const currentFps = delta > 0 ? 1 / delta : 0;
      const horizontalSpeed = Math.hypot(velocity.current.x, velocity.current.z);
      setMoving(horizontalSpeed > 0.65);
      setSprinting(isSprinting.current && horizontalSpeed > 0.65);
      smoothedFps.current =
        smoothedFps.current === 0
          ? currentFps
          : THREE.MathUtils.lerp(smoothedFps.current, currentFps, 0.2);
      const isTitan = transitionPhase.current === "titan";
      onMetrics({
        characterName: profile.name,
        titanName: titan.name,
        form: isTitan ? "titan" : "human",
        transforming:
          transitionPhase.current === "toTitan" ||
          transitionPhase.current === "toHuman",
        transformationCooldown: Math.max(
          0,
          transitionReadyAt.current - simulationTime.current,
        ),
        health,
        maxHealth: 100,
        titanHealth,
        titanMaxHealth: titan.health,
        titanHeight:
          titan.specialForm &&
          isTitan &&
          simulationTime.current < abilityActiveUntil.current &&
          titan.ability.effect === "special-form"
            ? titan.specialForm.displayHeight
            : titan.displayHeight,
        speed: Math.hypot(horizontalSpeed, velocity.current.y),
        altitude: character.position.y,
        fps: smoothedFps.current,
        cameraMode: cameraMode.current,
        stamina: stamina.current,
        maxStamina: maximumHumanStamina,
        sprinting: isSprinting.current && horizontalSpeed > 0.65,
        abilityCooldown: Math.max(
          0,
          abilityReadyAt.current - simulationTime.current,
        ),
        abilityActiveRemaining: Math.max(
          0,
          abilityActiveUntil.current - simulationTime.current,
        ),
      });
      metricsTimer.current = 0;
    }
  });

  return (
    <group ref={characterRef} position={[0, 0, 0]}>
      <group ref={humanModel}>
        {profile.modelPath ? (
          <CharacterModelBoundary
            resetKey={profile.modelPath}
            fallback={null}
            onError={(error) => onModelError(error.message)}
          >
            <Suspense fallback={null}>
              <CharacterRenderer
                modelPath={profile.modelPath}
                modelScale={profile.modelScale}
                modelRotationY={profile.modelRotationY}
                moving={moving}
              />
            </Suspense>
          </CharacterModelBoundary>
        ) : (
          <OriginalCharacterModel
            profile={profile}
            moving={moving}
            sprinting={sprinting}
          />
        )}
      </group>
      <group ref={titanModel} visible={false}>
        <TitanRenderer
          profile={titan}
          moving={moving}
          abilityTrigger={abilityAnimationId}
        />
      </group>
    </group>
  );
}
