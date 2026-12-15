import type * as THREE from "three";

export type TransformationBlast = {
  id: number;
  position: THREE.Vector3;
  radius: number;
};

export const transformationBlastRadius = 44;
export const destroyedBuildingIds = new Set<number>();

export function markBuildingsDestroyed(ids: readonly number[]) {
  for (const id of ids) destroyedBuildingIds.add(id);
}
