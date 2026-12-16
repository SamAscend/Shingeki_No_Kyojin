"use client";

import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

import {
  riverBankWidth,
  riverBridgeCrossings,
  riverDocks,
  riverWaypoints,
} from "../../systems/WaterEnvironmentConfig";
import { createRiverCurve, getRiverCrossSection } from "../../systems/RiverPath";

const riverSegments = 96;

function createRiverSurface(curve: THREE.CatmullRomCurve3) {
  const positions = new Float32Array((riverSegments + 1) * 2 * 3);
  const uvs = new Float32Array((riverSegments + 1) * 2 * 2);
  const indices: number[] = [];

  for (let index = 0; index <= riverSegments; index++) {
    const progress = index / riverSegments;
    const point = curve.getPointAt(progress);
    const tangent = curve.getTangentAt(progress);
    const side = new THREE.Vector3(tangent.z, 0, -tangent.x).normalize();
    const { halfWidth } = getRiverCrossSection(point.z);

    for (let edge = 0; edge < 2; edge++) {
      const direction = edge === 0 ? -1 : 1;
      const offset = (halfWidth + 0.08) * direction;
      const vertex = (index * 2 + edge) * 3;
      positions[vertex] = point.x + side.x * offset;
      positions[vertex + 1] = 0.025;
      positions[vertex + 2] = point.z + side.z * offset;

      const uv = (index * 2 + edge) * 2;
      uvs[uv] = edge;
      uvs[uv + 1] = progress * 12;

      if (index < riverSegments) {
        const first = index * 2;
        indices.push(first, first + 2, first + 1, first + 1, first + 2, first + 3);
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function createRiverbank(
  curve: THREE.CatmullRomCurve3,
  sideSign: -1 | 1,
) {
  const positions = new Float32Array((riverSegments + 1) * 2 * 3);
  const uvs = new Float32Array((riverSegments + 1) * 2 * 2);
  const indices: number[] = [];

  for (let index = 0; index <= riverSegments; index++) {
    const progress = index / riverSegments;
    const point = curve.getPointAt(progress);
    const tangent = curve.getTangentAt(progress);
    const side = new THREE.Vector3(tangent.z, 0, -tangent.x).normalize();
    const { halfWidth } = getRiverCrossSection(point.z);
    const edges = [halfWidth, halfWidth + riverBankWidth];

    for (let edge = 0; edge < 2; edge++) {
      const offset = edges[edge] * sideSign;
      const vertex = (index * 2 + edge) * 3;
      positions[vertex] = point.x + side.x * offset;
      positions[vertex + 1] = -0.035 + Math.sin(progress * Math.PI) * 0.025;
      positions[vertex + 2] = point.z + side.z * offset;

      const uv = (index * 2 + edge) * 2;
      uvs[uv] = edge;
      uvs[uv + 1] = progress * 8;

      if (index < riverSegments) {
        const first = index * 2;
        indices.push(first, first + 1, first + 2, first + 1, first + 3, first + 2);
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function createFlowTexture() {
  const size = 64;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const wave = Math.sin(x * 0.42 + Math.sin(y * 0.19) * 2.2);
      const shimmer = Math.max(0, wave) * 72;
      const index = (y * size + x) * 4;
      data[index] = 178 + shimmer;
      data[index + 1] = 205 + shimmer * 0.55;
      data[index + 2] = 216 + shimmer * 0.4;
      data[index + 3] = 255;
    }
  }

  const texture = new THREE.DataTexture(
    data,
    size,
    size,
    THREE.RGBAFormat,
  );
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 3);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function Dock({
  dock,
}: {
  dock: (typeof riverDocks)[number];
}) {
  const riverSide = dock.landingSide;
  return (
    <group position={[...dock.position]} rotation={[0, dock.rotation, 0]}>
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
        <boxGeometry args={[8, 0.42, 12]} />
        <meshStandardMaterial color="#71543a" roughness={0.92} />
      </mesh>
      {Array.from({ length: 7 }, (_, index) => (
        <mesh
          key={`plank-${index}`}
          position={[0, 0.445, -5.15 + index * 1.7]}
          receiveShadow
        >
          <boxGeometry args={[8.1, 0.08, 0.14]} />
          <meshStandardMaterial color="#9b7952" roughness={0.9} />
        </mesh>
      ))}
      {[-1, 1].map((side) => (
        <mesh
          key={`post-${side}`}
          position={[-riverSide * 3.25, 0.05, side * 4.8]}
          castShadow
        >
          <cylinderGeometry args={[0.2, 0.26, 1.3, 8]} />
          <meshStandardMaterial color="#493a2d" roughness={0.94} />
        </mesh>
      ))}
      <mesh position={[riverSide * 2.8, 0.74, 0]} castShadow>
        <boxGeometry args={[0.18, 1, 0.18]} />
        <meshStandardMaterial color="#493a2d" roughness={0.94} />
      </mesh>
      <mesh position={[riverSide * 2.8, 1.32, 0]}>
        <boxGeometry args={[2.8, 0.95, 0.16]} />
        <meshStandardMaterial color="#d2bd8c" roughness={0.86} />
      </mesh>
      <mesh position={[riverSide * 2.8, 1.32, 0.1]}>
        <planeGeometry args={[2.5, 0.72]} />
        <meshStandardMaterial color="#34433c" roughness={0.9} />
      </mesh>
    </group>
  );
}

function StoneBridge({
  crossing,
}: {
  crossing: (typeof riverBridgeCrossings)[number];
}) {
  return (
    <group position={[crossing.centerX, 0, crossing.centerZ]}>
      <mesh position={[0, 2.7, 0]} castShadow receiveShadow>
        <boxGeometry args={[13, 0.4, 7]} />
        <meshStandardMaterial color="#8f8878" roughness={0.95} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[0, 3.35, side * 3.12]} castShadow>
            <boxGeometry args={[13, 0.9, 0.5]} />
            <meshStandardMaterial color="#a39a87" roughness={0.93} />
          </mesh>
          <mesh
            position={[side * 10.4, 1.35, 0]}
            rotation={[0, 0, -side * 0.29]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[9.2, 0.4, 7]} />
            <meshStandardMaterial color="#8f8878" roughness={0.95} />
          </mesh>
          <mesh position={[side * 5.25, 1.2, 0]} castShadow>
            <boxGeometry args={[1.5, 2.5, 6.6]} />
            <meshStandardMaterial color="#7d776b" roughness={0.97} />
          </mesh>
        </group>
      ))}
      {Array.from({ length: 11 }, (_, index) => (
        <mesh
          key={`stone-${index}`}
          position={[-5.8 + index * 1.16, 2.93, 0]}
          receiveShadow
        >
          <boxGeometry args={[0.11, 0.06, 6.3]} />
          <meshStandardMaterial color="#696458" roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

function RiversideTrees() {
  const trees = [
    [226, -30],
    [217, -80],
    [188, -130],
    [158, -160],
    [226, 30],
    [217, 80],
    [188, 130],
    [158, 160],
  ] as const;

  return (
    <group>
      {trees.map(([x, z], index) => (
        <group key={`river-tree-${index}`} position={[x, 0, z]}>
          <mesh position={[0, 2.2, 0]} castShadow>
            <cylinderGeometry args={[0.34, 0.5, 4.4, 7]} />
            <meshStandardMaterial color="#604b36" roughness={1} />
          </mesh>
          <mesh position={[0, 5, 0]} castShadow>
            <coneGeometry args={[3.5, 6.3, 7]} />
            <meshStandardMaterial color={index % 2 ? "#52674d" : "#607151"} roughness={1} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function RiverEnvironment() {
  const curve = useMemo(() => createRiverCurve(), []);
  const surface = useMemo(() => createRiverSurface(curve), [curve]);
  const leftBank = useMemo(() => createRiverbank(curve, -1), [curve]);
  const rightBank = useMemo(() => createRiverbank(curve, 1), [curve]);
  const flowTexture = useMemo(() => createFlowTexture(), []);

  useEffect(() => () => flowTexture.dispose(), [flowTexture]);

  useFrame((state) => {
    flowTexture.offset.y = -state.clock.elapsedTime * 0.045;
  });

  return (
    <group>
      <mesh geometry={leftBank} receiveShadow>
        <meshStandardMaterial
          color="#82785d"
          roughness={1}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh geometry={rightBank} receiveShadow>
        <meshStandardMaterial
          color="#82785d"
          roughness={1}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh geometry={surface} receiveShadow>
        <meshStandardMaterial
          color="#3e8295"
          map={flowTexture}
          roughness={0.28}
          metalness={0.08}
          side={THREE.DoubleSide}
          transparent
          opacity={0.88}
        />
      </mesh>
      {riverDocks.map((dock) => (
        <Dock key={dock.id} dock={dock} />
      ))}
      {riverBridgeCrossings.map((crossing) => (
        <StoneBridge key={crossing.centerZ} crossing={crossing} />
      ))}
      <RiversideTrees />
      {riverWaypoints.map((waypoint, index) => (
        <mesh
          key={`shore-stone-${index}`}
          position={[
            waypoint.position[0] + waypoint.width / 2 + 0.45,
            0.12,
            waypoint.position[2],
          ]}
          rotation={[0, index * 0.4, 0]}
          castShadow
        >
          <dodecahedronGeometry args={[0.65, 0]} />
          <meshStandardMaterial color="#777365" roughness={1} />
        </mesh>
      ))}
    </group>
  );
}
