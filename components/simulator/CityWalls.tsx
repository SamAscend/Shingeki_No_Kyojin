"use client";

import {
  useLayoutEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
} from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  getWallGateState,
  setWallGateStatus,
  subscribeToWallGate,
  wallGateProfiles,
  type WallGateProfile,
} from "../../systems/WallGateSystem";

function GateAssembly({ wall }: { wall: WallGateProfile }) {
  const gateState = useSyncExternalStore(
    (listener) => subscribeToWallGate(wall.id, listener),
    () => getWallGateState(wall.id),
    () => getWallGateState(wall.id),
  );
  const door = useRef<THREE.Group>(null);
  const lever = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const current = getWallGateState(wall.id);
    let openFraction = current.openFraction;
    if (current.status === "OPENING") {
      openFraction = Math.min(1, openFraction + delta / 3.8);
    } else if (current.status === "CLOSING") {
      openFraction = Math.max(0, openFraction - delta / 3.8);
    }

    current.openFraction = openFraction;
    if (current.status === "OPENING" && openFraction === 1) {
      setWallGateStatus(wall.id, "OPEN");
    } else if (current.status === "CLOSING" && openFraction === 0) {
      setWallGateStatus(wall.id, "CLOSED");
    }
    if (door.current) {
      door.current.position.y =
        wall.doorHeight / 2 + openFraction * (wall.height + 2);
    }
    if (lever.current) {
      const leverTarget =
        gateState.status === "LEVER_ACTIVATING"
          ? Math.sin(state.clock.elapsedTime * 16) * 0.42
          : 0;
      lever.current.rotation.z = THREE.MathUtils.damp(
        lever.current.rotation.z,
        leverTarget,
        12,
        delta,
      );
    }
  });

  return (
    <group position={[0, 0, wall.radius]}>
      {[-1, 1].map((side) => (
        <mesh
          key={`gate-post-${side}`}
          position={[side * (wall.gateWidth / 2), wall.height / 2, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[1.8, wall.height, 2.8]} />
          <meshStandardMaterial color="#554b3c" roughness={0.96} />
        </mesh>
      ))}
      <mesh position={[0, wall.height - 1, 0]} castShadow receiveShadow>
        <boxGeometry args={[wall.gateWidth + 3, 2, 3.4]} />
        <meshStandardMaterial color="#554b3c" roughness={0.96} />
      </mesh>
      <group ref={door} position={[0, wall.doorHeight / 2, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[wall.gateWidth - 2, wall.doorHeight, 1.15]} />
          <meshStandardMaterial color="#49372b" roughness={0.92} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh
            key={`gate-brace-${side}`}
            position={[side * (wall.gateWidth / 4), 0, 0.59]}
            rotation={[0, 0, side * 0.55]}
            castShadow
          >
            <boxGeometry args={[0.42, wall.doorHeight * 1.22, 0.16]} />
            <meshStandardMaterial color="#71543a" roughness={0.9} />
          </mesh>
        ))}
        {[-1, 1].map((side) => (
          <mesh
            key={`gate-band-${side}`}
            position={[side * (wall.gateWidth / 3), 0, 0.62]}
            castShadow
          >
            <boxGeometry args={[0.28, wall.doorHeight, 0.18]} />
            <meshStandardMaterial
              color="#302a25"
              roughness={0.82}
              metalness={0.16}
            />
          </mesh>
        ))}
      </group>

      <group position={[-18, 0, -4]}>
        <mesh position={[0, 0.65, 0]} castShadow>
          <boxGeometry args={[1.5, 1.3, 1.1]} />
          <meshStandardMaterial color="#604a34" roughness={0.94} />
        </mesh>
        <group ref={lever} position={[0, 1.35, 0]}>
          <mesh position={[0, 0.6, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.1, 1.2, 8]} />
            <meshStandardMaterial color="#493a2d" roughness={0.88} />
          </mesh>
          <mesh position={[0, 1.23, 0]} castShadow>
            <sphereGeometry args={[0.22, 10, 8]} />
            <meshStandardMaterial
              color="#b49b6a"
              metalness={0.25}
              roughness={0.65}
            />
          </mesh>
        </group>
        <mesh position={[0, 2.9, 0]}>
          <boxGeometry args={[1.8, 0.75, 0.12]} />
          <meshStandardMaterial color="#d2bd8c" roughness={0.86} />
        </mesh>
      </group>
    </group>
  );
}

function WallRing({ wall }: { wall: WallGateProfile }) {
  const battlements = useRef<THREE.InstancedMesh>(null);
  const gateHalfAngle = Math.asin(
    Math.min(0.45, wall.gateWidth / 2 / wall.radius),
  );
  const matrices = useMemo(() => {
    const entries: THREE.Matrix4[] = [];
    const object = new THREE.Object3D();
    const count = 72;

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
  }, [gateHalfAngle, wall]);

  useLayoutEffect(() => {
    if (!battlements.current) return;
    matrices.forEach((matrix, index) => battlements.current?.setMatrixAt(index, matrix));
    battlements.current.instanceMatrix.needsUpdate = true;
  }, [matrices]);

  const towers = Array.from({ length: 16 }, (_, index) => {
    const angle = (index / 16) * Math.PI * 2;
    return { angle, key: `${wall.name}-${index}` };
  }).filter(
    ({ angle }) =>
      angle > gateHalfAngle * 1.4 &&
      angle < Math.PI * 2 - gateHalfAngle * 1.4,
  );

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
            gateHalfAngle,
            Math.PI * 2 - gateHalfAngle * 2,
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
      </group>
      <GateAssembly wall={wall} />
    </group>
  );
}

export default function CityWalls() {
  return (
    <group>
      {wallGateProfiles.map((wall) => (
        <WallRing key={wall.name} wall={wall} />
      ))}
    </group>
  );
}
