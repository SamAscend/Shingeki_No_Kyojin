import * as THREE from "three";

import { buildingBounds } from "../components/simulator/Buildings";
import { getCarriagePositions } from "./TrafficRoutes";
import {
  getBridgeSurfaceHeight,
  getRiverCrossSection,
  isOnBridge,
} from "./RiverPath";
import {
  dockSurfaceHeight,
  riverDocks,
  riverWaypoints,
} from "./WaterEnvironmentConfig";
import { destroyedBuildingIds } from "./WorldDamage";
import {
  isWallGatePassable,
  wallGateProfiles,
} from "./WallGateSystem";

const playerRadius = 0.34;
const playerHeight = 2.2;
const wallRings = wallGateProfiles.map(({ id, radius, height, gateWidth }) => ({
  id,
  radius,
  height,
  gateWidth,
}));
const buildingBoxes = buildingBounds.map(
  (building) =>
    new THREE.Box3(
      new THREE.Vector3(building.minX, building.minY, building.minZ),
      new THREE.Vector3(building.maxX, building.maxY, building.maxZ),
    ),
);
const hitPoint = new THREE.Vector3();

function getWallHitDistance(
  origin: THREE.Vector3,
  direction: THREE.Vector3,
  maxDistance: number,
  endpointTolerance = 0,
) {
  const horizontalLengthSq =
    direction.x * direction.x + direction.z * direction.z;
  if (horizontalLengthSq < 0.0001) return Infinity;

  let closest = Infinity;
  for (const wall of wallRings) {
    const b = 2 * (origin.x * direction.x + origin.z * direction.z);
    const c = origin.x * origin.x + origin.z * origin.z - wall.radius ** 2;
    const discriminant = b * b - 4 * horizontalLengthSq * c;
    if (discriminant < 0) continue;

    const root = Math.sqrt(discriminant);
    const intersections = [
      (-b - root) / (2 * horizontalLengthSq),
      (-b + root) / (2 * horizontalLengthSq),
    ];
    for (const distance of intersections) {
      if (
        distance <= 0.25 ||
        distance >= maxDistance - endpointTolerance ||
        distance >= closest
      ) {
        continue;
      }
      const x = origin.x + direction.x * distance;
      const y = origin.y + direction.y * distance;
      const z = origin.z + direction.z * distance;
      const gate = wallRings.find(
        (entry) =>
          entry.id === wall.id &&
          z > 0 &&
          Math.abs(x) <= entry.gateWidth / 2 &&
          isWallGatePassable(entry.id, y, 0.05),
      );
      if (gate) continue;
      if (y < 0 || y > wall.height) continue;
      if (z > 0 && Math.abs(x) < 5.2) continue;
      closest = distance;
    }
  }

  return closest;
}

export function resolveWorldCollisions(
  position: THREE.Vector3,
  velocity: THREE.Vector3,
  time: number,
  previousPosition: THREE.Vector3,
  characterScale = 1,
  collisionRadiusMultiplier = 1,
) {
  const scaledPlayerRadius =
    playerRadius * characterScale * collisionRadiusMultiplier;
  const scaledPlayerHeight = playerHeight * characterScale;
  const carriages = getCarriagePositions(time);
  for (let pass = 0; pass < 2; pass++) {
    for (const building of buildingBounds) {
      if (destroyedBuildingIds.has(building.id)) continue;
      if (position.y + scaledPlayerHeight <= building.minY) {
        continue;
      }

      const minX = building.minX - scaledPlayerRadius;
      const maxX = building.maxX + scaledPlayerRadius;
      const minZ = building.minZ - scaledPlayerRadius;
      const maxZ = building.maxZ + scaledPlayerRadius;

      const overlapsFootprint =
        position.x > minX &&
        position.x < maxX &&
        position.z > minZ &&
        position.z < maxZ;
      if (
        overlapsFootprint &&
        velocity.y <= 0 &&
        previousPosition.y >= building.maxY &&
        position.y < building.maxY
      ) {
        position.y = building.maxY;
        velocity.y = 0;
        continue;
      }

      if (position.y >= building.maxY) continue;
      if (
        position.x <= minX ||
        position.x >= maxX ||
        position.z <= minZ ||
        position.z >= maxZ
      ) {
        continue;
      }

      const penetration = [
        { amount: position.x - minX, axis: "x", value: minX },
        { amount: maxX - position.x, axis: "x", value: maxX },
        { amount: position.z - minZ, axis: "z", value: minZ },
        { amount: maxZ - position.z, axis: "z", value: maxZ },
      ].sort((a, b) => a.amount - b.amount)[0];

      if (penetration.axis === "x") {
        position.x = penetration.value;
        velocity.x = 0;
      } else {
        position.z = penetration.value;
        velocity.z = 0;
      }
    }

    if (position.y < 1.35) {
      for (const carriage of carriages) {
        const minX = carriage.x - 1.25 - scaledPlayerRadius;
        const maxX = carriage.x + 1.25 + scaledPlayerRadius;
        const minZ = carriage.z - 1.9 - scaledPlayerRadius;
        const maxZ = carriage.z + 3 + scaledPlayerRadius;
        if (
          position.x <= minX ||
          position.x >= maxX ||
          position.z <= minZ ||
          position.z >= maxZ
        ) {
          continue;
        }

        const penetration = [
          { amount: position.x - minX, axis: "x", value: minX },
          { amount: maxX - position.x, axis: "x", value: maxX },
          { amount: position.z - minZ, axis: "z", value: minZ },
          { amount: maxZ - position.z, axis: "z", value: maxZ },
        ].sort((a, b) => a.amount - b.amount)[0];

        if (penetration.axis === "x") {
          position.x = penetration.value;
          velocity.x = carriage.direction * 1;
        } else {
          position.z = penetration.value;
          velocity.z = carriage.direction * 1;
        }
      }
    }

    const riverStartZ = riverWaypoints[0].position[2];
    const riverEndZ = riverWaypoints[riverWaypoints.length - 1].position[2];
    if (
      position.y < 0.8 &&
      position.z >= riverStartZ &&
      position.z <= riverEndZ &&
      !isOnBridge(position.x, position.z)
    ) {
      const { centerX, halfWidth } = getRiverCrossSection(position.z);
      const riverEdge = halfWidth + scaledPlayerRadius + 0.15;
      if (Math.abs(position.x - centerX) < riverEdge) {
        const side =
          Math.sign(position.x - centerX) ||
          Math.sign(previousPosition.x - centerX) ||
          -1;
        position.x = centerX + side * riverEdge;
        if (velocity.x * side < 0) velocity.x = 0;
      }
    }

    const bridgeSurface = getBridgeSurfaceHeight(position.x, position.z);
    if (
      bridgeSurface > 0 &&
      velocity.y <= 0 &&
      position.y < bridgeSurface
    ) {
      position.y = bridgeSurface;
      velocity.y = 0;
    }

    for (const dock of riverDocks) {
      const offsetX = position.x - dock.position[0];
      const offsetZ = position.z - dock.position[2];
      const localX =
        offsetX * Math.cos(dock.rotation) -
        offsetZ * Math.sin(dock.rotation);
      const localZ =
        offsetX * Math.sin(dock.rotation) +
        offsetZ * Math.cos(dock.rotation);
      if (
        Math.abs(localX) < 4 + scaledPlayerRadius &&
        Math.abs(localZ) < 6 + scaledPlayerRadius &&
        velocity.y <= 0 &&
        previousPosition.y >= dockSurfaceHeight &&
        position.y < dockSurfaceHeight
      ) {
        position.y = dockSurfaceHeight;
        velocity.y = 0;
      }
    }

    for (const wall of wallRings) {
      if (position.y >= wall.height || position.y + scaledPlayerHeight <= 0) continue;

      const currentRadius = Math.hypot(position.x, position.z);
      if (Math.abs(currentRadius - wall.radius) > scaledPlayerRadius) continue;
      if (
        position.z > 0 &&
        Math.abs(position.x) <= wall.gateWidth / 2 &&
        isWallGatePassable(wall.id, position.y, scaledPlayerHeight)
      ) {
        continue;
      }

      const previousRadius = Math.hypot(
        previousPosition.x,
        previousPosition.z,
      );
      const side = previousRadius < wall.radius ? -1 : 1;
      const normalX = currentRadius > 0 ? position.x / currentRadius : 0;
      const normalZ = currentRadius > 0 ? position.z / currentRadius : 1;
      const targetRadius = wall.radius + side * (scaledPlayerRadius + 0.8);
      position.x = normalX * targetRadius;
      position.z = normalZ * targetRadius;

      const radialVelocity = velocity.x * normalX + velocity.z * normalZ;
      if ((side < 0 && radialVelocity > 0) || (side > 0 && radialVelocity < 0)) {
        velocity.x -= normalX * radialVelocity;
        velocity.z -= normalZ * radialVelocity;
      }
    }
  }
}

export function getCameraSafeDistance(
  origin: THREE.Vector3,
  direction: THREE.Vector3,
  maxDistance: number,
) {
  const ray = new THREE.Ray(origin, direction);
  let safeDistance = maxDistance;

  for (const [id, box] of buildingBoxes.entries()) {
    if (destroyedBuildingIds.has(id)) continue;
    const hit = ray.intersectBox(box, hitPoint);
    if (hit) {
      const distance = origin.distanceTo(hit);
      if (distance > 0.25) safeDistance = Math.min(safeDistance, distance - 0.4);
    }
  }

  return Math.min(
    safeDistance,
    getWallHitDistance(origin, direction, maxDistance) - 0.4,
  );
}
