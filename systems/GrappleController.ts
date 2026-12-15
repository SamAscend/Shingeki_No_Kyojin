import * as THREE from "three";

import { buildingBounds } from "../components/simulator/Buildings";
import { hasClearGrapplePath } from "./CollisionSystem";

export type GrappleSide = "left" | "right";

export type GrappleTarget = {
  id: number;
  point: THREE.Vector3;
  distance: number;
};

export function getGrappleSideOffset(side: GrappleSide) {
  // The avatar faces local +Z, so its left side is local +X.
  return side === "left" ? 0.3 : -0.3;
}

const targetMaterial = new THREE.MeshBasicMaterial({
  side: THREE.DoubleSide,
});
const boxGeometry = new THREE.BoxGeometry(1, 1, 1);
const targetIds = new WeakMap<THREE.Object3D, number>();
const targetMeshes: THREE.Mesh[] = buildingBounds.map((building) => {
  const mesh = new THREE.Mesh(boxGeometry, targetMaterial);
  mesh.position.set(
    (building.minX + building.maxX) / 2,
    (building.minY + building.maxY) / 2,
    (building.minZ + building.maxZ) / 2,
  );
  mesh.scale.set(
    building.maxX - building.minX,
    building.maxY - building.minY,
    building.maxZ - building.minZ,
  );
  targetIds.set(mesh, building.id);
  mesh.updateMatrixWorld(true);
  return mesh;
});

const wallTargets = [
  { radius: 110, height: 22 },
  { radius: 170, height: 29 },
  { radius: 232, height: 36 },
].map((wall, index) => {
  const geometry = new THREE.CylinderGeometry(
    wall.radius,
    wall.radius,
    wall.height,
    128,
    1,
    true,
    0.15,
    Math.PI * 2 - 0.3,
  );
  const mesh = new THREE.Mesh(geometry, targetMaterial);
  mesh.position.y = wall.height / 2;
  targetIds.set(mesh, buildingBounds.length + index);
  mesh.updateMatrixWorld(true);
  return mesh;
});
const grappleTargets = [...targetMeshes, ...wallTargets];

const raycaster = new THREE.Raycaster();
const characterPosition = new THREE.Vector3();
const characterRotation = new THREE.Quaternion();
const localForward = new THREE.Vector3(0, 0, 1);
const localRight = new THREE.Vector3(1, 0, 0);
const shoulderOffset = new THREE.Vector3();
const characterScale = new THREE.Vector3();
const origin = new THREE.Vector3();
const worldUp = new THREE.Vector3(0, 1, 0);

export function getGrappleDirection(
  character: THREE.Object3D,
  side: GrappleSide,
  pitch = 0,
) {
  character.getWorldQuaternion(characterRotation);
  const direction = localForward
    .clone()
    .applyAxisAngle(localRight, -pitch)
    .applyQuaternion(characterRotation)
    .applyAxisAngle(worldUp, side === "left" ? 0.48 : -0.48)
    .normalize();

  return direction;
}

export function findGrappleTarget(
  character: THREE.Object3D,
  side: GrappleSide,
  occupiedIds: ReadonlySet<number>,
  pitch = 0,
): GrappleTarget | null {
  character.getWorldPosition(characterPosition);
  character.getWorldQuaternion(characterRotation);
  character.getWorldScale(characterScale);
  shoulderOffset
    .set(
      getGrappleSideOffset(side) * characterScale.x,
      1.3 * characterScale.y,
      0.15 * characterScale.z,
    )
    .applyQuaternion(characterRotation);
  origin.copy(characterPosition).add(shoulderOffset);

  raycaster.set(origin, getGrappleDirection(character, side, pitch));
  raycaster.near = 0;
  raycaster.far = 80;

  const hits = raycaster.intersectObjects(grappleTargets, false);
  const hit = hits[0];
  if (!hit) return null;

  const id = targetIds.get(hit.object);
  if (id === undefined || occupiedIds.has(id)) return null;
  if (!hasClearGrapplePath(origin, hit.point, id)) return null;

  return {
    id,
    point: hit.point.clone(),
    distance: hit.distance,
  };
}
