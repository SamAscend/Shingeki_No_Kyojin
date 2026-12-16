"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { districtSites, farmFields } from "../../systems/WorldRegions";
import { riverWaypoints } from "../../systems/WaterEnvironmentConfig";

function isNearSettlement(x: number, z: number) {
  return districtSites.some(
    (site) =>
      Math.hypot(x - site.center[0], z - site.center[1]) <
      site.radius * 12 + 9,
  );
}

function isNearFarm(x: number, z: number) {
  return farmFields.some((field) => {
    const dx = x - field.center[0];
    const dz = z - field.center[1];
    const localX =
      dx * Math.cos(field.rotation) - dz * Math.sin(field.rotation);
    const localZ =
      dx * Math.sin(field.rotation) + dz * Math.cos(field.rotation);
    return (
      Math.abs(localX) < field.width / 2 + 3 &&
      Math.abs(localZ) < field.depth / 2 + 3
    );
  });
}

function isNearRiver(x: number, z: number) {
  return riverWaypoints.some(
    (waypoint) =>
      Math.hypot(
        x - waypoint.position[0],
        z - waypoint.position[2],
      ) <
      waypoint.width / 2 + 12,
  );
}

const trees = Array.from({ length: 220 }, (_, index) => {
  const angle = index * 2.399963;
  const ring = Math.floor(index / 55);
  const radius = 125 + ring * 9 + ((index * 17) % 13);
  const scale = 0.72 + ((index * 7) % 9) * 0.055;
  return {
    x: Math.cos(angle) * radius,
    z: Math.sin(angle) * radius,
    scale,
  };
}).filter((tree) => !isNearSettlement(tree.x, tree.z));

const grassBlades = Array.from({ length: 1400 }, (_, index) => {
  const angle = index * 2.399963;
  const radius = 178 + ((index * 37) % 43);
  const scale = 0.55 + ((index * 11) % 8) * 0.08;
  return {
    x: Math.cos(angle) * radius,
    z: Math.sin(angle) * radius,
    scale,
  };
}).filter(
  (blade) =>
    !isNearSettlement(blade.x, blade.z) &&
    !isNearFarm(blade.x, blade.z) &&
    !isNearRiver(blade.x, blade.z),
);

export default function Vegetation() {
  const trunks = useRef<THREE.InstancedMesh>(null);
  const crowns = useRef<THREE.InstancedMesh>(null);
  const grass = useRef<THREE.InstancedMesh>(null);
  const matrices = useMemo(() => {
    const trunkMatrices: THREE.Matrix4[] = [];
    const crownMatrices: THREE.Matrix4[] = [];
    const grassMatrices: THREE.Matrix4[] = [];
    const object = new THREE.Object3D();

    for (const tree of trees) {
      object.position.set(tree.x, 1.25 * tree.scale, tree.z);
      object.scale.setScalar(tree.scale);
      object.updateMatrix();
      trunkMatrices.push(object.matrix.clone());

      object.position.set(tree.x, 4.2 * tree.scale, tree.z);
      object.scale.set(tree.scale, tree.scale * 1.25, tree.scale);
      object.updateMatrix();
      crownMatrices.push(object.matrix.clone());
    }

    for (const blade of grassBlades) {
      object.position.set(blade.x, blade.scale * 0.32, blade.z);
      object.rotation.y = blade.x * 0.1;
      object.scale.set(blade.scale, blade.scale, blade.scale);
      object.updateMatrix();
      grassMatrices.push(object.matrix.clone());
    }

    return { trunkMatrices, crownMatrices, grassMatrices };
  }, []);

  useLayoutEffect(() => {
    if (!trunks.current || !crowns.current || !grass.current) return;
    matrices.trunkMatrices.forEach((matrix, index) =>
      trunks.current?.setMatrixAt(index, matrix),
    );
    matrices.crownMatrices.forEach((matrix, index) =>
      crowns.current?.setMatrixAt(index, matrix),
    );
    matrices.grassMatrices.forEach((matrix, index) =>
      grass.current?.setMatrixAt(index, matrix),
    );
    trunks.current.instanceMatrix.needsUpdate = true;
    crowns.current.instanceMatrix.needsUpdate = true;
    grass.current.instanceMatrix.needsUpdate = true;
  }, [matrices]);

  return (
    <group>
      <instancedMesh
        ref={trunks}
        args={[undefined, undefined, trees.length]}
        castShadow
      >
        <cylinderGeometry args={[0.24, 0.34, 2.5, 7]} />
        <meshStandardMaterial color="#594332" roughness={1} />
      </instancedMesh>
      <instancedMesh
        ref={crowns}
        args={[undefined, undefined, trees.length]}
        castShadow
      >
        <coneGeometry args={[2.1, 5, 7]} />
        <meshStandardMaterial color="#3e5940" roughness={0.98} />
      </instancedMesh>
      <instancedMesh
        ref={grass}
        args={[undefined, undefined, grassBlades.length]}
      >
        <coneGeometry args={[0.16, 0.65, 4]} />
        <meshStandardMaterial color="#697a45" roughness={1} />
      </instancedMesh>
    </group>
  );
}
