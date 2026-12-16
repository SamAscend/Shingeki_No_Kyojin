"use client";

import { useRef, useSyncExternalStore } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { RefObject } from "react";

import type { NPCProfile } from "../../systems/NPCConfig";
import {
  getRiverDockLandingPosition,
  type RiverEvacuationStatus,
} from "../../systems/WaterEnvironmentConfig";
import {
  getWallGateProfile,
  getWallGateState,
  setWallGateStatus,
  subscribeToWallGate,
} from "../../systems/WallGateSystem";

type Props = {
  npc: NPCProfile;
  npcRef: RefObject<THREE.Group | null>;
  active: boolean;
  enabled: boolean;
  evacuationStatus: RiverEvacuationStatus;
  onReachedDock: (npcId: string, dockId: string) => void;
};

export default function NPCController({
  npc,
  npcRef,
  active,
  enabled,
  evacuationStatus,
  onReachedDock,
}: Props) {
  const legs = useRef<THREE.Group>(null);
  const arms = useRef<THREE.Group>(null);
  const reachedDock = useRef<string | null>(null);
  const gateOperationTime = useRef(0);
  const wasOperatingGate = useRef(false);
  const gateId = npc.gateId ?? "inner";
  useSyncExternalStore(
    (listener) => subscribeToWallGate(gateId, listener),
    () => getWallGateState(gateId),
    () => getWallGateState(gateId),
  );
  const gate = npc.gateId ? getWallGateProfile(npc.gateId) : null;

  useFrame((state, delta) => {
    const person = npcRef.current;
    if (!person || !active || !enabled) return;

    const time = state.clock.elapsedTime * 0.22 + npc.phase;
    const gait = state.clock.elapsedTime * 4 + npc.phase;
    if (gate) {
      const gateState = getWallGateState(gate.id);
      if (gateState.status === "GUARD_APPROACHING") {
        wasOperatingGate.current = true;
        const offsetX = gate.leverPosition[0] - person.position.x;
        const offsetZ = gate.leverPosition[2] - person.position.z;
        const distance = Math.hypot(offsetX, offsetZ);
        if (distance > 0.55) {
          const step = Math.min(distance, 2.8 * Math.min(delta, 0.05));
          person.position.x += (offsetX / distance) * step;
          person.position.z += (offsetZ / distance) * step;
          person.rotation.y = Math.atan2(offsetX, offsetZ);
          person.position.y = Math.abs(Math.sin(gait)) * 0.018;
          legs.current?.children.forEach((limb, index) => {
            limb.rotation.x =
              Math.sin(gait + (index % 2) * Math.PI) * 0.27;
          });
        } else {
          person.position.set(...gate.leverPosition);
          gateOperationTime.current = 0;
          setWallGateStatus(gate.id, "LEVER_ACTIVATING");
        }
        return;
      }

      if (gateState.status === "LEVER_ACTIVATING") {
        wasOperatingGate.current = true;
        gateOperationTime.current += Math.min(delta, 0.05);
        arms.current?.children.forEach((limb, index) => {
          limb.rotation.z = index === 0 ? 0.85 : -0.85;
          limb.rotation.x = -0.3;
        });
        if (gateOperationTime.current >= 1.25) {
          setWallGateStatus(
            gate.id,
            gateState.action === "open" ? "OPENING" : "CLOSING",
          );
        }
        return;
      }

      if (gateState.status === "OPENING" || gateState.status === "CLOSING") {
        wasOperatingGate.current = true;
        arms.current?.children.forEach((limb) => {
          limb.rotation.z = 0;
          limb.rotation.x = 0;
        });
        return;
      }

      if (wasOperatingGate.current) {
        const offsetX = npc.position[0] - person.position.x;
        const offsetZ = npc.position[2] - person.position.z;
        const distance = Math.hypot(offsetX, offsetZ);
        if (distance > 0.55) {
          const step = Math.min(distance, 2.8 * Math.min(delta, 0.05));
          person.position.x += (offsetX / distance) * step;
          person.position.z += (offsetZ / distance) * step;
          person.rotation.y = Math.atan2(offsetX, offsetZ);
          person.position.y = Math.abs(Math.sin(gait)) * 0.018;
          legs.current?.children.forEach((limb, index) => {
            limb.rotation.x =
              Math.sin(gait + (index % 2) * Math.PI) * 0.27;
          });
        } else {
          person.position.set(...npc.position);
          wasOperatingGate.current = false;
        }
        return;
      }
    }

    const isEvacuee = npc.category === "civilian";
    const destination =
      isEvacuee && (evacuationStatus === "active" || evacuationStatus === "ready")
        ? {
            id: "district-quay",
            position: getRiverDockLandingPosition("district-quay"),
          }
        : isEvacuee && evacuationStatus === "complete"
          ? {
              id: "north-harbor",
              position: getRiverDockLandingPosition("north-harbor"),
            }
          : null;

    if (isEvacuee && evacuationStatus === "aboard") return;
    if (destination) {
      const offsetX = destination.position[0] - person.position.x;
      const offsetZ = destination.position[2] - person.position.z;
      const distance = Math.hypot(offsetX, offsetZ);
      if (distance > 0.65) {
        const step = Math.min(distance, 3.1 * Math.min(delta, 0.05));
        person.position.x += (offsetX / distance) * step;
        person.position.z += (offsetZ / distance) * step;
        person.rotation.y = Math.atan2(offsetX, offsetZ);
        person.position.y = Math.abs(Math.sin(gait)) * 0.018;
      } else {
        person.position.set(...destination.position);
        if (reachedDock.current !== destination.id) {
          reachedDock.current = destination.id;
          onReachedDock(npc.id, destination.id);
        }
      }

      legs.current?.children.forEach((limb, index) => {
        limb.rotation.x =
          distance > 0.65
            ? Math.sin(gait + (index % 2) * Math.PI) * 0.27
            : 0;
      });
      arms.current?.children.forEach((limb, index) => {
        limb.rotation.x =
          distance > 0.65
            ? Math.sin(gait + ((index + 1) % 2) * Math.PI) * 0.2
            : 0;
      });
      return;
    }

    reachedDock.current = null;
    const patrolOffset = Math.sin(time) * npc.patrolRadius;
    const patrolSpeed = Math.cos(time);
    person.position.set(
      npc.position[0] + (npc.category === "scout" ? patrolOffset * 0.18 : 0),
      0,
      npc.position[2] + patrolOffset,
    );
    if (Math.abs(patrolSpeed) > 0.02) {
      person.rotation.y = patrolSpeed > 0 ? 0 : Math.PI;
    }

    legs.current?.children.forEach((limb, index) => {
      limb.rotation.x = Math.sin(gait + (index % 2) * Math.PI) * 0.22;
    });
    arms.current?.children.forEach((limb, index) => {
      limb.rotation.x = Math.sin(gait + ((index + 1) % 2) * Math.PI) * 0.16;
    });
    person.position.y = Math.abs(Math.sin(gait)) * 0.018;
  });

  const headwearColor = npc.category === "civilian" ? "#604c3e" : npc.accent;

  return (
    <group
      ref={npcRef}
      position={[...npc.position]}
      visible={
        active &&
        !(npc.category === "civilian" && evacuationStatus === "aboard")
      }
      userData={{ npcId: npc.id, faction: npc.faction }}
    >
      <group ref={legs} position={[0, 0.62, 0]}>
        {[-1, 1].map((side) => (
          <group key={`leg-${side}`} position={[side * 0.12, 0, 0]}>
            <mesh position={[0, -0.29, 0]} castShadow>
              <boxGeometry args={[0.14, 0.58, 0.16]} />
              <meshStandardMaterial color="#383b3c" roughness={0.96} />
            </mesh>
          </group>
        ))}
      </group>
      <mesh position={[0, 1.02, 0]} castShadow>
        <capsuleGeometry args={[0.22, 0.62, 4, 8]} />
        <meshStandardMaterial color={npc.clothing} roughness={0.93} />
      </mesh>
      <mesh position={[0, 1.69, 0.015]} castShadow>
        <sphereGeometry args={[0.18, 12, 10]} />
        <meshStandardMaterial color="#c79b7c" roughness={0.95} />
      </mesh>
      <mesh
        position={[0, 1.83, -0.025]}
        rotation={[0, 0, Math.PI]}
        castShadow
      >
        {npc.category === "civilian" ? (
          <coneGeometry args={[0.22, 0.28, 8]} />
        ) : (
          <cylinderGeometry args={[0.2, 0.2, 0.11, 10]} />
        )}
        <meshStandardMaterial color={headwearColor} roughness={0.9} />
      </mesh>
      <group ref={arms} position={[0, 1.34, 0]}>
        {[-1, 1].map((side) => (
          <group key={`arm-${side}`} position={[side * 0.28, 0, 0]}>
            <mesh position={[0, -0.25, 0]} castShadow>
              <boxGeometry args={[0.13, 0.5, 0.15]} />
              <meshStandardMaterial color={npc.clothing} roughness={0.94} />
            </mesh>
            {npc.category !== "civilian" && side === 1 && (
              <mesh position={[0, -0.37, 0.085]}>
                <sphereGeometry args={[0.075, 8, 8]} />
                <meshStandardMaterial
                  color={npc.accent}
                  emissive={npc.accent}
                  emissiveIntensity={0.08}
                />
              </mesh>
            )}
          </group>
        ))}
      </group>
    </group>
  );
}
