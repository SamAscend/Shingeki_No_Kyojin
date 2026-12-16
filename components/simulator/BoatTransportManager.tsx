"use client";

import { createRef, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import * as THREE from "three";

import {
  boatBoardingRange,
  maximumActiveBoats,
  getRiverDockLandingPosition,
  riverBoats,
} from "../../systems/WaterEnvironmentConfig";
import { createRiverCurve } from "../../systems/RiverPath";
import BoatController from "./BoatController";

type Props = {
  playerRef: RefObject<THREE.Group | null>;
  boardedBoatId: string | null;
  enabled: boolean;
  onBoardedBoatChange: (boatId: string | null) => void;
  onNearbyBoatChange: (boatId: string | null) => void;
  onBoatWaitChange: (waiting: boolean) => void;
  onDisembark: (boatId: string, dockId: string) => void;
};

export default function BoatTransportManager({
  playerRef,
  boardedBoatId,
  enabled,
  onBoardedBoatChange,
  onNearbyBoatChange,
  onBoatWaitChange,
  onDisembark,
}: Props) {
  const boatRefs = useMemo(
    () => riverBoats.slice(0, maximumActiveBoats).map(() => createRef<THREE.Group>()),
    [],
  );
  const curve = useMemo(() => createRiverCurve(), []);
  const previousBoardKey = useRef(false);
  const nearbyBoatId = useRef<string | null>(null);
  const [, getKeys] = useKeyboardControls<"boardBoat">();

  useFrame(() => {
    const keys = getKeys();
    if (!enabled || !playerRef.current) {
      previousBoardKey.current = keys.boardBoat;
      if (nearbyBoatId.current) {
        nearbyBoatId.current = null;
        onNearbyBoatChange(null);
      }
      return;
    }

    const pressed = keys.boardBoat && !previousBoardKey.current;
    previousBoardKey.current = keys.boardBoat;

    if (boardedBoatId) {
      const index = riverBoats.findIndex((boat) => boat.id === boardedBoatId);
      const vessel = index >= 0 ? boatRefs[index]?.current : null;
      if (pressed && vessel) {
        const dockId = vessel.userData.dockId;
        if (vessel.userData.isDocked && typeof dockId === "string") {
          playerRef.current.position.set(
            ...getRiverDockLandingPosition(dockId),
          );
          vessel.userData.playerDisembarked = true;
          onBoatWaitChange(false);
          onDisembark(boardedBoatId, dockId);
          onBoardedBoatChange(null);
        } else {
          onBoatWaitChange(true);
        }
      }
      return;
    }

    let nearestId: string | null = null;
    let nearestDistance = boatBoardingRange;
    for (const [index, boat] of riverBoats.entries()) {
      const vessel = boatRefs[index]?.current;
      if (!vessel?.userData.isDocked) continue;
      const distance = Math.hypot(
        vessel.position.x - playerRef.current.position.x,
        vessel.position.z - playerRef.current.position.z,
      );
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestId = boat.id;
      }
    }

    if (nearestId !== nearbyBoatId.current) {
      nearbyBoatId.current = nearestId;
      onNearbyBoatChange(nearestId);
    }

    if (pressed && nearestId) {
      const boardingIndex = riverBoats.findIndex(
        (boat) => boat.id === nearestId,
      );
      const vessel = boardingIndex >= 0 ? boatRefs[boardingIndex]?.current : null;
      if (vessel) vessel.userData.playerDisembarked = false;
      onBoatWaitChange(false);
      nearbyBoatId.current = null;
      onNearbyBoatChange(null);
      onBoardedBoatChange(nearestId);
    }
  });

  return (
    <>
      {riverBoats.slice(0, maximumActiveBoats).map((boat, index) => (
        <BoatController
          key={boat.id}
          boat={boat}
          curve={curve}
          boatRef={boatRefs[index]}
          playerRef={playerRef}
          boarded={boardedBoatId === boat.id}
          enabled={enabled}
        />
      ))}
    </>
  );
}
