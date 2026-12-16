"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

const cityExtent = 108;
const blockSize = 13.5;
const sideStreetCenters = Array.from({ length: 10 }, (_, index) =>
  (index - 4.5) * blockSize,
);

function isRoad(x: number, z: number) {
  return (
    Math.abs(x) < 3.5 ||
    Math.abs(z) < 3.5 ||
    sideStreetCenters.some((center) => Math.abs(x - center) < 1.65) ||
    sideStreetCenters.some((center) => Math.abs(z - center) < 1.65)
  );
}

export default function Roads() {
  const cobbles = useRef<THREE.InstancedMesh>(null);
  const stones = useMemo(() => {
    const entries: { matrix: THREE.Matrix4; color: THREE.Color }[] = [];
    const object = new THREE.Object3D();
    const color = new THREE.Color();

    for (let x = -cityExtent; x <= cityExtent; x += 1.25) {
      for (let z = -cityExtent; z <= cityExtent; z += 1.25) {
        if (!isRoad(x, z)) continue;
        const seed = Math.abs(Math.sin(x * 12.9898 + z * 78.233));
        object.position.set(x, 0.025, z);
        object.rotation.y = seed * 0.12;
        object.scale.set(1, 1, 0.86 + seed * 0.25);
        object.updateMatrix();
        entries.push({
          matrix: object.matrix.clone(),
          color: color.setHSL(0.09, 0.06, 0.32 + seed * 0.11).clone(),
        });
      }
    }

    return entries;
  }, []);

  useLayoutEffect(() => {
    if (!cobbles.current) return;
    stones.forEach(({ matrix, color }, index) => {
      cobbles.current?.setMatrixAt(index, matrix);
      cobbles.current?.setColorAt(index, color);
    });
    cobbles.current.instanceMatrix.needsUpdate = true;
    if (cobbles.current.instanceColor) {
      cobbles.current.instanceColor.needsUpdate = true;
    }
  }, [stones]);

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]} receiveShadow>
        <planeGeometry args={[7, 220]} />
        <meshStandardMaterial color="#665f55" roughness={1} />
      </mesh>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.003, 185]}
        receiveShadow
      >
        <planeGeometry args={[7, 150]} />
        <meshStandardMaterial color="#665f55" roughness={1} />
      </mesh>
      {[140, 185].map((radius) => (
        <mesh
          key={`ring-road-${radius}`}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.004, 0]}
          receiveShadow
        >
          <ringGeometry args={[radius - 2.4, radius + 2.4, 192]} />
          <meshStandardMaterial
            color={radius < 160 ? "#756d60" : "#776e58"}
            roughness={1}
          />
        </mesh>
      ))}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.003, 0]}
        receiveShadow
      >
        <planeGeometry args={[220, 7]} />
        <meshStandardMaterial color="#665f55" roughness={1} />
      </mesh>
      {sideStreetCenters.map((center) => (
        <group key={center}>
          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            position={[center, 0.003, 0]}
            receiveShadow
          >
            <planeGeometry args={[3.3, 220]} />
            <meshStandardMaterial color="#756d60" roughness={1} />
          </mesh>
          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, 0.003, center]}
            receiveShadow
          >
            <planeGeometry args={[220, 3.3]} />
            <meshStandardMaterial color="#756d60" roughness={1} />
          </mesh>
        </group>
      ))}
      <instancedMesh
        ref={cobbles}
        args={[undefined, undefined, stones.length]}
        receiveShadow
      >
        <boxGeometry args={[1.08, 0.07, 0.82]} />
        <meshStandardMaterial roughness={0.96} />
      </instancedMesh>
    </group>
  );
}
