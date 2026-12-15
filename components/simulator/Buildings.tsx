"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

type BuildingData = {
  position: [number, number, number];
  width: number;
  height: number;
  depth: number;
  roofHeight: number;
  color: string;
  roofColor: string;
  chimney: boolean;
};

const buildings: BuildingData[] = [];
const stonePalette = ["#8d877a", "#a09786", "#79796f", "#9a907f", "#807d73"];
const roofPalette = ["#873e32", "#9a4939", "#75372e", "#a75540"];
const blockSize = 13.5;

for (let x = -5; x <= 5; x++) {
  for (let z = -5; z <= 5; z++) {
    if (x === 0 || z === 0 || (Math.abs(x) <= 1 && Math.abs(z) <= 1)) {
      continue;
    }

    const seed = Math.abs(Math.sin(x * 12.9898 + z * 78.233));
    const variation = Math.abs(Math.sin(x * 45.164 + z * 11.73));
    const width = 6.1 + seed * 1.6;
    const depth = 6.1 + variation * 1.6;
    const height = 4.8 + variation * 2.8;
    const roofHeight = 2 + seed * 1.1;

    buildings.push({
      position: [x * blockSize, height / 2, z * blockSize],
      width,
      height,
      depth,
      roofHeight,
      color: stonePalette[Math.floor(seed * stonePalette.length)],
      roofColor: roofPalette[Math.floor(variation * roofPalette.length)],
      chimney: seed > 0.38,
    });
  }
}

export const anchorPoints = buildings.map((building, index) => ({
  id: index,
  position: new THREE.Vector3(
    building.position[0],
    building.height + building.roofHeight + 0.4,
    building.position[2],
  ),
}));

export const buildingBounds = buildings.map((building, id) => ({
  id,
  minX: building.position[0] - building.width / 2,
  maxX: building.position[0] + building.width / 2,
  minY: 0,
  maxY: building.height,
  minZ: building.position[2] - building.depth / 2,
  maxZ: building.position[2] + building.depth / 2,
}));

function Building({ data }: { data: BuildingData }) {
  return (
    <group position={data.position}>
      <mesh position={[0, -data.height / 2 + 0.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[data.width + 0.35, 0.5, data.depth + 0.35]} />
        <meshStandardMaterial color="#6e685e" roughness={0.96} />
      </mesh>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[data.width, data.height, data.depth]} />
        <meshStandardMaterial color={data.color} roughness={0.93} />
      </mesh>
      <mesh
        position={[0, data.height / 2 + data.roofHeight / 2, 0]}
        rotation={[0, Math.PI / 4, 0]}
        castShadow
        receiveShadow
      >
        <coneGeometry args={[Math.max(data.width, data.depth) * 0.78, data.roofHeight, 4]} />
        <meshStandardMaterial color={data.roofColor} roughness={0.86} />
      </mesh>
      <mesh
        position={[0, -data.height / 2 + 0.95, data.depth / 2 + 0.025]}
        castShadow
      >
        <boxGeometry args={[0.9, 1.9, 0.08]} />
        <meshStandardMaterial color="#50382c" roughness={0.88} />
      </mesh>
      {data.chimney && (
        <mesh
          position={[data.width * 0.22, data.height / 2 + data.roofHeight * 0.72, 0]}
          castShadow
        >
          <boxGeometry args={[0.55, 1.25, 0.55]} />
          <meshStandardMaterial color="#6e6255" roughness={0.95} />
        </mesh>
      )}
    </group>
  );
}

export default function Buildings() {
  const windows = useRef<THREE.InstancedMesh>(null);
  const matrices = useMemo(() => {
    const entries: THREE.Matrix4[] = [];
    const object = new THREE.Object3D();

    for (const building of buildings) {
      const rows = Math.max(1, Math.floor(building.height / 2.5));
      const columns = Math.max(2, Math.floor(building.width / 2));
      for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
          const x =
            -building.width / 2 +
            ((column + 0.5) * building.width) / columns;
          const y =
            building.position[1] -
            building.height / 2 +
            1.45 +
            row * 2.15;
          const z =
            building.position[2] -
            building.depth / 2 +
            ((column + 0.5) * building.depth) / columns;

          object.position.set(
            building.position[0] + x,
            y,
            building.position[2] + building.depth / 2 + 0.012,
          );
          object.rotation.set(0, 0, 0);
          object.updateMatrix();
          entries.push(object.matrix.clone());

          object.position.set(
            building.position[0] + x,
            y,
            building.position[2] - building.depth / 2 - 0.012,
          );
          object.rotation.set(0, Math.PI, 0);
          object.updateMatrix();
          entries.push(object.matrix.clone());

          object.position.set(
            building.position[0] + building.width / 2 + 0.012,
            y,
            z,
          );
          object.rotation.set(0, Math.PI / 2, 0);
          object.updateMatrix();
          entries.push(object.matrix.clone());

          object.position.set(
            building.position[0] - building.width / 2 - 0.012,
            y,
            z,
          );
          object.rotation.set(0, -Math.PI / 2, 0);
          object.updateMatrix();
          entries.push(object.matrix.clone());
        }
      }
    }

    return entries;
  }, []);

  useLayoutEffect(() => {
    if (!windows.current) return;
    matrices.forEach((matrix, index) => windows.current?.setMatrixAt(index, matrix));
    windows.current.instanceMatrix.needsUpdate = true;
  }, [matrices]);

  return (
    <group>
      {buildings.map((building, index) => (
        <Building key={index} data={building} />
      ))}
      <instancedMesh ref={windows} args={[undefined, undefined, matrices.length]}>
        <planeGeometry args={[0.38, 0.62]} />
        <meshStandardMaterial
          color="#d7bd83"
          emissive="#6b4c23"
          emissiveIntensity={0.2}
          roughness={0.8}
        />
      </instancedMesh>
    </group>
  );
}
