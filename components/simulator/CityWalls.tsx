"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

type WallSpec = {
  name: string;
  radius: number;
  height: number;
  color: string;
};

const walls: WallSpec[] = [
  { name: "Wall Sina", radius: 110, height: 22, color: "#928875" },
  { name: "Wall Rose", radius: 170, height: 29, color: "#837b69" },
  { name: "Wall Maria", radius: 232, height: 36, color: "#716d60" },
];

function WallRing({ wall }: { wall: WallSpec }) {
  const battlements = useRef<THREE.InstancedMesh>(null);
  const matrices = useMemo(() => {
    const entries: THREE.Matrix4[] = [];
    const object = new THREE.Object3D();
    const count = 72;
    const gateHalfAngle = 0.15;

    for (let index = 0; index < count; index++) {
      const angle = (index / count) * Math.PI * 2;
      if (angle < gateHalfAngle || angle > Math.PI * 2 - gateHalfAngle) continue;

      object.position.set(
        Math.sin(angle) * wall.radius,
        wall.height + 0.65,
        Math.cos(angle) * wall.radius,
      );
      object.rotation.set(0, angle, 0);
      object.updateMatrix();
      entries.push(object.matrix.clone());
    }

    return entries;
  }, [wall]);

  useLayoutEffect(() => {
    if (!battlements.current) return;
    matrices.forEach((matrix, index) => battlements.current?.setMatrixAt(index, matrix));
    battlements.current.instanceMatrix.needsUpdate = true;
  }, [matrices]);

  const towers = Array.from({ length: 16 }, (_, index) => {
    const angle = (index / 16) * Math.PI * 2;
    return { angle, key: `${wall.name}-${index}` };
  }).filter(({ angle }) => angle > 0.28 && angle < Math.PI * 2 - 0.28);

  return (
    <group>
      <mesh position={[0, wall.height / 2, 0]} receiveShadow castShadow>
        <cylinderGeometry
          args={[
            wall.radius,
            wall.radius,
            wall.height,
            192,
            1,
            true,
            0.15,
            Math.PI * 2 - 0.3,
          ]}
        />
        <meshStandardMaterial
          color={wall.color}
          roughness={0.97}
          side={THREE.DoubleSide}
        />
      </mesh>
      <instancedMesh
        ref={battlements}
        args={[undefined, undefined, matrices.length]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[3.2, 1.3, 2.2]} />
        <meshStandardMaterial color={wall.color} roughness={0.97} />
      </instancedMesh>
      {towers.map(({ angle, key }) => (
        <group
          key={key}
          position={[
            Math.sin(angle) * wall.radius,
            wall.height / 2,
            Math.cos(angle) * wall.radius,
          ]}
        >
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[2.5, 3.1, wall.height + 3, 10]} />
            <meshStandardMaterial color={wall.color} roughness={0.96} />
          </mesh>
          <mesh position={[0, wall.height / 2 + 3, 0]} castShadow>
            <coneGeometry args={[4, 3.5, 8]} />
            <meshStandardMaterial color="#574f45" roughness={0.9} />
          </mesh>
        </group>
      ))}
      <group position={[0, 0, wall.radius]}>
        {[-13, 13].map((x) => (
          <group key={x} position={[x, wall.height / 2, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[6, wall.height, 9]} />
              <meshStandardMaterial color={wall.color} roughness={0.96} />
            </mesh>
            <mesh position={[0, wall.height / 2 + 2.2, 0]} castShadow>
              <coneGeometry args={[4.7, 4.4, 4]} />
              <meshStandardMaterial color="#665444" roughness={0.92} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, wall.height - 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[25, 4, 9]} />
          <meshStandardMaterial color={wall.color} roughness={0.96} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh
            key={`gate-${side}`}
            position={[side * 8.5, 4.2, 4.7]}
            rotation={[0, side * 0.55, 0]}
            castShadow
          >
            <boxGeometry args={[4.5, 8, 0.45]} />
            <meshStandardMaterial color="#49372b" roughness={0.92} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export default function CityWalls() {
  return (
    <group>
      {walls.map((wall) => (
        <WallRing key={wall.name} wall={wall} />
      ))}
    </group>
  );
}
