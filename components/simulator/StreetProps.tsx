"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

const lampPositions: [number, number, number][] = [];
for (let coordinate = -90; coordinate <= 90; coordinate += 30) {
  lampPositions.push([-4.4, 0, coordinate], [4.4, 0, coordinate]);
  if (coordinate !== 0) {
    lampPositions.push([coordinate, 0, -4.4], [coordinate, 0, 4.4]);
  }
}

export default function StreetProps() {
  const poles = useRef<THREE.InstancedMesh>(null);
  const lanterns = useRef<THREE.InstancedMesh>(null);
  const matrices = useMemo(() => {
    const poleMatrices: THREE.Matrix4[] = [];
    const lanternMatrices: THREE.Matrix4[] = [];
    const object = new THREE.Object3D();

    for (const [x, y, z] of lampPositions) {
      object.position.set(x, y + 1.9, z);
      object.updateMatrix();
      poleMatrices.push(object.matrix.clone());
      object.position.set(x, y + 3.95, z);
      object.updateMatrix();
      lanternMatrices.push(object.matrix.clone());
    }

    return { poleMatrices, lanternMatrices };
  }, []);

  useLayoutEffect(() => {
    if (!poles.current || !lanterns.current) return;
    matrices.poleMatrices.forEach((matrix, index) =>
      poles.current?.setMatrixAt(index, matrix),
    );
    matrices.lanternMatrices.forEach((matrix, index) =>
      lanterns.current?.setMatrixAt(index, matrix),
    );
    poles.current.instanceMatrix.needsUpdate = true;
    lanterns.current.instanceMatrix.needsUpdate = true;
  }, [matrices]);

  return (
    <group>
      <instancedMesh
        ref={poles}
        args={[undefined, undefined, lampPositions.length]}
        castShadow
      >
        <cylinderGeometry args={[0.08, 0.13, 3.8, 7]} />
        <meshStandardMaterial color="#493a2d" roughness={0.95} />
      </instancedMesh>
      <instancedMesh
        ref={lanterns}
        args={[undefined, undefined, lampPositions.length]}
      >
        <boxGeometry args={[0.42, 0.5, 0.42]} />
        <meshStandardMaterial
          color="#e2bb70"
          emissive="#d89039"
          emissiveIntensity={0.65}
          roughness={0.65}
        />
      </instancedMesh>
    </group>
  );
}
