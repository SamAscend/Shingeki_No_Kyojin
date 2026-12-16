"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

import type { CharacterProfile } from "../../systems/CharacterProfiles";

function createCapeShape(width: number, length: number) {
  const shape = new THREE.Shape();
  shape.moveTo(-width * 0.34, length);
  shape.lineTo(width * 0.34, length);
  shape.lineTo(width * 0.5, 0);
  shape.lineTo(-width * 0.5, 0);
  shape.closePath();
  return shape;
}

export default function OriginalCharacterModel({
  profile,
  moving,
  sprinting = false,
}: {
  profile: CharacterProfile;
  moving: boolean;
  sprinting?: boolean;
}) {
  const leftArm = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Group>(null);
  const leftLeg = useRef<THREE.Group>(null);
  const rightLeg = useRef<THREE.Group>(null);
  const torso = useRef<THREE.Mesh>(null);
  const cape = useRef<THREE.Mesh>(null);
  const elapsed = useRef(0);
  const heavy = profile.visual.build === "heavy";
  const agile = profile.visual.build === "agile";
  const width = heavy ? 1.2 : agile ? 0.9 : 1;
  const height = heavy ? 0.96 : agile ? 1.02 : 1;
  const capeShape = useMemo(
    () => createCapeShape(agile ? 0.52 : heavy ? 0.92 : 0.76, heavy ? 0.94 : 1.12),
    [agile, heavy],
  );

  useFrame((_, delta) => {
    elapsed.current += Math.min(delta, 0.05);
    const stride = moving
      ? Math.sin(elapsed.current * (sprinting ? 14 : 9)) *
        (sprinting ? 0.58 : 0.48)
      : 0;
    const idle = Math.sin(elapsed.current * 2.2) * 0.025;

    if (leftArm.current) leftArm.current.rotation.x = stride - idle;
    if (rightArm.current) rightArm.current.rotation.x = -stride - idle;
    if (leftLeg.current) leftLeg.current.rotation.x = -stride;
    if (rightLeg.current) rightLeg.current.rotation.x = stride;
    if (torso.current) torso.current.scale.y = 1 + idle;
    if (cape.current) {
      cape.current.rotation.x = -0.08 + Math.sin(elapsed.current * 2.8) * 0.035;
    }
  });

  return (
    <group scale={[width, height, 1]}>
      <mesh
        ref={cape}
        position={[0, 0.5, -0.22]}
        castShadow
        receiveShadow
      >
        <shapeGeometry args={[capeShape]} />
        <meshStandardMaterial
          color={profile.visual.cape}
          roughness={0.92}
          side={THREE.DoubleSide}
        />
      </mesh>

      <mesh position={[0, 1.15, -0.28]} castShadow>
        <boxGeometry args={[0.38, 0.48, 0.22]} />
        <meshStandardMaterial color={profile.visual.trim} roughness={0.85} />
      </mesh>

      <mesh ref={torso} position={[0, 1.43, 0]} castShadow receiveShadow>
        <cylinderGeometry
          args={[
            heavy ? 0.34 : 0.27,
            heavy ? 0.43 : 0.35,
            0.73,
            10,
          ]}
        />
        <meshStandardMaterial color={profile.visual.jacket} roughness={0.86} />
      </mesh>

      <mesh position={[0, 1.02, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.32, 0.24, 10]} />
        <meshStandardMaterial color={profile.visual.pants} roughness={0.92} />
      </mesh>

      <mesh position={[0, 1.04, 0.02]} castShadow>
        <boxGeometry args={[0.68, 0.12, 0.38]} />
        <meshStandardMaterial
          color={profile.visual.trim}
          metalness={0.25}
          roughness={0.66}
        />
      </mesh>
      <mesh position={[0, 1.04, 0.22]}>
        <boxGeometry args={[0.12, 0.12, 0.025]} />
        <meshStandardMaterial color={profile.visual.metal} metalness={0.7} />
      </mesh>

      <mesh
        position={[-0.13, 1.44, 0.19]}
        rotation={[0, 0, -0.24]}
        castShadow
      >
        <boxGeometry args={[0.065, 0.76, 0.045]} />
        <meshStandardMaterial color={profile.visual.trim} roughness={0.72} />
      </mesh>
      <mesh
        position={[0.13, 1.44, 0.19]}
        rotation={[0, 0, 0.24]}
        castShadow
      >
        <boxGeometry args={[0.065, 0.76, 0.045]} />
        <meshStandardMaterial color={profile.visual.trim} roughness={0.72} />
      </mesh>

      <mesh position={[0, 1.84, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.16, 0.13, 10]} />
        <meshStandardMaterial color={profile.visual.trim} roughness={0.78} />
      </mesh>

      <group position={[0, 2.02, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.18, 18, 14]} />
          <meshStandardMaterial color={profile.visual.skin} roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.105, -0.015]} scale={[1.06, 0.72, 1]}>
          <sphereGeometry args={[0.18, 14, 10]} />
          <meshStandardMaterial color={profile.visual.hair} roughness={0.9} />
        </mesh>
        <mesh position={[-0.067, 0.034, 0.154]}>
          <sphereGeometry args={[0.018, 8, 8]} />
          <meshStandardMaterial color="#28333a" roughness={0.8} />
        </mesh>
        <mesh position={[0.067, 0.034, 0.154]}>
          <sphereGeometry args={[0.018, 8, 8]} />
          <meshStandardMaterial color="#28333a" roughness={0.8} />
        </mesh>
        <mesh position={[0, -0.035, 0.164]}>
          <boxGeometry args={[0.045, 0.009, 0.008]} />
          <meshStandardMaterial color="#805a4a" roughness={1} />
        </mesh>
        {profile.visual.hairStyle === "swept" && (
          <>
            <mesh position={[-0.1, 0.11, 0.085]} rotation={[0.1, 0, 0.34]}>
              <coneGeometry args={[0.085, 0.2, 5]} />
              <meshStandardMaterial color={profile.visual.hair} roughness={0.9} />
            </mesh>
            <mesh position={[0.015, 0.12, 0.1]} rotation={[0.08, 0, -0.15]}>
              <coneGeometry args={[0.075, 0.16, 5]} />
              <meshStandardMaterial color={profile.visual.hair} roughness={0.9} />
            </mesh>
          </>
        )}
        {profile.visual.hairStyle === "tied-back" && (
          <mesh position={[0, 0.015, -0.16]}>
            <sphereGeometry args={[0.09, 10, 8]} />
            <meshStandardMaterial color={profile.visual.hair} roughness={0.9} />
          </mesh>
        )}
      </group>

      <group
        ref={leftArm}
        position={[0.36 * width, 1.72, 0]}
      >
        <mesh position={[0, -0.2, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.095, 0.38, 8]} />
          <meshStandardMaterial color={profile.visual.jacket} roughness={0.88} />
        </mesh>
        <mesh position={[0, -0.52, 0]} castShadow>
          <cylinderGeometry args={[0.075, 0.09, 0.3, 8]} />
          <meshStandardMaterial color={profile.visual.trim} roughness={0.82} />
        </mesh>
        <mesh position={[0, -0.7, 0.015]} castShadow>
          <sphereGeometry args={[0.075, 10, 8]} />
          <meshStandardMaterial color={profile.visual.skin} roughness={0.76} />
        </mesh>
        {heavy && (
          <mesh position={[0, -0.02, 0]}>
            <sphereGeometry args={[0.16, 10, 8]} />
            <meshStandardMaterial color={profile.visual.trim} roughness={0.78} />
          </mesh>
        )}
      </group>

      <group
        ref={rightArm}
        position={[-0.36 * width, 1.72, 0]}
      >
        <mesh position={[0, -0.2, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.095, 0.38, 8]} />
          <meshStandardMaterial color={profile.visual.jacket} roughness={0.88} />
        </mesh>
        <mesh position={[0, -0.52, 0]} castShadow>
          <cylinderGeometry args={[0.075, 0.09, 0.3, 8]} />
          <meshStandardMaterial color={profile.visual.trim} roughness={0.82} />
        </mesh>
        <mesh position={[0, -0.7, 0.015]} castShadow>
          <sphereGeometry args={[0.075, 10, 8]} />
          <meshStandardMaterial color={profile.visual.skin} roughness={0.76} />
        </mesh>
        {heavy && (
          <mesh position={[0, -0.02, 0]}>
            <sphereGeometry args={[0.16, 10, 8]} />
            <meshStandardMaterial color={profile.visual.trim} roughness={0.78} />
          </mesh>
        )}
      </group>

      <group ref={leftLeg} position={[0.16 * width, 0.95, 0]}>
        <mesh position={[0, -0.19, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.12, 0.4, 8]} />
          <meshStandardMaterial color={profile.visual.pants} roughness={0.92} />
        </mesh>
        <mesh position={[0, -0.56, 0]} castShadow>
          <cylinderGeometry args={[0.105, 0.12, 0.38, 8]} />
          <meshStandardMaterial color={profile.visual.pants} roughness={0.92} />
        </mesh>
        <mesh position={[0, -0.83, 0.045]} castShadow>
          <boxGeometry args={[0.2, 0.2, 0.34]} />
          <meshStandardMaterial color="#332f31" roughness={0.82} />
        </mesh>
        <mesh position={[0, -0.4, 0.105]}>
          <boxGeometry args={[0.19, 0.075, 0.035]} />
          <meshStandardMaterial color={profile.visual.trim} roughness={0.78} />
        </mesh>
      </group>

      <group ref={rightLeg} position={[-0.16 * width, 0.95, 0]}>
        <mesh position={[0, -0.19, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.12, 0.4, 8]} />
          <meshStandardMaterial color={profile.visual.pants} roughness={0.92} />
        </mesh>
        <mesh position={[0, -0.56, 0]} castShadow>
          <cylinderGeometry args={[0.105, 0.12, 0.38, 8]} />
          <meshStandardMaterial color={profile.visual.pants} roughness={0.92} />
        </mesh>
        <mesh position={[0, -0.83, 0.045]} castShadow>
          <boxGeometry args={[0.2, 0.2, 0.34]} />
          <meshStandardMaterial color="#332f31" roughness={0.82} />
        </mesh>
        <mesh position={[0, -0.4, 0.105]}>
          <boxGeometry args={[0.19, 0.075, 0.035]} />
          <meshStandardMaterial color={profile.visual.trim} roughness={0.78} />
        </mesh>
      </group>

      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.36, 1.02, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.2, 0.25, 0.22]} />
            <meshStandardMaterial
              color={profile.visual.metal}
              metalness={0.62}
              roughness={0.42}
            />
          </mesh>
          <mesh position={[0, 0, 0.12]}>
            <boxGeometry args={[0.12, 0.12, 0.04]} />
            <meshStandardMaterial color={profile.visual.trim} roughness={0.72} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
