"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import * as THREE from "three";

import type { CameraMode } from "./GameController";
import { getCameraSafeDistance } from "../../systems/CollisionSystem";
import type { CameraSettings } from "../../systems/CameraSettings";
import type { TitanProfile } from "../../systems/TitanRoster";

type CameraControlName =
  | "viewToggle"
  | "cameraUp"
  | "cameraDown"
  | "cameraLeft"
  | "cameraRight";

type Props = {
  target: RefObject<THREE.Group | null>;
  profile: TitanProfile;
  onModeChange: (mode: CameraMode) => void;
  settings: CameraSettings;
  paused: boolean;
  shakeId: number;
};

export default function FollowCamera({
  target,
  profile,
  onModeChange,
  settings,
  paused,
  shakeId,
}: Props) {
  const { camera, gl } = useThree();
  const [, getKeys] = useKeyboardControls<CameraControlName>();
  const firstPerson = useRef(false);
  const previousToggle = useRef(false);
  const yaw = useRef(0);
  const pitch = useRef(0.12);
  const yawVelocity = useRef(0);
  const pitchVelocity = useRef(0);
  const desiredPosition = useRef(new THREE.Vector3());
  const lookTarget = useRef(new THREE.Vector3());
  const smoothedLookTarget = useRef(new THREE.Vector3());
  const initialized = useRef(false);
  const previousPlayerPosition = useRef(new THREE.Vector3());
  const previousShakeId = useRef(shakeId);
  const shakeRemaining = useRef(0);
  const dragging = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const element = gl.domElement;
    const handlePointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      dragging.current = true;
      lastPointer.current = { x: event.clientX, y: event.clientY };
      element.style.cursor = "grabbing";
    };
    const handlePointerMove = (event: PointerEvent) => {
      if (!dragging.current) return;
      const deltaX = event.clientX - lastPointer.current.x;
      const deltaY = event.clientY - lastPointer.current.y;
      lastPointer.current = { x: event.clientX, y: event.clientY };
      yaw.current -= deltaX * settings.sensitivity * 0.003;
      pitch.current = THREE.MathUtils.clamp(
        pitch.current + deltaY * settings.sensitivity * 0.0025,
        -0.7,
        0.8,
      );
    };
    const stopDragging = () => {
      dragging.current = false;
      element.style.cursor = "";
    };

    element.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", stopDragging);
    window.addEventListener("pointercancel", stopDragging);
    return () => {
      element.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", stopDragging);
      window.removeEventListener("pointercancel", stopDragging);
      element.style.cursor = "";
    };
  }, [gl, settings.sensitivity]);

  useFrame((_, delta) => {
    const player = target.current;
    if (!player) return;

    const dt = Math.min(delta, 0.05);
    const keys = getKeys();
    if (paused) {
      previousToggle.current = keys.viewToggle;
      yawVelocity.current = 0;
      pitchVelocity.current = 0;
      return;
    }

    if (shakeId !== previousShakeId.current) {
      previousShakeId.current = shakeId;
      shakeRemaining.current = 0.45;
    }
    shakeRemaining.current = Math.max(0, shakeRemaining.current - dt);

    if (keys.viewToggle && !previousToggle.current) {
      firstPerson.current = !firstPerson.current;
      player.visible = !firstPerson.current;
      onModeChange(firstPerson.current ? "first-person" : "third-person");
    }
    previousToggle.current = keys.viewToggle;

    const yawInput =
      Number(keys.cameraLeft) - Number(keys.cameraRight);
    const pitchInput =
      Number(keys.cameraDown) - Number(keys.cameraUp);
    yawVelocity.current = THREE.MathUtils.damp(
      yawVelocity.current,
      yawInput * settings.sensitivity * 1.8,
      12,
      dt,
    );
    pitchVelocity.current = THREE.MathUtils.damp(
      pitchVelocity.current,
      pitchInput * settings.sensitivity * 1.25,
      12,
      dt,
    );
    yaw.current += yawVelocity.current * dt;
    pitch.current = THREE.MathUtils.clamp(
      pitch.current + pitchVelocity.current * dt,
      -0.7,
      0.8,
    );

    const position = player.position;
    const bodyScale = player.scale.y;
    const playerSpeed =
      dt > 0
        ? position.distanceTo(previousPlayerPosition.current) / dt
        : 0;
    previousPlayerPosition.current.copy(position);
    const cosPitch = Math.cos(pitch.current);
    const viewDirection = new THREE.Vector3(
      Math.sin(yaw.current) * cosPitch,
      -Math.sin(pitch.current),
      Math.cos(yaw.current) * cosPitch,
    );

    if (firstPerson.current) {
      desiredPosition.current.set(
        position.x,
        position.y + 1.72 * bodyScale,
        position.z,
      );
      lookTarget.current
        .copy(desiredPosition.current)
        .addScaledVector(viewDirection, 12);
    } else {
      const cameraScale = Math.sqrt(bodyScale);
      const specialFormActive =
        profile.specialForm !== undefined &&
        bodyScale > profile.modelScale * 1.05;
      const distanceFactor = specialFormActive
        ? (profile.specialForm?.cameraDistanceFactor ??
          profile.cameraDistanceFactor)
        : profile.cameraDistanceFactor;
      const framingHeight = specialFormActive
        ? (profile.specialForm?.displayHeight ?? profile.displayHeight)
        : profile.displayHeight;
      const distance =
        Math.max(
          8 * cameraScale,
          bodyScale > 1.5 ? framingHeight * 2.5 : 0,
        ) *
          distanceFactor +
        Math.min(playerSpeed * 0.1, 3 * cameraScale * distanceFactor);
      lookTarget.current.set(
        position.x,
        position.y + 1.4 * bodyScale,
        position.z,
      );
      desiredPosition.current.set(
        position.x + Math.sin(yaw.current) * cosPitch * distance,
        lookTarget.current.y + Math.sin(pitch.current) * distance,
        position.z - Math.cos(yaw.current) * cosPitch * distance,
      );

      const cameraOffset = desiredPosition.current
        .clone()
        .sub(lookTarget.current);
      const cameraDistance = cameraOffset.length();
      if (cameraDistance > 0) {
        const safeDistance = getCameraSafeDistance(
          lookTarget.current,
          cameraOffset.normalize(),
          cameraDistance,
        );
        if (safeDistance < cameraDistance) {
          desiredPosition.current
            .copy(lookTarget.current)
            .addScaledVector(
              cameraOffset.normalize(),
              Math.max(safeDistance, 0.8),
            );
        }
      }
    }

    const smoothing = 1 - Math.exp(-settings.followSpeed * dt);
    if (!initialized.current) {
      camera.position.copy(desiredPosition.current);
      smoothedLookTarget.current.copy(lookTarget.current);
      initialized.current = true;
    } else {
      camera.position.lerp(desiredPosition.current, smoothing);
      smoothedLookTarget.current.lerp(lookTarget.current, smoothing);
    }

    if (!firstPerson.current) {
      const cameraOffset = camera.position
        .clone()
        .sub(smoothedLookTarget.current);
      const cameraDistance = cameraOffset.length();
      if (cameraDistance > 0) {
        const safeDistance = getCameraSafeDistance(
          smoothedLookTarget.current,
          cameraOffset.normalize(),
          cameraDistance,
        );
        if (safeDistance < cameraDistance) {
          camera.position
            .copy(smoothedLookTarget.current)
            .addScaledVector(
              cameraOffset.normalize(),
              Math.max(safeDistance, 0.8),
            );
        }
      }
    }

    if (shakeRemaining.current > 0) {
      const progress = shakeRemaining.current / 0.45;
      const strength = progress * 0.12;
      const time = 0.45 - shakeRemaining.current;
      camera.position.x += Math.sin(time * 83) * strength;
      camera.position.y += Math.cos(time * 97) * strength * 0.65;
    }
    camera.position.y = Math.max(camera.position.y, 0.7);
    camera.lookAt(smoothedLookTarget.current);
  });

  return null;
}
