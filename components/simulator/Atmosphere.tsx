"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const cloudStarts = [
  { x: -35, y: 29, z: -35, scale: 2.5 },
  { x: 20, y: 34, z: -55, scale: 3 },
  { x: -65, y: 25, z: 30, scale: 2 },
  { x: 55, y: 31, z: 45, scale: 2.5 },
  { x: 0, y: 38, z: 70, scale: 3 },
];

const puffs = [
  [-1.5, 0, 0],
  [-0.5, 0.4, 0],
  [0.5, 0.3, 0],
  [1.5, 0, 0],
] as const;

export default function Atmosphere() {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const clouds = useMemo(() => cloudStarts.map((cloud) => ({ ...cloud })), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((_, delta) => {
    if (!mesh.current) return;

    let instance = 0;
    for (const cloud of clouds) {
      cloud.x += Math.min(delta, 0.05) * 0.7;
      if (cloud.x > 115) cloud.x = -115;

      for (const [offsetX, offsetY, offsetZ] of puffs) {
        dummy.position.set(
          cloud.x + offsetX * cloud.scale,
          cloud.y + offsetY * cloud.scale,
          cloud.z + offsetZ * cloud.scale,
        );
        dummy.scale.setScalar(cloud.scale * 1.3);
        dummy.updateMatrix();
        mesh.current.setMatrixAt(instance++, dummy.matrix);
      }
    }

    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, cloudStarts.length * puffs.length]}
      frustumCulled={false}
    >
      <sphereGeometry args={[1, 16, 12]} />
      <meshStandardMaterial color="#f7fbff" roughness={1} />
    </instancedMesh>
  );
}
