"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { KeyboardControls } from "@react-three/drei";
import * as THREE from "three";

import World from "./World";
import Character from "./Character";
import FollowCamera from "./FollowCamera";
import Atmosphere from "./Atmosphere";
import TransformationBlastEffect from "./TransformationBlastEffect";
import TornadoEffect from "./TornadoEffect";
import type {
  CameraMode,
  CharacterMetrics,
  FlightMetrics,
} from "./Character";
import SimulatorHUD from "../ui/SimulatorHUD";
import CharacterSelection from "../ui/CharacterSelection";
import TrainingManual from "../ui/TrainingManual";
import MainMenu, { type MainMenuView } from "../ui/MainMenu";
import InGameMenu from "../ui/InGameMenu";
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
  tornadoDuration,
  tornadoRadius,
  clearDestroyedBuildings,
  type WorldEffect,
} from "../../systems/WorldDamage";
import {
  getMessages,
  type Language,
} from "../../systems/Localization";

type Screen = MainMenuView | "select" | "game";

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
  onTornado,
  onModelError,
  shakeId,
  worldEffect,
}: {
  onMetrics: (metrics: FlightMetrics) => void;
  onCameraModeChange: (mode: CameraMode) => void;
  profile: ReturnType<typeof getCharacterProfile>;
  paused: boolean;
  cameraSettings: CameraSettings;
  onAbilityEffect: (effect: AbilityEffect) => void;
  onTransformationBlast: (position: THREE.Vector3) => void;
  onTornado: (position: THREE.Vector3) => void;
  onModelError: (message: string) => void;
  shakeId: number;
  worldEffect: WorldEffect | null;
}) {
  const characterRef = useRef<THREE.Group>(null);

  return (
    <>
      <World worldEffect={worldEffect} />
      <Atmosphere />
      <Character
        characterRef={characterRef}
        onMetrics={onMetrics}
        profile={profile}
        paused={paused}
        onAbilityEffect={onAbilityEffect}
        onTransformationBlast={onTransformationBlast}
        onTornado={onTornado}
        onModelError={onModelError}
      />
      <FollowCamera
        target={characterRef}
        onModeChange={onCameraModeChange}
        settings={cameraSettings}
        paused={paused}
        shakeId={shakeId}
      />
      <TransformationBlastEffect worldEffect={worldEffect} />
      <TornadoEffect worldEffect={worldEffect} target={characterRef} />
    </>
  );
}

export default function Simulator() {
  const [selectedCharacter, setSelectedCharacter] =
    useState<CharacterId>("tarin");
  const [modelError, setModelError] = useState<string | null>(null);
  const [screen, setScreen] = useState<Screen>("home");
  const [language, setLanguage] = useState<Language>("id");
  const [manualOpen, setManualOpen] = useState(false);
  const [pauseMenuOpen, setPauseMenuOpen] = useState(false);
  const [cameraSettings, setCameraSettings] =
    useState<CameraSettings>(defaultCameraSettings);
  const [effectTrigger, setEffectTrigger] =
    useState<TransformationTrigger | null>(null);
  const [worldEffect, setWorldEffect] = useState<WorldEffect | null>(null);
  const effectId = useRef(0);
  const worldEffectId = useRef(0);
  const sceneKey = useRef(0);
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
  const hudCopy = getMessages(language).hud;
  const started = screen === "game";
  const paused = !started || manualOpen || pauseMenuOpen;
  const modelStatus = profile.modelPath
    ? modelError
      ? hudCopy.modelLoadFailed
      : null
    : hudCopy.modelAssetMissing;
  const selectCharacter = useCallback((id: CharacterId) => {
    setSelectedCharacter(id);
    setModelError(null);
  }, []);
  const changeLanguage = useCallback((nextLanguage: Language) => {
    setLanguage(nextLanguage);
    window.localStorage.setItem("odm-language", nextLanguage);
    document.documentElement.lang = nextLanguage;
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
      worldEffectId.current += 1;
      setWorldEffect({
        id: worldEffectId.current,
        kind: "blast",
        position: position.clone(),
        radius: transformationBlastRadius,
        duration: 2.8,
      });
    },
    [],
  );
  const triggerTornado = useCallback((position: THREE.Vector3) => {
    worldEffectId.current += 1;
    setWorldEffect({
      id: worldEffectId.current,
      kind: "tornado",
      position: position.clone(),
      radius: tornadoRadius,
      duration: tornadoDuration,
    });
  }, []);
  const reportModelError = useCallback((message: string) => {
    setModelError(message);
  }, []);
  const resetMetrics = useCallback((characterName: string) => {
    setMetrics({
      speed: 0,
      altitude: 0,
      tetherCount: 0,
      leftTethered: false,
      rightTethered: false,
      boosting: false,
      characterName,
      abilityActive: false,
      transformed: false,
      fps: 0,
      cameraMode: "third-person",
    });
  }, []);
  const startGame = useCallback(() => {
    clearDestroyedBuildings();
    sceneKey.current += 1;
    setWorldEffect(null);
    setEffectTrigger(null);
    setManualOpen(false);
    setPauseMenuOpen(false);
    resetMetrics(getCharacterProfile(selectedCharacter).name);
    setScreen("game");
  }, [resetMetrics, selectedCharacter]);
  const exitGame = useCallback(() => {
    clearDestroyedBuildings();
    sceneKey.current += 1;
    setWorldEffect(null);
    setEffectTrigger(null);
    setManualOpen(false);
    setPauseMenuOpen(false);
    resetMetrics(getCharacterProfile(selectedCharacter).name);
    setScreen("home");
  }, [resetMetrics, selectedCharacter]);

  useEffect(() => {
    const storedLanguage = window.localStorage.getItem("odm-language");
    if (storedLanguage === "id" || storedLanguage === "en") {
      setLanguage(storedLanguage);
      document.documentElement.lang = storedLanguage;
    }
  }, []);

  useEffect(() => {
    if (!started) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      if (manualOpen) {
        setManualOpen(false);
      } else {
        setPauseMenuOpen((open) => !open);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [manualOpen, started]);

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
            key={sceneKey.current}
            onMetrics={updateMetrics}
            onCameraModeChange={updateCameraMode}
            profile={profile}
            paused={paused}
            cameraSettings={cameraSettings}
            onAbilityEffect={triggerAbilityEffect}
            onTransformationBlast={triggerTransformationBlast}
            onTornado={triggerTornado}
            onModelError={reportModelError}
            shakeId={effectTrigger?.id ?? 0}
            worldEffect={worldEffect}
          />
        </Canvas>
      </div>
      {screen === "home" || screen === "menu" || screen === "settings" ? (
        <MainMenu
          view={screen}
          selectedCharacter={selectedCharacter}
          language={language}
          settings={cameraSettings}
          onLanguageChange={changeLanguage}
          onSettingsChange={setCameraSettings}
          onCharacterSelect={selectCharacter}
          onViewChange={setScreen}
          onStart={() => setScreen("select")}
        />
      ) : null}
      {started && (
        <SimulatorHUD
          metrics={metrics}
          modelStatus={modelStatus}
          language={language}
        />
      )}
      <CharacterSelection
        visible={screen === "select"}
        selected={selectedCharacter}
        modelError={modelError}
        language={language}
        onSelect={selectCharacter}
        onStart={startGame}
        onBack={() => setScreen("home")}
      />
      {started && (
        <TrainingManual
          open={manualOpen}
          settings={cameraSettings}
          language={language}
          onOpenChange={setManualOpen}
          onSettingsChange={setCameraSettings}
          onLanguageChange={changeLanguage}
        />
      )}
      {started && (
        <InGameMenu
          open={pauseMenuOpen}
          language={language}
          onOpenChange={setPauseMenuOpen}
          onResume={() => setPauseMenuOpen(false)}
          onControls={() => {
            setPauseMenuOpen(false);
            setManualOpen(true);
          }}
          onExit={exitGame}
        />
      )}
      <TransformationOverlay trigger={effectTrigger} />
    </KeyboardControls>
  );
}
