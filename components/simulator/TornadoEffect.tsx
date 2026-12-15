"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { RefObject } from "react";

import type { WorldEffect } from "../../systems/WorldDamage";

const ringHeights = [2, 8, 14, 20, 26, 32];
const debrisCount = 12;

export default function TornadoEffect({
  worldEffect,
  target,
}: {
  worldEffect: WorldEffect | null;
  target: RefObject<THREE.Group | null>;
}) {
  const group = useRef<THREE.Group>(null);
  const funnel = useRef<THREE.Mesh>(null);
  const rings = useRef<Array<THREE.Mesh | null>>([]);
  const ringMaterials = useRef<Array<THREE.MeshBasicMaterial | null>>([]);
  const debris = useRef<Array<THREE.Mesh | null>>([]);
  const material = useRef<THREE.MeshStandardMaterial>(null);
  const activeEffectId = useRef(0);
  const elapsed = useRef(0);
  const ringRadii = useMemo(
    () => ringHeights.map((height) => 2.5 + Math.sin((height / 36) * Math.PI) * 9),
    [],
  );

  useFrame((_, delta) => {
    if (!worldEffect || worldEffect.kind !== "tornado" || !group.current) return;

    if (activeEffectId.current !== worldEffect.id) {
      activeEffectId.current = worldEffect.id;
      elapsed.current = 0;
      group.current.visible = true;
    }

    elapsed.current += Math.min(delta, 0.05);
    const time = elapsed.current;
    const fadeIn = THREE.MathUtils.smoothstep(time, 0, 0.8);
    const fadeOut = 1 - THREE.MathUtils.smoothstep(
      time,
      worldEffect.duration - 1.2,
      worldEffect.duration,
    );
    const opacity = fadeIn * fadeOut;
    if (target.current) {
      target.current.getWorldPosition(group.current.position);
    } else {
      group.current.position.copy(worldEffect.position);
    }
    group.current.scale.setScalar(0.8 + fadeIn * 0.2);
    if (material.current) material.current.opacity = 0.34 * opacity;
    if (funnel.current) funnel.current.rotation.y = time * 1.8;

    rings.current.forEach((ring, index) => {
      if (ring) ring.rotation.y = time * (index % 2 === 0 ? 2.8 : -2.2);
      const ringMaterial = ringMaterials.current[index];
      if (ringMaterial) ringMaterial.opacity = 0.45 * opacity;
    });

    debris.current.forEach((piece, index) => {
      if (!piece) return;
      const phase = (index / debrisCount) * Math.PI * 2;
      const height = 2 + ((time * 5 + index * 2.3) % 33);
      const radius = 3 + Math.sin((height / 36) * Math.PI) * 8.5;
      const angle = phase + time * (2.5 + (index % 3) * 0.45);
      piece.position.set(Math.cos(angle) * radius, height, Math.sin(angle) * radius);
      piece.rotation.set(angle, time * 2, angle * 0.6);
      const scale = opacity * (0.55 + (index % 4) * 0.16);
      piece.scale.setScalar(scale);
    });

    if (time >= worldEffect.duration) group.current.visible = false;
  });

  if (!worldEffect || worldEffect.kind !== "tornado") return null;

  return (
    <group ref={group} position={worldEffect.position} visible={false}>
      <mesh ref={funnel} position={[0, 18, 0]}>
        <coneGeometry args={[12, 36, 32, 1, true]} />
        <meshStandardMaterial
          ref={material}
          color="#aeb6b0"
          transparent
          depthWrite={false}
          opacity={0}
          side={THREE.DoubleSide}
          roughness={1}
        />
      </mesh>
      {ringHeights.map((height, index) => (
        <mesh
          key={height}
          ref={(mesh) => {
            rings.current[index] = mesh;
          }}
          position={[0, height, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[ringRadii[index], 0.22, 8, 40]} />
          <meshBasicMaterial
            ref={(material) => {
              ringMaterials.current[index] = material;
            }}
            color={index % 2 === 0 ? "#d5d9d3" : "#899b9d"}
            transparent
            depthWrite={false}
            opacity={0.45}
          />
        </mesh>
      ))}
      {Array.from({ length: debrisCount }, (_, index) => (
        <mesh
          key={index}
          ref={(mesh) => {
            debris.current[index] = mesh;
          }}
          castShadow
        >
          <boxGeometry args={[0.55, 0.42, 0.48]} />
          <meshStandardMaterial color={index % 2 ? "#716a5c" : "#9b8063"} />
        </mesh>
      ))}
    </group>
  );
}
