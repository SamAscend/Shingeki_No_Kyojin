import * as THREE from "three";

import {
  riverBridgeCrossings,
  riverWaypoints,
} from "./WaterEnvironmentConfig";

export function createRiverCurve() {
  return new THREE.CatmullRomCurve3(
    riverWaypoints.map(
      (waypoint) => new THREE.Vector3(...waypoint.position),
    ),
    false,
    "catmullrom",
    0.12,
  );
}

export function getRiverCrossSection(z: number) {
  let segment = 0;
  while (
    segment < riverWaypoints.length - 2 &&
    z > riverWaypoints[segment + 1].position[2]
  ) {
    segment += 1;
  }

  const start = riverWaypoints[segment];
  const end = riverWaypoints[segment + 1];
  const span = end.position[2] - start.position[2];
  const progress =
    span > 0
      ? THREE.MathUtils.clamp((z - start.position[2]) / span, 0, 1)
      : 0;

  return {
    centerX: THREE.MathUtils.lerp(start.position[0], end.position[0], progress),
    halfWidth: THREE.MathUtils.lerp(start.width, end.width, progress) / 2,
    depth: THREE.MathUtils.lerp(start.depth, end.depth, progress),
  };
}

export function isOnBridge(x: number, z: number) {
  return riverBridgeCrossings.some(
    (bridge) =>
      Math.abs(z - bridge.centerZ) <= bridge.halfLength &&
      Math.abs(x - bridge.centerX) <= bridge.rampHalfWidth,
  );
}

export function getBridgeSurfaceHeight(x: number, z: number) {
  const bridge = riverBridgeCrossings.find(
    (entry) =>
      Math.abs(z - entry.centerZ) <= entry.halfLength &&
      Math.abs(x - entry.centerX) <= entry.rampHalfWidth,
  );
  if (!bridge) return 0;
  const distanceFromCenter = Math.abs(x - bridge.centerX);
  if (distanceFromCenter <= bridge.halfDeckWidth) return bridge.deckHeight;

  const rampProgress =
    (bridge.rampHalfWidth - distanceFromCenter) /
    (bridge.rampHalfWidth - bridge.halfDeckWidth);
  return bridge.deckHeight * THREE.MathUtils.clamp(rampProgress, 0, 1);
}
