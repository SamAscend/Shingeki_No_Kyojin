"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

import type { WorldEffect } from "../../systems/WorldDamage";
import { markBuildingsDestroyed } from "../../systems/WorldDamage";
import {
  farmFields,
  middleSettlements,
  outerSettlements,
  type SettlementSite,
  type SettlementStyle,
} from "../../systems/WorldRegions";

type BuildingData = {
  position: [number, number, number];
  width: number;
  height: number;
  depth: number;
  roofHeight: number;
  color: string;
  roofColor: string;
  chimney: boolean;
  style: "inner" | SettlementStyle;
};

const buildings: BuildingData[] = [];
const stonePalette = ["#8d877a", "#a09786", "#79796f", "#9a907f", "#807d73"];
const roofPalette = ["#873e32", "#9a4939", "#75372e", "#a75540"];
const blockSize = 13.5;
const middlePalette = ["#a08f73", "#9a8b72", "#8d806c", "#aa9776"];
const outerPalette = ["#887755", "#988260", "#827b58", "#9b895f"];
const outerRoofPalette = ["#77533b", "#8b6040", "#6e5038"];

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
      style: "inner",
    });
  }
}

function addSettlement(site: SettlementSite) {
  const isMiddle = site.style === "middle";
  const spacing = isMiddle ? 10.5 : 9.5;
  const minRadius = isMiddle ? 112 : 172;
  const maxRadius = isMiddle ? 166 : 228;

  for (let gridX = -site.radius; gridX <= site.radius; gridX++) {
    for (let gridZ = -site.radius; gridZ <= site.radius; gridZ++) {
      if (gridX === 0 || gridZ === 0) continue;

      const x = site.center[0] + gridX * spacing;
      const z = site.center[1] + gridZ * spacing;
      const regionRadius = Math.hypot(x, z);
      const roadRadius = isMiddle ? 140 : 185;
      if (
        regionRadius < minRadius ||
        regionRadius > maxRadius ||
        Math.abs(regionRadius - roadRadius) < 7
      ) {
        continue;
      }

      const seed = Math.abs(Math.sin(x * 12.9898 + z * 78.233));
      const variation = Math.abs(Math.cos(x * 45.164 + z * 11.73));
      const width = isMiddle ? 5.5 + seed * 1.3 : 4.3 + seed * 1.2;
      const depth = isMiddle ? 5.4 + variation * 1.4 : 4.4 + variation;
      const height = isMiddle ? 5.8 + variation * 3 : 3.8 + variation * 2.2;
      const palette = isMiddle ? middlePalette : outerPalette;
      const roofs = isMiddle ? roofPalette : outerRoofPalette;

      buildings.push({
        position: [x, height / 2, z],
        width,
        height,
        depth,
        roofHeight: isMiddle ? 1.9 + seed * 0.9 : 1.5 + seed * 0.55,
        color: palette[Math.floor(seed * palette.length)],
        roofColor: roofs[Math.floor(variation * roofs.length)],
        chimney: seed > (isMiddle ? 0.42 : 0.25),
        style: site.style,
      });
    }
  }
}

middleSettlements.forEach(addSettlement);
outerSettlements.forEach(addSettlement);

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

function FarmField({
  field,
}: {
  field: (typeof farmFields)[number];
}) {
  const rows = Math.max(4, Math.floor(field.depth / 2.6));
  return (
    <group
      position={[field.center[0], 0, field.center[1]]}
      rotation={[0, field.rotation, 0]}
    >
      <mesh position={[0, 0.012, 0]} receiveShadow>
        <planeGeometry args={[field.width, field.depth]} />
        <meshStandardMaterial color="#82754d" roughness={1} />
      </mesh>
      {Array.from({ length: rows }, (_, index) => (
        <mesh
          key={`${field.id}-row-${index}`}
          position={[
            0,
            0.11,
            -field.depth / 2 + ((index + 0.5) * field.depth) / rows,
          ]}
          castShadow
        >
          <boxGeometry args={[field.width * 0.82, 0.18, 0.45]} />
          <meshStandardMaterial
            color={index % 2 === 0 ? "#a99c58" : "#8e914c"}
            roughness={1}
          />
        </mesh>
      ))}
    </group>
  );
}

function Rubble({ data, id }: { data: BuildingData; id: number }) {
  const debris = Array.from({ length: 7 }, (_, index) => {
    const seed = Math.abs(Math.sin(id * 19.17 + index * 47.31));
    const width = 0.8 + seed * 1.8;
    const height = 0.3 + Math.abs(Math.sin(seed * 31.7)) * 0.9;
    const depth = 0.7 + Math.abs(Math.cos(seed * 17.2)) * 1.5;

    return {
      width,
      height,
      depth,
      position: [
        (seed - 0.5) * data.width * 0.8,
        height / 2,
        (Math.cos(seed * 12.4) - 0.5) * data.depth * 0.8,
      ] as [number, number, number],
      rotation: [seed * 0.7, seed * Math.PI, (seed - 0.5) * 0.8] as [
        number,
        number,
        number,
      ],
      color: index % 2 === 0 ? data.color : data.roofColor,
    };
  });

  return (
    <group position={[data.position[0], 0, data.position[2]]}>
      {debris.map((piece, index) => (
        <mesh
          key={`${id}-${index}`}
          position={piece.position}
          rotation={piece.rotation}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[piece.width, piece.height, piece.depth]} />
          <meshStandardMaterial color={piece.color} roughness={0.96} />
        </mesh>
      ))}
    </group>
  );
}

export default function Buildings({
  worldEffect,
}: {
  worldEffect: WorldEffect | null;
}) {
  const windows = useRef<THREE.InstancedMesh>(null);
  const processedBlastId = useRef(0);
  const [destroyedIds, setDestroyedIds] = useState<Set<number>>(() => new Set());
  const matrices = useMemo(() => {
    const entries: { buildingId: number; matrix: THREE.Matrix4 }[] = [];
    const object = new THREE.Object3D();

    for (const [buildingId, building] of buildings.entries()) {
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
          entries.push({ buildingId, matrix: object.matrix.clone() });

          object.position.set(
            building.position[0] + x,
            y,
            building.position[2] - building.depth / 2 - 0.012,
          );
          object.rotation.set(0, Math.PI, 0);
          object.updateMatrix();
          entries.push({ buildingId, matrix: object.matrix.clone() });

          object.position.set(
            building.position[0] + building.width / 2 + 0.012,
            y,
            z,
          );
          object.rotation.set(0, Math.PI / 2, 0);
          object.updateMatrix();
          entries.push({ buildingId, matrix: object.matrix.clone() });

          object.position.set(
            building.position[0] - building.width / 2 - 0.012,
            y,
            z,
          );
          object.rotation.set(0, -Math.PI / 2, 0);
          object.updateMatrix();
          entries.push({ buildingId, matrix: object.matrix.clone() });
        }
      }
    }

    return entries;
  }, []);

  useEffect(() => {
    if (!worldEffect || worldEffect.id === processedBlastId.current) return;
    processedBlastId.current = worldEffect.id;

    const affectedIds = buildings.flatMap((building, id) => {
      const distance = Math.hypot(
        building.position[0] - worldEffect.position.x,
        building.position[2] - worldEffect.position.z,
      );
      return distance <= worldEffect.radius && !destroyedIds.has(id) ? [id] : [];
    });
    if (affectedIds.length === 0) return;

    markBuildingsDestroyed(affectedIds);
    setDestroyedIds((current) => new Set([...current, ...affectedIds]));
  }, [worldEffect, destroyedIds]);

  useLayoutEffect(() => {
    if (!windows.current) return;
    const hidden = new THREE.Object3D();
    matrices.forEach(({ buildingId, matrix }, index) => {
      if (destroyedIds.has(buildingId)) {
        hidden.position.set(0, -1000, 0);
        hidden.scale.setScalar(0);
        hidden.updateMatrix();
        windows.current?.setMatrixAt(index, hidden.matrix);
      } else {
        windows.current?.setMatrixAt(index, matrix);
      }
    });
    windows.current.instanceMatrix.needsUpdate = true;
  }, [destroyedIds, matrices]);

  return (
    <group>
      {buildings.map((building, id) => (
        destroyedIds.has(id) ? (
          <Rubble key={id} id={id} data={building} />
        ) : (
          <Building key={id} data={building} />
        )
      ))}
      {farmFields.map((field) => (
        <FarmField key={field.id} field={field} />
      ))}
      <instancedMesh
        ref={windows}
        args={[undefined, undefined, matrices.length]}
      >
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
