"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";

import TitanRenderer from "../titan/TitanRenderer";
import type { CharacterProfile } from "../../systems/CharacterProfiles";
import { getTitanProfile } from "../../systems/TitanRoster";
import { getMessages, type Language } from "../../systems/Localization";

export default function CharacterPreview3D({
  profile,
  visible,
  language,
}: {
  profile: CharacterProfile;
  visible: boolean;
  language: Language;
}) {
  const titanProfile = getTitanProfile(profile.id);
  const text = getMessages(language).selection;

  return (
    <div
      className="character-preview-viewport"
      aria-label={`${profile.name} ${text.previewLabel}`}
    >
      <Canvas
        frameloop={visible ? "always" : "never"}
        shadows
        camera={{
          position: [
            0,
            titanProfile.displayHeight * 0.1,
            titanProfile.displayHeight * 0.32,
          ],
          fov: 36,
          near: 0.1,
          far: Math.max(80, titanProfile.displayHeight * 1.2),
        }}
        dpr={[1, 1.5]}
      >
        <color attach="background" args={["#172125"]} />
        <ambientLight intensity={1.15} />
        <directionalLight
          position={[3, 5, 4]}
          intensity={2.2}
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <hemisphereLight args={["#c8d8e6", "#443a34", 0.6]} />
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -0.035, 0]}
          receiveShadow
        >
          <circleGeometry args={[1.3, 48]} />
          <meshStandardMaterial color="#303a3c" roughness={0.96} />
        </mesh>
        <group scale={titanProfile.modelScale * 0.18}>
          <TitanRenderer profile={titanProfile} moving={false} />
        </group>
        <OrbitControls
          enabled={visible}
          target={[0, titanProfile.displayHeight * 0.09, 0]}
          enablePan={false}
          enableDamping
          minDistance={titanProfile.displayHeight * 0.18}
          maxDistance={titanProfile.displayHeight * 0.68}
          minPolarAngle={Math.PI * 0.22}
          maxPolarAngle={Math.PI * 0.8}
        />
      </Canvas>
    </div>
  );
}
