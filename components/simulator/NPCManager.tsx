"use client";

import {
  createRef,
  useCallback,
  useRef,
  useState,
  useMemo,
  type RefObject,
} from "react";
import { useFrame } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import * as THREE from "three";

import {
  maximumActiveNPCs,
  npcInteractionRange,
  npcProfiles,
  npcSpawnCheckInterval,
  npcSpawnRadius,
} from "../../systems/NPCConfig";
import type { RiverEvacuationStatus } from "../../systems/WaterEnvironmentConfig";
import NPCController from "./NPCController";

type Props = {
  playerRef: RefObject<THREE.Group | null>;
  enabled: boolean;
  evacuationStatus: RiverEvacuationStatus;
  onInteract: (npcId: string) => void;
  onNearbyNPCChange: (npcId: string | null) => void;
  onEvacueesAtDock: (count: number) => void;
};

export default function NPCManager({
  playerRef,
  enabled,
  evacuationStatus,
  onInteract,
  onNearbyNPCChange,
  onEvacueesAtDock,
}: Props) {
  const npcRefs = useMemo(
    () => npcProfiles.map(() => createRef<THREE.Group>()),
    [],
  );
  const [activeIds, setActiveIds] = useState<string[]>([]);
  const activeIdsRef = useRef<string[]>([]);
  const nearbyNpcId = useRef<string | null>(null);
  const arrivedEvacuees = useRef(new Set<string>());
  const previousInteract = useRef(false);
  const spawnCheck = useRef(0);
  const [, getKeys] = useKeyboardControls<"interact">();
  const reportEvacueeAtDock = useCallback(
    (npcId: string, dockId: string) => {
      if (dockId !== "district-quay" || arrivedEvacuees.current.has(npcId)) {
        return;
      }
      arrivedEvacuees.current.add(npcId);
      onEvacueesAtDock(arrivedEvacuees.current.size);
    },
    [onEvacueesAtDock],
  );

  useFrame((_, delta) => {
    const keys = getKeys();
    if (!enabled || !playerRef.current) {
      previousInteract.current = keys.interact;
      if (nearbyNpcId.current) {
        nearbyNpcId.current = null;
        onNearbyNPCChange(null);
      }
      return;
    }

    spawnCheck.current += delta;
    if (spawnCheck.current >= npcSpawnCheckInterval) {
      spawnCheck.current = 0;
      const position = playerRef.current.position;
      const eventNPCs =
        evacuationStatus === "inactive"
          ? []
          : npcProfiles
              .filter((npc) => npc.category === "civilian")
              .map((npc) => npc.id);
      const nextIds = npcProfiles
        .map((npc) => ({
          id: npc.id,
          distance: Math.hypot(
            npc.position[0] - position.x,
            npc.position[2] - position.z,
          ),
        }))
        .filter(
          (entry) =>
            entry.distance <= npcSpawnRadius || eventNPCs.includes(entry.id),
        )
        .sort((left, right) => left.distance - right.distance)
        .slice(0, maximumActiveNPCs)
        .map((entry) => entry.id);

      if (
        nextIds.length !== activeIdsRef.current.length ||
        nextIds.some((id, index) => id !== activeIdsRef.current[index])
      ) {
        activeIdsRef.current = nextIds;
        setActiveIds(nextIds);
      }
    }

    let nearestId: string | null = null;
    let nearestDistance = npcInteractionRange;
    for (const [index, npc] of npcProfiles.entries()) {
      if (!activeIdsRef.current.includes(npc.id)) continue;
      const position = npcRefs[index].current?.position;
      if (!position) continue;
      const distance = Math.hypot(
        position.x - playerRef.current.position.x,
        position.z - playerRef.current.position.z,
      );
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestId = npc.id;
      }
    }

    if (nearestId !== nearbyNpcId.current) {
      nearbyNpcId.current = nearestId;
      onNearbyNPCChange(nearestId);
    }

    if (keys.interact && !previousInteract.current && nearestId) {
      onInteract(nearestId);
    }
    previousInteract.current = keys.interact;
  });

  return (
    <>
      {npcProfiles.map((npc, index) => (
        <NPCController
          key={npc.id}
          npc={npc}
          npcRef={npcRefs[index]}
          active={activeIds.includes(npc.id)}
          enabled={enabled}
          evacuationStatus={evacuationStatus}
          onReachedDock={reportEvacueeAtDock}
        />
      ))}
    </>
  );
}
