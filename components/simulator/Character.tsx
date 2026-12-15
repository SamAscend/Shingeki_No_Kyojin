"use client";

import { Suspense, useRef, useState, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import * as THREE from "three";

import CharacterRenderer, {
  CharacterModelBoundary,
} from "../character/CharacterRenderer";
import OriginalCharacterModel from "../character/OriginalCharacterModel";
import { resolveWorldCollisions } from "../../systems/CollisionSystem";
import {
  findGrappleTarget,
  getGrappleSideOffset,
} from "../../systems/GrappleController";
import type {
  AbilityEffect,
  CharacterProfile,
} from "../../systems/CharacterProfiles";

type ControlName =
  | "forward"
  | "backward"
  | "left"
  | "right"
  | "jump"
  | "grappleLeft"
  | "grappleRight"
  | "boost"
  | "aimUp"
  | "aimDown"
  | "ability";

type Controls = Record<ControlName, boolean>;

type Tether = {
  id: number;
  side: "left" | "right";
  anchor: THREE.Vector3;
  length: number;
};

export type CameraMode = "first-person" | "third-person";

export type FlightMetrics = {
  speed: number;
  altitude: number;
  tetherCount: number;
  leftTethered: boolean;
  rightTethered: boolean;
  boosting: boolean;
  characterName: string;
  abilityActive: boolean;
  transformed: boolean;
  fps: number;
};

export type CharacterMetrics = FlightMetrics & {
  cameraMode: CameraMode;
};

type Props = {
  characterRef: RefObject<THREE.Group | null>;
  onMetrics: (metrics: FlightMetrics) => void;
  profile: CharacterProfile;
  paused: boolean;
  onAbilityEffect: (effect: AbilityEffect) => void;
  onModelError: (message: string) => void;
};

const fixedStep = 1 / 120;
const gravity = 18;

function getHookPosition(
  position: THREE.Vector3,
  rotation: THREE.Euler,
  side: "left" | "right",
  scale: number,
) {
  return position
    .clone()
    .add(
      new THREE.Vector3(
        getGrappleSideOffset(side) * scale,
        1.3 * scale,
        0.15 * scale,
      ).applyEuler(rotation),
    );
}

function Cable({
  player,
  anchor,
  side,
}: {
  player: RefObject<THREE.Group | null>;
  anchor: THREE.Vector3;
  side: "left" | "right";
}) {
  const mesh = useRef<THREE.Mesh>(null);
  const marker = useRef<THREE.Mesh>(null);
  const start = useRef(new THREE.Vector3());
  const direction = useRef(new THREE.Vector3());
  const up = useRef(new THREE.Vector3(0, 1, 0));

  useFrame(() => {
    if (!player.current || !mesh.current || !marker.current) return;

    start.current.copy(
      getHookPosition(
        player.current.position,
        player.current.rotation,
        side,
        player.current.scale.x,
      ),
    );
    direction.current.copy(anchor).sub(start.current);
    const distance = direction.current.length();

    if (distance < 0.01) {
      mesh.current.visible = false;
      marker.current.visible = false;
      return;
    }

    mesh.current.visible = true;
    marker.current.visible = true;
    mesh.current.position.copy(start.current).add(anchor).multiplyScalar(0.5);
    mesh.current.quaternion.setFromUnitVectors(
      up.current,
      direction.current.normalize(),
    );
    mesh.current.scale.set(1, distance, 1);
    marker.current.position.copy(anchor);
  });

  return (
    <>
      <mesh ref={mesh}>
        <cylinderGeometry args={[0.018, 0.018, 1, 8]} />
        <meshStandardMaterial
          color="#d8dce0"
          emissive="#536575"
          emissiveIntensity={0.25}
          metalness={0.75}
          roughness={0.3}
        />
      </mesh>
      <mesh ref={marker}>
        <sphereGeometry args={[0.13, 12, 10]} />
        <meshStandardMaterial
          color="#f2c56b"
          emissive="#d89039"
          emissiveIntensity={0.75}
          roughness={0.55}
        />
      </mesh>
    </>
  );
}

export default function Character({
  characterRef,
  onMetrics,
  profile,
  paused,
  onAbilityEffect,
  onModelError,
}: Props) {
  const velocity = useRef(new THREE.Vector3());
  const previousKeys = useRef<Partial<Controls>>({});
  const tethersRef = useRef<Tether[]>([]);
  const aimPitch = useRef(0);
  const formScale = useRef(1);
  const transformedRef = useRef(false);
  const abilityActiveRef = useRef(false);
  const abilityActiveUntil = useRef(0);
  const abilityReadyAt = useRef(0);
  const accumulator = useRef(0);
  const simulationTime = useRef(0);
  const metricsTimer = useRef(0);
  const smoothedFps = useRef(0);
  const [visibleTethers, setVisibleTethers] = useState<Tether[]>([]);
  const [transformed, setTransformed] = useState(false);
  const [abilityActive, setAbilityActive] = useState(false);
  const [moving, setMoving] = useState(false);
  const [, getKeys] = useKeyboardControls<ControlName>();
  const { camera } = useThree();

  useFrame((_, delta) => {
    const character = characterRef.current;
    if (!character) return;

    const keys = getKeys();
    if (paused) {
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

      if (justPressed("jump")) {
        if (tethersRef.current.length > 0) {
          tethersRef.current = [];
          setVisibleTethers([]);
        } else if (position.y <= 0.02) {
          speed.y = 8.5;
        }
      }

      aimPitch.current = THREE.MathUtils.clamp(
        aimPitch.current +
          (Number(keys.aimUp) - Number(keys.aimDown)) * 1.1 * fixedStep,
        -1.15,
        1.15,
      );

      if (justPressed("ability")) {
        if (profile.ability === "shift") {
          const nextTransformed = !transformedRef.current;
          transformedRef.current = nextTransformed;
          setTransformed(nextTransformed);
          if (nextTransformed) {
            tethersRef.current = [];
            setVisibleTethers([]);
            onAbilityEffect(profile.effect);
          }
        } else if (simulationTime.current >= abilityReadyAt.current) {
          abilityActiveUntil.current =
            simulationTime.current + profile.abilityDuration;
          abilityReadyAt.current =
            abilityActiveUntil.current + profile.abilityCooldown;
          abilityActiveRef.current = true;
          setAbilityActive(true);
          onAbilityEffect(profile.effect);
        }
      }

      if (
        abilityActiveRef.current &&
        simulationTime.current >= abilityActiveUntil.current
      ) {
        abilityActiveRef.current = false;
        setAbilityActive(false);
      }

      const targetScale =
        transformedRef.current ? profile.formScale : 1;
      formScale.current = THREE.MathUtils.damp(
        formScale.current,
        targetScale,
        4,
        fixedStep,
      );
      character.scale.setScalar(formScale.current);

      for (const [key, side] of [
        ["grappleLeft", "left"],
        ["grappleRight", "right"],
      ] as const) {
        if (!justPressed(key)) continue;
        if (transformedRef.current) continue;

        const existing = tethersRef.current.find(
          (tether) => tether.side === side,
        );
        if (existing) {
          tethersRef.current = tethersRef.current.filter(
            (tether) => tether.side !== side,
          );
          setVisibleTethers([...tethersRef.current]);
          continue;
        }

        const occupied = new Set(
          tethersRef.current.map((tether) => tether.id),
        );
        const selected = findGrappleTarget(
          character,
          side,
          occupied,
          aimPitch.current,
        );

        if (selected) {
          tethersRef.current = [
            ...tethersRef.current,
            {
              id: selected.id,
              side,
              anchor: selected.point,
              length: Math.max(selected.distance, 2),
            },
          ];
          setVisibleTethers([...tethersRef.current]);
        }
      }

      const input = new THREE.Vector3(
        Number(keys.right) - Number(keys.left),
        0,
        Number(keys.backward) - Number(keys.forward),
      );
      if (input.lengthSq() > 0) {
        input.normalize();
        const forward = camera.getWorldDirection(new THREE.Vector3());
        forward.y = 0;
        forward.normalize();
        const right = new THREE.Vector3()
          .crossVectors(forward, new THREE.Vector3(0, 1, 0))
          .normalize();
        const direction = forward
          .multiplyScalar(-input.z)
          .add(right.multiplyScalar(input.x))
          .normalize();
        const grounded = position.y <= 0.02;
        const baseAcceleration =
          tethersRef.current.length > 0
            ? 12
            : grounded
              ? 24
              : 9;
        const acceleration =
          baseAcceleration *
          profile.movementMultiplier *
          (transformedRef.current
            ? profile.formMovementMultiplier
            : abilityActiveRef.current
              ? profile.agilityMultiplier
              : 1);
        speed.x += direction.x * acceleration * fixedStep;
        speed.z += direction.z * acceleration * fixedStep;
        character.rotation.y = Math.atan2(direction.x, direction.z);
      }

      speed.y -= gravity * fixedStep;
      if (keys.boost && tethersRef.current.length > 0) {
        for (const tether of tethersRef.current) {
          const pullDirection = tether.anchor
            .clone()
            .sub(
              getHookPosition(
                position,
                character.rotation,
                tether.side,
                character.scale.x,
              ),
            );
          const distance = pullDirection.length();
          if (distance <= 0.001) continue;

          speed.addScaledVector(pullDirection.normalize(), 24 * fixedStep);
          const otherTether = tethersRef.current.find(
            (candidate) => candidate.id !== tether.id,
          );
          const anchorDistance = otherTether
            ? tether.anchor.distanceTo(otherTether.anchor)
            : 0;
          const feasibleMinimum = otherTether
            ? Math.max(2.5, Math.abs(anchorDistance - otherTether.length) + 0.01)
            : 2.5;
          tether.length = Math.max(
            feasibleMinimum,
            tether.length - 5 * fixedStep,
          );
        }
      }

      const damping = Math.exp(
        -(tethersRef.current.length > 0
          ? 0.1
          : position.y <= 0.02
            ? 3.2
            : 1.5) * fixedStep,
      );
      speed.x *= damping;
      speed.z *= damping;

      const horizontalSpeed = Math.hypot(speed.x, speed.z);
      const baseMaxSpeed =
        tethersRef.current.length > 0
          ? keys.boost
            ? 48
            : 34
          : position.y > 0.02
            ? 9
            : 5;
      const maxSpeed =
        baseMaxSpeed *
        profile.movementMultiplier *
        (transformedRef.current
          ? profile.formMovementMultiplier
          : abilityActiveRef.current
            ? profile.agilityMultiplier
            : 1);
      if (horizontalSpeed > maxSpeed) {
        const scale = maxSpeed / horizontalSpeed;
        speed.x *= scale;
        speed.z *= scale;
      }
      const previousPosition = position.clone();
      position.addScaledVector(speed, fixedStep);

      for (let iteration = 0; iteration < 8; iteration++) {
        for (const tether of tethersRef.current) {
          const attachment = getHookPosition(
            position,
            character.rotation,
            tether.side,
            character.scale.x,
          );
          const offset = attachment.sub(tether.anchor);
          const distance = offset.length();
          if (distance <= tether.length || distance < 0.001) continue;

          const normal = offset.normalize();
          position.addScaledVector(normal, tether.length - distance);
          const radialSpeed = speed.dot(normal);
          if (radialSpeed > 0) speed.addScaledVector(normal, -radialSpeed);
        }
      }
      resolveWorldCollisions(
        position,
        speed,
        simulationTime.current,
        previousPosition,
        character.scale.x,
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
      setMoving(Math.hypot(velocity.current.x, velocity.current.z) > 0.8);
      smoothedFps.current =
        smoothedFps.current === 0
          ? currentFps
          : THREE.MathUtils.lerp(smoothedFps.current, currentFps, 0.2);
      onMetrics({
        speed: velocity.current.length(),
        altitude: character.position.y,
        tetherCount: tethersRef.current.length,
        leftTethered: tethersRef.current.some((tether) => tether.side === "left"),
        rightTethered: tethersRef.current.some((tether) => tether.side === "right"),
        boosting: keys.boost && tethersRef.current.length > 0,
        characterName: profile.name,
        abilityActive: abilityActiveRef.current,
        transformed: transformedRef.current,
        fps: smoothedFps.current,
      });
      metricsTimer.current = 0;
    }
  });

  return (
    <>
      <group ref={characterRef} position={[0, 0, 0]}>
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
          <OriginalCharacterModel profile={profile} moving={moving} />
        )}
      </group>
      {visibleTethers.map((tether) => (
        <Cable
          key={tether.side}
          player={characterRef}
          anchor={tether.anchor}
          side={tether.side}
        />
      ))}
    </>
  );
}
