"use client";

import { useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

import {
  boatDockingDuration,
  getRiverDock,
  getRiverDockBoatPosition,
  type RiverBoatProfile,
} from "../../systems/WaterEnvironmentConfig";

type Props = {
  boat: RiverBoatProfile;
  curve: THREE.CatmullRomCurve3;
  boatRef: RefObject<THREE.Group | null>;
  playerRef: RefObject<THREE.Group | null>;
  boarded: boolean;
  enabled: boolean;
};

function Passenger({ seat }: { seat: number }) {
  return (
    <group
      position={[
        seat % 2 === 0 ? -0.55 : 0.55,
        0.58,
        seat < 2 ? 0.8 : -1.35,
      ]}
    >
      <mesh position={[0, 0.36, 0]} castShadow>
        <capsuleGeometry args={[0.2, 0.44, 4, 8]} />
        <meshStandardMaterial
          color={seat % 2 === 0 ? "#7f6652" : "#596b5a"}
          roughness={0.95}
        />
      </mesh>
      <mesh position={[0, 0.83, 0.02]}>
        <sphereGeometry args={[0.15, 10, 8]} />
        <meshStandardMaterial color="#c79b7c" roughness={0.96} />
      </mesh>
    </group>
  );
}

export default function BoatController({
  boat,
  curve,
  boatRef,
  playerRef,
  boarded,
  enabled,
}: Props) {
  const progress = useRef(boat.startT);
  const direction = useRef(1);
  const dockTimer = useRef(boatDockingDuration);
  const dockId = useRef(boat.startDockId);
  const docked = useRef(true);

  useFrame((state, delta) => {
    const vessel = boatRef.current;
    if (!vessel || !enabled) return;

    const dt = Math.min(delta, 0.05);
    if (dockTimer.current > 0) {
      dockTimer.current = Math.max(0, dockTimer.current - dt);
    } else {
      docked.current = false;
      const progressDelta = (boat.speed * dt) / curve.getLength();
      progress.current += direction.current * progressDelta;

      if (progress.current >= boat.endT) {
        progress.current = boat.endT;
        direction.current = -1;
        dockId.current = boat.endDockId;
        dockTimer.current = boatDockingDuration;
        docked.current = true;
      } else if (progress.current <= boat.startT) {
        progress.current = boat.startT;
        direction.current = 1;
        dockId.current = boat.startDockId;
        dockTimer.current = boatDockingDuration;
        docked.current = true;
      }

      const point = curve.getPointAt(progress.current);
      const tangent = curve.getTangentAt(progress.current);
      vessel.position.set(point.x, 0.04, point.z);
      vessel.rotation.y = Math.atan2(
        tangent.x * direction.current,
        tangent.z * direction.current,
      );
    }

    vessel.userData.isDocked = docked.current;
    vessel.userData.dockId = docked.current ? dockId.current : null;

    if (docked.current) {
      const dock = getRiverDock(dockId.current);
      vessel.position.set(...getRiverDockBoatPosition(dockId.current));
      vessel.rotation.y =
        dock.rotation + (direction.current < 0 ? Math.PI : 0);
    }
    vessel.position.y =
      0.04 + Math.sin(state.clock.elapsedTime * 2.1 + boat.startT) * 0.045;
    if (
      boarded &&
      !vessel.userData.playerDisembarked &&
      playerRef.current
    ) {
      playerRef.current.position.set(
        vessel.position.x,
        vessel.position.y + 0.72,
        vessel.position.z,
      );
      playerRef.current.rotation.y = vessel.rotation.y;
    }
  });

  const start = curve.getPointAt(boat.startT);

  return (
    <group
      ref={boatRef}
      position={[start.x, 0.04, start.z]}
      userData={{
        boatId: boat.id,
        isDocked: true,
        dockId: boat.startDockId,
        playerDisembarked: false,
      }}
    >
      <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.2, 0.62, 7.6]} />
        <meshStandardMaterial color="#513c2d" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.48, 0]} castShadow>
        <boxGeometry args={[2.8, 0.12, 6.7]} />
        <meshStandardMaterial color="#8b6948" roughness={0.9} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={`gunwale-${side}`}>
          <mesh position={[side * 1.43, 0.46, 0]} castShadow>
            <boxGeometry args={[0.18, 0.54, 7.4]} />
            <meshStandardMaterial color="#674a32" roughness={0.91} />
          </mesh>
          <mesh position={[side * 1.55, 0.12, -0.2]} rotation={[0, 0, side * 0.16]}>
            <boxGeometry args={[2.2, 0.1, 0.16]} />
            <meshStandardMaterial color="#8f704d" roughness={0.92} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.75, -2.05]} castShadow>
        <boxGeometry args={[2.25, 0.18, 0.65]} />
        <meshStandardMaterial color="#654a34" roughness={0.94} />
      </mesh>
      {Array.from({ length: boat.passengerCount }, (_, index) => (
        <Passenger key={`${boat.id}-passenger-${index}`} seat={index} />
      ))}
      <mesh position={[0, 1.02, 2.85]} castShadow>
        <boxGeometry args={[0.3, 0.15, 0.7]} />
        <meshStandardMaterial color="#b69261" roughness={0.88} />
      </mesh>
    </group>
  );
}
