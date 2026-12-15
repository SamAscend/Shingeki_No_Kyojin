"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

import { carriageRoutes } from "../../systems/TrafficRoutes";
import type { WorldEffect } from "../../systems/WorldDamage";

function Horse({ phase }: { phase: number }) {
  const legs = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!legs.current) return;
    const gait = state.clock.elapsedTime * 5 + phase;
    legs.current.children.forEach((leg, index) => {
      leg.rotation.x = Math.sin(gait + (index % 2) * Math.PI) * 0.28;
    });
  });

  return (
    <group position={[0, 0, 1.65]}>
      <mesh position={[0, 1.08, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <capsuleGeometry args={[0.34, 0.72, 5, 10]} />
        <meshStandardMaterial color="#6d4933" roughness={0.96} />
      </mesh>
      <mesh
        position={[0, 1.38, 0.48]}
        rotation={[0.48, 0, 0]}
        castShadow
      >
        <capsuleGeometry args={[0.2, 0.55, 4, 8]} />
        <meshStandardMaterial color="#704a34" roughness={0.96} />
      </mesh>
      <mesh position={[0, 1.68, 0.82]} castShadow>
        <sphereGeometry args={[0.23, 12, 10]} />
        <meshStandardMaterial color="#704a34" roughness={0.96} />
      </mesh>
      <mesh position={[0, 1.54, 1.01]}>
        <boxGeometry args={[0.27, 0.13, 0.32]} />
        <meshStandardMaterial color="#49372a" roughness={0.95} />
      </mesh>
      <mesh position={[0, 1.63, 0.56]}>
        <boxGeometry args={[0.34, 0.58, 0.18]} />
        <meshStandardMaterial color="#372a23" roughness={1} />
      </mesh>
      <group ref={legs} position={[0, 0.67, 0]}>
        {[-1, 1].flatMap((side) =>
          [-1, 1].map((forward) => (
            <group
              key={`${side}-${forward}`}
              position={[side * 0.23, 0, forward * 0.31]}
            >
              <mesh position={[0, -0.31, 0]} castShadow>
                <boxGeometry args={[0.14, 0.62, 0.15]} />
                <meshStandardMaterial color="#523b2e" roughness={1} />
              </mesh>
              <mesh position={[0, -0.62, 0.04]}>
                <boxGeometry args={[0.18, 0.12, 0.24]} />
                <meshStandardMaterial color="#292521" roughness={0.98} />
              </mesh>
            </group>
          )),
        )}
      </group>
    </group>
  );
}

function HorseCart({
  startZ,
  lane,
  speed,
  phase,
}: {
  startZ: number;
  lane: number;
  speed: number;
  phase: number;
}) {
  const carriage = useRef<THREE.Group>(null);
  const wheels = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!carriage.current) return;
    const time = state.clock.elapsedTime;
    const routeLength = 220;
    const routeStart = -110;
    const progress =
      (((startZ - routeStart + speed * time) % routeLength) + routeLength) %
      routeLength;
    carriage.current.position.set(lane, 0, routeStart + progress);
    carriage.current.rotation.y = speed < 0 ? Math.PI : 0;
    wheels.current?.children.forEach((wheel) => {
      wheel.rotation.x += Math.abs(speed) * Math.min(delta, 0.05) * 1.4;
    });
  });

  return (
    <group ref={carriage} position={[lane, 0, startZ]}>
      <group ref={wheels}>
        {[-1, 1].flatMap((side) =>
          [-1, 1].map((forward) => (
            <mesh
              key={`${side}-${forward}`}
              position={[side * 0.93, 0.58, -0.48 + forward * 0.68]}
              rotation={[0, 0, Math.PI / 2]}
              castShadow
            >
              <cylinderGeometry args={[0.5, 0.5, 0.14, 14]} />
              <meshStandardMaterial color="#382b22" roughness={0.96} />
            </mesh>
          )),
        )}
      </group>
      <mesh position={[0, 1.03, -0.55]} castShadow receiveShadow>
        <boxGeometry args={[1.65, 0.82, 2.1]} />
        <meshStandardMaterial color="#765234" roughness={0.93} />
      </mesh>
      <mesh position={[0, 1.5, -0.42]} castShadow>
        <boxGeometry args={[1.45, 0.16, 1.72]} />
        <meshStandardMaterial color="#4b3526" roughness={0.95} />
      </mesh>
      <mesh position={[0, 1.75, -0.42]} castShadow>
        <boxGeometry args={[0.78, 0.48, 0.62]} />
        <meshStandardMaterial color="#997650" roughness={0.95} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh
          key={`shaft-${side}`}
          position={[side * 0.34, 0.72, 0.88]}
          rotation={[0.04, 0, 0]}
        >
          <boxGeometry args={[0.09, 0.09, 2.2]} />
          <meshStandardMaterial color="#523b29" roughness={0.98} />
        </mesh>
      ))}
      <mesh position={[0, 1.92, -0.36]} castShadow>
        <capsuleGeometry args={[0.22, 0.54, 4, 8]} />
        <meshStandardMaterial color="#777064" roughness={0.94} />
      </mesh>
      <mesh position={[0, 2.32, -0.28]}>
        <sphereGeometry args={[0.15, 10, 8]} />
        <meshStandardMaterial color="#c6a88b" roughness={0.95} />
      </mesh>
      <Horse phase={phase} />
    </group>
  );
}

function Pedestrian({
  startZ,
  side,
  phase,
  worldEffect,
}: {
  startZ: number;
  side: number;
  phase: number;
  worldEffect: WorldEffect | null;
}) {
  const person = useRef<THREE.Group>(null);
  const legs = useRef<THREE.Group>(null);
  const arms = useRef<THREE.Group>(null);
  const processedBlastId = useRef(0);
  const knockback = useRef(new THREE.Vector3());
  const displacement = useRef(new THREE.Vector3());
  const toppledUntil = useRef(0);
  const toppleDirection = useRef(1);

  useFrame((state, delta) => {
    if (!person.current) return;
    const time = state.clock.elapsedTime + phase;
    const pathStart = -105;
    const pathLength = 210;
    const progress =
      (((startZ - pathStart + 0.75 * time) % pathLength) + pathLength) %
      pathLength;
    const pathZ = pathStart + progress;
    const baseX = side * 4.9;

    if (worldEffect && worldEffect.id !== processedBlastId.current) {
      processedBlastId.current = worldEffect.id;
      const offsetX = baseX - worldEffect.position.x;
      const offsetZ = pathZ - worldEffect.position.z;
      const distance = Math.hypot(offsetX, offsetZ);
      if (distance <= worldEffect.radius) {
        const strength = 1 - distance / worldEffect.radius;
        const directionX = distance > 0.001 ? offsetX / distance : 1;
        const directionZ = distance > 0.001 ? offsetZ / distance : 0;
        if (worldEffect.kind === "tornado") {
          knockback.current.set(
            (directionX * 9 - directionZ * 14) * strength,
            0,
            (directionZ * 9 + directionX * 14) * strength,
          );
          toppledUntil.current = time + 2.5;
        } else {
          knockback.current.set(
            directionX * 24 * strength,
            0,
            directionZ * 24 * strength,
          );
          toppledUntil.current = time + 1.5;
        }
        toppleDirection.current = directionX >= 0 ? 1 : -1;
      }
    }

    const dt = Math.min(delta, 0.05);
    if (time < toppledUntil.current) {
      displacement.current.addScaledVector(knockback.current, dt);
      knockback.current.multiplyScalar(Math.exp(-3.2 * dt));
      person.current.rotation.z = toppleDirection.current * 1.2;
    } else {
      displacement.current.multiplyScalar(Math.exp(-1.5 * dt));
      person.current.rotation.z = THREE.MathUtils.damp(
        person.current.rotation.z,
        0,
        4,
        dt,
      );
    }
    person.current.position.set(
      baseX + displacement.current.x,
      0,
      pathZ + displacement.current.z,
    );
    person.current.position.y = Math.abs(Math.sin(time * 4)) * 0.025;
    if (legs.current) legs.current.rotation.x = Math.sin(time * 4) * 0.36;
    if (arms.current) arms.current.rotation.x = -Math.sin(time * 4) * 0.24;
  });

  return (
    <group ref={person} position={[side * 4.9, 0, startZ]}>
      <mesh position={[0, 0.92, 0]} castShadow>
        <capsuleGeometry args={[0.2, 0.66, 4, 8]} />
        <meshStandardMaterial
          color={phase % 3 === 0 ? "#756044" : phase % 3 === 1 ? "#596653" : "#6e554f"}
          roughness={0.96}
        />
      </mesh>
      <mesh position={[0, 1.58, 0]}>
        <sphereGeometry args={[0.17, 12, 10]} />
        <meshStandardMaterial color="#c6a489" roughness={0.96} />
      </mesh>
      <mesh position={[0, 1.73, -0.04]}>
        <coneGeometry args={[0.2, 0.28, 8]} />
        <meshStandardMaterial color="#534538" roughness={0.95} />
      </mesh>
      <group ref={legs} position={[0, 0.58, 0]}>
        {[-1, 1].map((sideOffset) => (
          <mesh
            key={sideOffset}
            position={[sideOffset * 0.11, -0.27, 0]}
            castShadow
          >
            <boxGeometry args={[0.13, 0.54, 0.15]} />
            <meshStandardMaterial color="#45392f" roughness={0.97} />
          </mesh>
        ))}
      </group>
      <group ref={arms} position={[0, 1.25, 0]}>
        {[-1, 1].map((sideOffset) => (
          <mesh
            key={sideOffset}
            position={[sideOffset * 0.25, -0.18, 0]}
            castShadow
          >
            <boxGeometry args={[0.13, 0.48, 0.15]} />
            <meshStandardMaterial color="#756044" roughness={0.97} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export default function AmbientLife({
  worldEffect,
}: {
  worldEffect: WorldEffect | null;
}) {
  return (
    <group>
      {carriageRoutes.map((route, index) => (
        <HorseCart
          key={`${route.lane}-${route.startZ}`}
          startZ={route.startZ}
          lane={route.lane}
          speed={route.speed}
          phase={index * 1.3}
        />
      ))}
      {[-80, -45, 0, 45, 82].map((z, index) => (
        <Pedestrian
          key={`west-${index}`}
          startZ={z}
          side={-1}
          phase={index}
          worldEffect={worldEffect}
        />
      ))}
      {[-65, -20, 24, 68].map((z, index) => (
        <Pedestrian
          key={`east-${index}`}
          startZ={z}
          side={1}
          phase={index + 2}
          worldEffect={worldEffect}
        />
      ))}
    </group>
  );
}
