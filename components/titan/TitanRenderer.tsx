"use client";

import { useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

import type { TitanProfile } from "../../systems/TitanRoster";

function TitanLimb({
  position,
  length,
  radius,
  color,
  segments = 10,
}: {
  position: [number, number, number];
  length: number;
  radius: number;
  color: string;
  segments?: number;
}) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <cylinderGeometry args={[radius * 0.88, radius, length, segments]} />
      <meshStandardMaterial color={color} roughness={0.88} />
    </mesh>
  );
}

function LowDetailTitan({ profile }: { profile: TitanProfile }) {
  if (profile.movementType === "quadruped") {
    return (
      <group>
        <mesh position={[0, 1.05, 0]} scale={[1.15, 0.72, 1.5]} castShadow>
          <sphereGeometry args={[0.72, 8, 6]} />
          <meshStandardMaterial color={profile.colors.skin} roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.45, 0.9]} castShadow>
          <sphereGeometry args={[0.35, 8, 6]} />
          <meshStandardMaterial color={profile.colors.accent} roughness={0.9} />
        </mesh>
        {[-1, 1].flatMap((side) =>
          [-1, 1].map((frontBack) => (
            <mesh
              key={`${side}-${frontBack}`}
              position={[side * 0.52, 0.43, frontBack * 0.7]}
              castShadow
            >
              <capsuleGeometry args={[0.16, 0.62, 3, 5]} />
              <meshStandardMaterial
                color={profile.colors.shadow}
                roughness={0.92}
              />
            </mesh>
          )),
        )}
      </group>
    );
  }

  return (
    <group>
      <mesh position={[0, 1.15, 0]} castShadow>
        <capsuleGeometry args={[0.37, 1.1, 4, 6]} />
        <meshStandardMaterial color={profile.colors.skin} roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.92, 0]} castShadow>
        <sphereGeometry args={[0.25, 8, 6]} />
        <meshStandardMaterial color={profile.colors.accent} roughness={0.9} />
      </mesh>
      {[-1, 1].flatMap((side) => (
        <mesh
          key={side}
          position={[side * 0.47, 1.24, 0]}
          rotation={[0, 0, side * 0.12]}
          castShadow
        >
          <capsuleGeometry args={[0.13, 0.78, 3, 5]} />
          <meshStandardMaterial color={profile.colors.shadow} roughness={0.92} />
        </mesh>
      ))}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.2, 0.45, 0]} castShadow>
          <capsuleGeometry args={[0.16, 0.62, 3, 5]} />
          <meshStandardMaterial color={profile.colors.shadow} roughness={0.92} />
        </mesh>
      ))}
    </group>
  );
}

function QuadrupedTitan({
  profile,
  moving,
  abilityTrigger,
}: {
  profile: TitanProfile;
  moving: boolean;
  abilityTrigger: number;
}) {
  const legs = useRef<THREE.Group>(null);
  const elapsed = useRef(0);
  const lastTrigger = useRef(abilityTrigger);
  const chargePose = useRef(0);

  useFrame((_, delta) => {
    elapsed.current += Math.min(delta, 0.05);
    if (lastTrigger.current !== abilityTrigger) {
      lastTrigger.current = abilityTrigger;
      chargePose.current = 0.55;
    }
    chargePose.current = Math.max(0, chargePose.current - delta);
    if (!legs.current) return;
    const gait = moving
      ? Math.sin(elapsed.current * (chargePose.current > 0 ? 8 : 4.2)) *
        (chargePose.current > 0 ? 0.48 : 0.34)
      : 0;
    legs.current.children.forEach((leg, index) => {
      leg.rotation.x = index % 2 === 0 ? gait : -gait;
    });
  });

  return (
    <group rotation={[0.08, 0, 0]}>
      <mesh position={[0, 1.05, 0]} scale={[1.18, 0.76, 1.55]} castShadow receiveShadow>
        <sphereGeometry args={[0.72, 16, 12]} />
        <meshStandardMaterial color={profile.colors.skin} roughness={0.88} />
      </mesh>
      <mesh position={[0, 1.2, 1.02]} castShadow>
        <sphereGeometry args={[0.46, 14, 12]} />
        <meshStandardMaterial color={profile.colors.accent} roughness={0.86} />
      </mesh>
      <mesh position={[0, 1.57, 1.36]} castShadow>
        <sphereGeometry args={[0.28, 12, 10]} />
        <meshStandardMaterial color={profile.colors.skin} roughness={0.84} />
      </mesh>
      <mesh position={[0, 1.84, 1.3]}>
        <coneGeometry args={[0.21, 0.42, 8]} />
        <meshStandardMaterial color={profile.colors.hair} roughness={0.92} />
      </mesh>
      <group ref={legs} position={[0, 0.92, 0]}>
        {[
          [-0.62, 0.9],
          [0.62, 0.9],
          [-0.62, -0.78],
          [0.62, -0.78],
        ].map(([x, z], index) => (
          <group key={index} position={[x, 0, z]}>
            <mesh position={[0, -0.34, 0]} castShadow>
              <capsuleGeometry args={[0.18, 0.58, 4, 8]} />
              <meshStandardMaterial
                color={index < 2 ? profile.colors.skin : profile.colors.shadow}
                roughness={0.9}
              />
            </mesh>
            <mesh position={[0, -0.68, 0.11]} castShadow>
              <boxGeometry args={[0.31, 0.17, 0.38]} />
              <meshStandardMaterial color={profile.colors.accent} roughness={0.86} />
            </mesh>
          </group>
        ))}
      </group>
      <mesh position={[0, 1.62, -0.55]} rotation={[0.4, 0, 0]}>
        <coneGeometry args={[0.62, 1.1, 8]} />
        <meshStandardMaterial
          color={profile.colors.shadow}
          roughness={0.94}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

export default function TitanRenderer({
  profile,
  moving,
  abilityTrigger = 0,
}: {
  profile: TitanProfile;
  moving: boolean;
  abilityTrigger?: number;
}) {
  const leftArm = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Group>(null);
  const leftLeg = useRef<THREE.Group>(null);
  const rightLeg = useRef<THREE.Group>(null);
  const root = useRef<THREE.Group>(null);
  const elapsed = useRef(0);
  const lastAbilityTrigger = useRef(abilityTrigger);
  const abilityPoseRemaining = useRef(0);
  const [lowDetail, setLowDetail] = useState(false);
  const { camera } = useThree();
  const worldPosition = useRef(new THREE.Vector3());
  const heavy =
    profile.movementType === "heavy" ||
    profile.movementType === "plated" ||
    profile.movementType === "resilient";
  const agile =
    profile.movementType === "agile" || profile.movementType === "quick";
  const shoulderWidth = heavy ? 0.72 : agile ? 0.48 : 0.58;
  const limbRadius = heavy ? 0.19 : agile ? 0.12 : 0.15;

  useFrame((_, delta) => {
    if (root.current) {
      root.current.getWorldPosition(worldPosition.current);
      const shouldReduceDetail =
        camera.position.distanceTo(worldPosition.current) >
        profile.lodDistance * Math.sqrt(profile.modelScale);
      if (shouldReduceDetail !== lowDetail) setLowDetail(shouldReduceDetail);
    }
    elapsed.current += Math.min(delta, 0.05);
    if (lastAbilityTrigger.current !== abilityTrigger) {
      lastAbilityTrigger.current = abilityTrigger;
      abilityPoseRemaining.current = 0.62;
    }
    abilityPoseRemaining.current = Math.max(
      0,
      abilityPoseRemaining.current - delta,
    );
    const strideRate = agile ? 7 : heavy ? 3.4 : 5;
    const stride = moving ? Math.sin(elapsed.current * strideRate) * 0.32 : 0;
    const idle = Math.sin(elapsed.current * 1.8) * 0.025;
    if (leftArm.current) leftArm.current.rotation.x = stride - idle;
    if (rightArm.current) rightArm.current.rotation.x = -stride - idle;
    const abilityPose =
      abilityPoseRemaining.current > 0
        ? Math.sin(
            (1 - abilityPoseRemaining.current / 0.62) * Math.PI,
          ) * 0.72
        : 0;
    if (leftArm.current) leftArm.current.rotation.z = abilityPose;
    if (rightArm.current) rightArm.current.rotation.z = -abilityPose;
    if (leftLeg.current) leftLeg.current.rotation.x = -stride;
    if (rightLeg.current) rightLeg.current.rotation.x = stride;
  });

  if (profile.movementType === "quadruped") {
    return (
      <group ref={root}>
        {lowDetail ? (
          <LowDetailTitan profile={profile} />
        ) : (
          <QuadrupedTitan
            profile={profile}
            moving={moving}
            abilityTrigger={abilityTrigger}
          />
        )}
      </group>
    );
  }

  if (lowDetail) {
    return (
      <group ref={root}>
        <LowDetailTitan profile={profile} />
      </group>
    );
  }

  return (
    <group ref={root}>
      <mesh position={[0, 1.27, 0]} castShadow receiveShadow>
        <cylinderGeometry
          args={[
            heavy ? 0.52 : agile ? 0.32 : 0.4,
            heavy ? 0.62 : agile ? 0.41 : 0.5,
            0.92,
            12,
          ]}
        />
        <meshStandardMaterial color={profile.colors.skin} roughness={0.84} />
      </mesh>
      <mesh position={[0, 1.65, 0]} castShadow>
        <sphereGeometry args={[heavy ? 0.42 : 0.3, 12, 10]} />
        <meshStandardMaterial
          color={profile.colors.accent}
          roughness={0.92}
        />
      </mesh>
      <mesh position={[0, 0.79, 0]} castShadow receiveShadow>
        <cylinderGeometry
          args={[heavy ? 0.5 : 0.32, heavy ? 0.46 : 0.31, 0.42, 10]}
        />
        <meshStandardMaterial color={profile.colors.shadow} roughness={0.95} />
      </mesh>
      {profile.movementType === "plated" && (
        <>
          <mesh position={[0.53, 1.62, -0.02]} rotation={[0, 0, -0.28]} castShadow>
            <boxGeometry args={[0.42, 0.72, 0.34]} />
            <meshStandardMaterial color={profile.colors.accent} roughness={0.7} metalness={0.18} />
          </mesh>
          <mesh position={[-0.53, 1.62, -0.02]} rotation={[0, 0, 0.28]} castShadow>
            <boxGeometry args={[0.42, 0.72, 0.34]} />
            <meshStandardMaterial color={profile.colors.accent} roughness={0.7} metalness={0.18} />
          </mesh>
        </>
      )}

      <group position={[0, 1.92, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[agile ? 0.2 : 0.24, 14, 12]} />
          <meshStandardMaterial color={profile.colors.skin} roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.105, -0.025]} scale={[1.14, 0.88, 1.08]}>
          <sphereGeometry args={[0.22, 12, 10]} />
          <meshStandardMaterial color={profile.colors.hair} roughness={0.95} />
        </mesh>
        <mesh position={[0, -0.045, 0.19]}>
          <boxGeometry args={[0.09, 0.025, 0.035]} />
          <meshStandardMaterial
            color={profile.colors.shadow}
            roughness={0.8}
          />
        </mesh>
      </group>

      <group ref={leftArm} position={[shoulderWidth, 1.67, 0]}>
        <TitanLimb
          position={[0, -0.25, 0]}
          length={0.53}
          radius={limbRadius * 1.3}
          color={profile.colors.skin}
        />
        <mesh position={[0, -0.53, 0]} castShadow>
          <sphereGeometry args={[limbRadius * 1.25, 10, 8]} />
          <meshStandardMaterial color={profile.colors.shadow} />
        </mesh>
        <TitanLimb
          position={[0, -0.78, 0]}
          length={0.48}
          radius={limbRadius}
          color={profile.colors.skin}
        />
        <mesh position={[0, -1.05, 0.04]} castShadow>
          <boxGeometry
            args={[limbRadius * 1.8, limbRadius * 1.8, limbRadius * 2.3]}
          />
          <meshStandardMaterial color={profile.colors.accent} roughness={0.9} />
        </mesh>
      </group>
      <group ref={rightArm} position={[-shoulderWidth, 1.67, 0]}>
        <TitanLimb
          position={[0, -0.25, 0]}
          length={0.53}
          radius={limbRadius * 1.3}
          color={profile.colors.skin}
        />
        <mesh position={[0, -0.53, 0]} castShadow>
          <sphereGeometry args={[limbRadius * 1.25, 10, 8]} />
          <meshStandardMaterial color={profile.colors.shadow} />
        </mesh>
        <TitanLimb
          position={[0, -0.78, 0]}
          length={0.48}
          radius={limbRadius}
          color={profile.colors.skin}
        />
        <mesh position={[0, -1.05, 0.04]} castShadow>
          <boxGeometry
            args={[limbRadius * 1.8, limbRadius * 1.8, limbRadius * 2.3]}
          />
          <meshStandardMaterial color={profile.colors.accent} roughness={0.9} />
        </mesh>
      </group>

      <group ref={leftLeg} position={[0.25, 1.15, 0]}>
        <TitanLimb
          position={[0, -0.28, 0]}
          length={0.58}
          radius={limbRadius * 1.55}
          color={profile.colors.skin}
          segments={12}
        />
        <mesh position={[0, -0.58, 0]} castShadow>
          <sphereGeometry args={[limbRadius * 1.25, 10, 8]} />
          <meshStandardMaterial color={profile.colors.shadow} />
        </mesh>
        <TitanLimb
          position={[0, -0.83, 0]}
          length={0.48}
          radius={limbRadius * 0.95}
          color={profile.colors.skin}
          segments={12}
        />
        <mesh position={[0, -1.08, 0.12]} castShadow>
          <boxGeometry args={[limbRadius * 2.3, 0.17, 0.36]} />
          <meshStandardMaterial color={profile.colors.shadow} roughness={0.95} />
        </mesh>
      </group>
      <group ref={rightLeg} position={[-0.25, 1.15, 0]}>
        <TitanLimb
          position={[0, -0.28, 0]}
          length={0.58}
          radius={limbRadius * 1.55}
          color={profile.colors.skin}
          segments={12}
        />
        <mesh position={[0, -0.58, 0]} castShadow>
          <sphereGeometry args={[limbRadius * 1.25, 10, 8]} />
          <meshStandardMaterial color={profile.colors.shadow} />
        </mesh>
        <TitanLimb
          position={[0, -0.83, 0]}
          length={0.48}
          radius={limbRadius * 0.95}
          color={profile.colors.skin}
          segments={12}
        />
        <mesh position={[0, -1.08, 0.12]} castShadow>
          <boxGeometry args={[limbRadius * 2.3, 0.17, 0.36]} />
          <meshStandardMaterial color={profile.colors.shadow} roughness={0.95} />
        </mesh>
      </group>
    </group>
  );
}
