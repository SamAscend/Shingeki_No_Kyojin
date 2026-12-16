import type * as THREE from "three";

export type WorldEffect = {
  id: number;
  kind: "blast";
  position: THREE.Vector3;
  radius: number;
  duration: number;
};

export const transformationBlastRadius = 44;
export const destroyedBuildingIds = new Set<number>();

export function markBuildingsDestroyed(ids: readonly number[]) {
  for (const id of ids) destroyedBuildingIds.add(id);
}

export function clearDestroyedBuildings() {
  destroyedBuildingIds.clear();
}
