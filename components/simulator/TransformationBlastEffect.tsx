"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

import type { WorldEffect } from "../../systems/WorldDamage";

export default function TransformationBlastEffect({
  worldEffect,
}: {
  worldEffect: WorldEffect | null;
}) {
  const group = useRef<THREE.Group>(null);
  const flash = useRef<THREE.Mesh>(null);
  const wave = useRef<THREE.Mesh>(null);
  const smoke = useRef<THREE.Mesh>(null);
  const light = useRef<THREE.PointLight>(null);
  const flashMaterial = useRef<THREE.MeshBasicMaterial>(null);
  const waveMaterial = useRef<THREE.MeshBasicMaterial>(null);
  const smokeMaterial = useRef<THREE.MeshStandardMaterial>(null);
  const activeBlastId = useRef(0);
  const elapsed = useRef(0);

  useFrame((_, delta) => {
    if (!worldEffect || worldEffect.kind !== "blast" || !group.current) return;

    if (activeBlastId.current !== worldEffect.id) {
      activeBlastId.current = worldEffect.id;
      elapsed.current = 0;
      group.current.visible = true;
    }

    elapsed.current += Math.min(delta, 0.05);
    const time = elapsed.current;
    const waveProgress = THREE.MathUtils.smoothstep(time, 0, 0.85);
    const flashProgress = THREE.MathUtils.smoothstep(time, 0, 0.38);
    const smokeProgress = THREE.MathUtils.smoothstep(time, 0.2, 2.6);
    group.current.position.copy(worldEffect.position);

    if (flash.current) {
      flash.current.scale.setScalar(worldEffect.radius * flashProgress);
    }
    if (flashMaterial.current) {
      flashMaterial.current.opacity = 0.48 * (1 - flashProgress);
    }
    if (wave.current) {
      wave.current.scale.setScalar(worldEffect.radius * waveProgress);
    }
    if (waveMaterial.current) {
      waveMaterial.current.opacity = 0.9 * (1 - waveProgress);
    }
    if (smoke.current) {
      smoke.current.position.y = 2 + smokeProgress * 15;
      smoke.current.scale.set(
        3 + smokeProgress * 12,
        2 + smokeProgress * 20,
        3 + smokeProgress * 12,
      );
    }
    if (smokeMaterial.current) {
      smokeMaterial.current.opacity = 0.36 * (1 - smokeProgress);
    }
    if (light.current) {
      light.current.intensity = 140 * (1 - flashProgress);
    }

    if (time >= worldEffect.duration) group.current.visible = false;
  });

  if (!worldEffect || worldEffect.kind !== "blast") return null;

  return (
    <group ref={group} position={worldEffect.position} visible={false}>
      <pointLight
        ref={light}
        color="#ffca82"
        distance={worldEffect.radius * 2.5}
        decay={2}
      />
      <mesh ref={flash}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshBasicMaterial
          ref={flashMaterial}
          color="#fff0c2"
          transparent
          depthWrite={false}
          opacity={0}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh ref={wave} position={[0, 0.25, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1, 0.12, 8, 64]} />
        <meshBasicMaterial
          ref={waveMaterial}
          color="#ffb05e"
          transparent
          depthWrite={false}
          opacity={0}
        />
      </mesh>
      <mesh ref={smoke} position={[0, 2, 0]}>
        <sphereGeometry args={[1, 20, 14]} />
        <meshStandardMaterial
          ref={smokeMaterial}
          color="#514841"
          transparent
          depthWrite={false}
          opacity={0}
          roughness={1}
        />
      </mesh>
    </group>
  );
}
