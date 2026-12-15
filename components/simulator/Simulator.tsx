"use client";

import { useCallback, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { KeyboardControls } from "@react-three/drei";
import * as THREE from "three";

import World from "./World";
import Character from "./Character";
import FollowCamera from "./FollowCamera";
import Atmosphere from "./Atmosphere";
import TransformationBlastEffect from "./TransformationBlastEffect";
import type {
  CameraMode,
  CharacterMetrics,
  FlightMetrics,
} from "./Character";
import SimulatorHUD from "../ui/SimulatorHUD";
import CharacterSelection from "../ui/CharacterSelection";
import TrainingManual from "../ui/TrainingManual";
import TransformationOverlay, {
  type TransformationTrigger,
} from "../ui/TransformationOverlay";
import {
  getCharacterProfile,
  type AbilityEffect,
  type CharacterId,
} from "../../systems/CharacterProfiles";
import {
  defaultCameraSettings,
  type CameraSettings,
} from "../../systems/CameraSettings";
import {
  transformationBlastRadius,
  type TransformationBlast,
} from "../../systems/WorldDamage";

const keyboardMap = [
  { name: "forward", keys: ["ArrowUp"] },
  { name: "backward", keys: ["ArrowDown"] },
  { name: "left", keys: ["ArrowLeft"] },
  { name: "right", keys: ["ArrowRight"] },
  { name: "jump", keys: ["Space"] },
  { name: "grappleLeft", keys: ["KeyQ"] },
  { name: "grappleRight", keys: ["KeyE"] },
  { name: "boost", keys: ["ShiftLeft", "ShiftRight"] },
  { name: "aimUp", keys: ["KeyR"] },
  { name: "aimDown", keys: ["KeyF"] },
  { name: "ability", keys: ["KeyT"] },
  { name: "cameraUp", keys: ["KeyW"] },
  { name: "cameraDown", keys: ["KeyS"] },
  { name: "cameraLeft", keys: ["KeyA"] },
  { name: "cameraRight", keys: ["KeyD"] },
  { name: "viewToggle", keys: ["KeyV"] },
];

function Scene({
  onMetrics,
  onCameraModeChange,
  profile,
  paused,
  cameraSettings,
  onAbilityEffect,
  onTransformationBlast,
  onModelError,
  shakeId,
  blast,
}: {
  onMetrics: (metrics: FlightMetrics) => void;
  onCameraModeChange: (mode: CameraMode) => void;
  profile: ReturnType<typeof getCharacterProfile>;
  paused: boolean;
  cameraSettings: CameraSettings;
  onAbilityEffect: (effect: AbilityEffect) => void;
  onTransformationBlast: (position: THREE.Vector3) => void;
  onModelError: (message: string) => void;
  shakeId: number;
  blast: TransformationBlast | null;
}) {
  const characterRef = useRef<THREE.Group>(null);

  return (
    <>
      <World blast={blast} />
      <Atmosphere />
      <Character
        characterRef={characterRef}
        onMetrics={onMetrics}
        profile={profile}
        paused={paused}
        onAbilityEffect={onAbilityEffect}
        onTransformationBlast={onTransformationBlast}
        onModelError={onModelError}
      />
      <FollowCamera
        target={characterRef}
        onModeChange={onCameraModeChange}
        settings={cameraSettings}
        paused={paused}
        shakeId={shakeId}
      />
      <TransformationBlastEffect blast={blast} />
    </>
  );
}

export default function Simulator() {
  const [selectedCharacter, setSelectedCharacter] =
    useState<CharacterId>("tarin");
  const [modelError, setModelError] = useState<string | null>(null);
  const [started, setStarted] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [cameraSettings, setCameraSettings] =
    useState<CameraSettings>(defaultCameraSettings);
  const [effectTrigger, setEffectTrigger] =
    useState<TransformationTrigger | null>(null);
  const [blast, setBlast] = useState<TransformationBlast | null>(null);
  const effectId = useRef(0);
  const blastId = useRef(0);
  const [metrics, setMetrics] = useState<CharacterMetrics>({
    speed: 0,
    altitude: 0,
    tetherCount: 0,
    leftTethered: false,
    rightTethered: false,
    boosting: false,
    characterName: "Tarin Vale",
    abilityActive: false,
    transformed: false,
    fps: 0,
    cameraMode: "third-person",
  });
  const profile = getCharacterProfile(selectedCharacter);
  const paused = !started || manualOpen;
  const modelStatus = profile.modelPath
    ? modelError
      ? "MODEL LOAD FAILED"
      : null
    : "MODEL ASSET NOT INSTALLED";
  const selectCharacter = useCallback((id: CharacterId) => {
    setSelectedCharacter(id);
    setModelError(null);
  }, []);
  const updateMetrics = useCallback((next: FlightMetrics) => {
    setMetrics((current) => ({ ...current, ...next }));
  }, []);
  const updateCameraMode = useCallback((cameraMode: CameraMode) => {
    setMetrics((current) => ({ ...current, cameraMode }));
  }, []);
  const triggerAbilityEffect = useCallback((effect: AbilityEffect) => {
    effectId.current += 1;
    setEffectTrigger({ id: effectId.current, effect });
  }, []);
  const triggerTransformationBlast = useCallback(
    (position: THREE.Vector3) => {
      blastId.current += 1;
      setBlast({
        id: blastId.current,
        position: position.clone(),
        radius: transformationBlastRadius,
      });
    },
    [],
  );
  const reportModelError = useCallback((message: string) => {
    setModelError(message);
  }, []);

  return (
    <KeyboardControls map={keyboardMap}>
      <div className="simulator-view">
        <Canvas
          shadows
          camera={{ position: [0, 5, 10], fov: 55, near: 0.1, far: 650 }}
          dpr={[1, 1.75]}
          gl={{ antialias: true }}
        >
          <color attach="background" args={["#84b8e3"]} />
          <fog attach="fog" args={["#a5c9e5", 105, 360]} />
          <Scene
            onMetrics={updateMetrics}
            onCameraModeChange={updateCameraMode}
            profile={profile}
            paused={paused}
            cameraSettings={cameraSettings}
            onAbilityEffect={triggerAbilityEffect}
            onTransformationBlast={triggerTransformationBlast}
            onModelError={reportModelError}
            shakeId={effectTrigger?.id ?? 0}
            blast={blast}
          />
        </Canvas>
      </div>
      <SimulatorHUD metrics={metrics} modelStatus={modelStatus} />
      <CharacterSelection
        visible={!started}
        selected={selectedCharacter}
        modelError={modelError}
        onSelect={selectCharacter}
        onStart={() => setStarted(true)}
      />
      {started && (
        <TrainingManual
          open={manualOpen}
          settings={cameraSettings}
          onOpenChange={setManualOpen}
          onSettingsChange={setCameraSettings}
        />
      )}
      <TransformationOverlay trigger={effectTrigger} />
    </KeyboardControls>
  );
}
