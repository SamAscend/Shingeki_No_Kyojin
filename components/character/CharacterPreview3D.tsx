"use client";

import { Suspense, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";

import CharacterRenderer, {
  CharacterModelBoundary,
} from "./CharacterRenderer";
import OriginalCharacterModel from "./OriginalCharacterModel";
import type { CharacterProfile } from "../../systems/CharacterProfiles";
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
  const [failedModelPath, setFailedModelPath] = useState<string | null>(null);
  const modelFailed =
    profile.modelPath !== null && failedModelPath === profile.modelPath;
  const text = getMessages(language).selection;

  return (
    <div
      className="character-preview-viewport"
      aria-label={`${profile.name} ${text.previewLabel}`}
    >
      <Canvas
        frameloop={visible ? "always" : "never"}
        shadows
        camera={{ position: [0, 1.2, 4.6], fov: 36, near: 0.1, far: 30 }}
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
        {profile.modelPath ? (
          <CharacterModelBoundary
            resetKey={profile.modelPath}
            fallback={null}
            onError={() => setFailedModelPath(profile.modelPath)}
          >
            <Suspense fallback={null}>
              <CharacterRenderer
                modelPath={profile.modelPath}
                modelScale={profile.modelScale}
                modelRotationY={profile.modelRotationY}
                moving={false}
              />
            </Suspense>
          </CharacterModelBoundary>
        ) : (
          <OriginalCharacterModel profile={profile} moving={false} />
        )}
        <OrbitControls
          enabled={visible}
          target={[0, 1.05, 0]}
          enablePan={false}
          enableDamping
          minDistance={2.7}
          maxDistance={7}
          minPolarAngle={Math.PI * 0.22}
          maxPolarAngle={Math.PI * 0.8}
        />
      </Canvas>
      {modelFailed && (
        <div className="preview-model-error" role="status">
          {text.modelFailed} <code>{profile.modelPath}</code>. {text.checkModelPath}
        </div>
      )}
    </div>
  );
}
