"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

import type { TitanAbilityEvent } from "../../systems/TitanAbilitySystem";

const wideEffects = new Set(["area-knockback", "stun-wave"]);

export default function TitanAbilityEffect({
  event,
}: {
  event: TitanAbilityEvent | null;
}) {
  const group = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const projectile = useRef<THREE.Mesh>(null);
  const ringMaterial = useRef<THREE.MeshBasicMaterial>(null);
  const projectileMaterial = useRef<THREE.MeshBasicMaterial>(null);
  const eventId = useRef(0);
  const elapsed = useRef(0);

  useFrame((_, delta) => {
    if (!event || !group.current) return;
    if (eventId.current !== event.id) {
      eventId.current = event.id;
      elapsed.current = 0;
      group.current.visible = true;
    }

    elapsed.current += Math.min(delta, 0.05);
    const progress = THREE.MathUtils.clamp(elapsed.current / 1.1, 0, 1);
    group.current.position.set(...event.origin);

    if (ring.current) {
      const base = wideEffects.has(event.ability.effect)
        ? event.ability.radius
        : event.ability.visualEffect === "prism-aura"
          ? 9
          : 4.5;
      ring.current.scale.setScalar(0.35 + progress * base);
      ring.current.rotation.x = -Math.PI / 2;
    }
    if (ringMaterial.current) {
      ringMaterial.current.opacity = 0.85 * (1 - progress);
    }
    if (projectile.current) {
      const direction = new THREE.Vector3(
        event.direction[0],
        0,
        event.direction[1],
      );
      projectile.current.visible =
        event.ability.effect === "projectile" ||
        event.ability.effect === "charge";
      projectile.current.position.set(
        direction.x * elapsed.current * 28,
        1.2 + Math.sin(elapsed.current * 16) * 0.08,
        direction.z * elapsed.current * 28,
      );
      projectile.current.scale.setScalar(0.28 + progress * 0.2);
    }
    if (projectileMaterial.current) {
      projectileMaterial.current.opacity = 1 - progress * 0.45;
    }

    if (elapsed.current >= 1.1) group.current.visible = false;
  });

  if (!event) return null;

  return (
    <group ref={group} position={event.origin} visible={false}>
      <mesh
        ref={ring}
        position={[0, 0.18, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <torusGeometry args={[1, 0.1, 8, 48]} />
        <meshBasicMaterial
          ref={ringMaterial}
          color={event.ability.color}
          transparent
          depthWrite={false}
          opacity={0}
        />
      </mesh>
      <mesh ref={projectile} position={[0, 1.2, 0]} visible={false}>
        <icosahedronGeometry args={[0.55, 1]} />
        <meshBasicMaterial
          ref={projectileMaterial}
          color={event.ability.color}
          transparent
          depthWrite={false}
          opacity={0}
        />
      </mesh>
      <pointLight
        color={event.ability.color}
        intensity={4}
        distance={
          event.ability.radius ||
          (event.ability.visualEffect === "prism-aura" ? 18 : 12)
        }
        decay={2}
      />
    </group>
  );
}
