"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { KeyboardControls } from "@react-three/drei";
import * as THREE from "three";

import World from "./World";
import GameController, {
  type CameraMode,
  type GameMetrics,
} from "./GameController";
import NPCManager from "./NPCManager";
import BoatTransportManager from "./BoatTransportManager";
import FollowCamera from "./FollowCamera";
import Atmosphere from "./Atmosphere";
import TransformationBlastEffect from "./TransformationBlastEffect";
import TitanAbilityEffect from "./TitanAbilityEffect";
import SimulatorHUD from "../ui/SimulatorHUD";
import CharacterSelection from "../ui/CharacterSelection";
import TrainingManual from "../ui/TrainingManual";
import MainMenu, { type MainMenuView } from "../ui/MainMenu";
import InGameMenu from "../ui/InGameMenu";
import WorldActivityHUD from "../ui/WorldActivityHUD";
import TransformationOverlay, {
  type TransformationTrigger,
} from "../ui/TransformationOverlay";
import {
  getCharacterProfile,
  type CharacterId,
  type TransformationEffect,
} from "../../systems/CharacterProfiles";
import {
  defaultCameraSettings,
  type CameraSettings,
} from "../../systems/CameraSettings";
import {
  defaultKeyBindings,
  isKeyBindings,
  type KeyBindings,
} from "../../systems/KeyBindings";
import {
  transformationBlastRadius,
  clearDestroyedBuildings,
  type WorldEffect,
} from "../../systems/WorldDamage";
import { getTitanProfile } from "../../systems/TitanRoster";
import { resetWallGates } from "../../systems/WallGateSystem";
import {
  setBackgroundMusicVolume,
  startBackgroundMusic,
  stopBackgroundMusic,
} from "../../systems/BackgroundMusic";
import type { TitanAbilityEvent } from "../../systems/TitanAbilitySystem";
import { evacuationCivilianCount } from "../../systems/NPCConfig";
import type { RiverEvacuationStatus } from "../../systems/WaterEnvironmentConfig";
import {
  getMessages,
  type Language,
} from "../../systems/Localization";

type Screen = MainMenuView | "select" | "game";

function Scene({
  onMetrics,
  onCameraModeChange,
  profile,
  paused,
  evacuationStatus,
  abilityEvent,
  health,
  titanHealth,
  boardedBoatId,
  cameraSettings,
  onTransformationEffect,
  onTransformationBlast,
  onAbilityActivated,
  onModelError,
  shakeId,
  worldEffect,
  onNPCInteract,
  onNearbyNPCChange,
  onEvacueesAtDock,
  onBoardedBoatChange,
  onNearbyBoatChange,
  onBoatWaitChange,
  onBoatDisembark,
}: {
  onMetrics: (metrics: GameMetrics) => void;
  onCameraModeChange: (mode: CameraMode) => void;
  profile: ReturnType<typeof getCharacterProfile>;
  paused: boolean;
  evacuationStatus: RiverEvacuationStatus;
  abilityEvent: TitanAbilityEvent | null;
  health: number;
  titanHealth: number;
  boardedBoatId: string | null;
  cameraSettings: CameraSettings;
  onTransformationEffect: (effect: TransformationEffect) => void;
  onTransformationBlast: (position: THREE.Vector3) => void;
  onAbilityActivated: (
    ability: ReturnType<typeof getTitanProfile>["ability"],
    origin: THREE.Vector3,
    direction: THREE.Vector3,
    createdAt: number,
  ) => void;
  onModelError: (message: string) => void;
  shakeId: number;
  worldEffect: WorldEffect | null;
  onNPCInteract: (npcId: string) => void;
  onNearbyNPCChange: (npcId: string | null) => void;
  onEvacueesAtDock: (count: number) => void;
  onBoardedBoatChange: (boatId: string | null) => void;
  onNearbyBoatChange: (boatId: string | null) => void;
  onBoatWaitChange: (waiting: boolean) => void;
  onBoatDisembark: (boatId: string, dockId: string) => void;
}) {
  const characterRef = useRef<THREE.Group>(null);

  return (
    <>
      <World worldEffect={worldEffect} />
      <Atmosphere />
      <GameController
        characterRef={characterRef}
        onMetrics={onMetrics}
        onCameraModeChange={onCameraModeChange}
        profile={profile}
        health={health}
        titanHealth={titanHealth}
        transported={boardedBoatId !== null}
        paused={paused}
        onTransformationEffect={onTransformationEffect}
        onTransformationBlast={onTransformationBlast}
        onAbilityActivated={onAbilityActivated}
        onModelError={onModelError}
      />
      <NPCManager
        playerRef={characterRef}
        enabled={!paused}
        evacuationStatus={evacuationStatus}
        onInteract={onNPCInteract}
        onNearbyNPCChange={onNearbyNPCChange}
        onEvacueesAtDock={onEvacueesAtDock}
      />
      <BoatTransportManager
        playerRef={characterRef}
        boardedBoatId={boardedBoatId}
        enabled={!paused}
        onBoardedBoatChange={onBoardedBoatChange}
        onNearbyBoatChange={onNearbyBoatChange}
        onBoatWaitChange={onBoatWaitChange}
        onDisembark={onBoatDisembark}
      />
      <FollowCamera
        target={characterRef}
        profile={getTitanProfile(profile.id)}
        onModeChange={onCameraModeChange}
        settings={cameraSettings}
        paused={paused}
        shakeId={shakeId}
      />
      <TransformationBlastEffect worldEffect={worldEffect} />
      <TitanAbilityEffect event={abilityEvent} />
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
  const [keyBindings, setKeyBindings] =
    useState<KeyBindings>(defaultKeyBindings);
  const [musicVolume, setMusicVolume] = useState(0.35);
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [effectTrigger, setEffectTrigger] =
    useState<TransformationTrigger | null>(null);
  const [worldEffect, setWorldEffect] = useState<WorldEffect | null>(null);
  const [abilityEvent, setAbilityEvent] = useState<TitanAbilityEvent | null>(
    null,
  );
  const [nearbyNpcId, setNearbyNpcId] = useState<string | null>(null);
  const [dialogueNpcId, setDialogueNpcId] = useState<string | null>(null);
  const [nearbyBoatId, setNearbyBoatId] = useState<string | null>(null);
  const [boardedBoatId, setBoardedBoatId] = useState<string | null>(null);
  const [boatWait, setBoatWait] = useState(false);
  const [evacuationProgress, setEvacuationProgress] = useState(0);
  const [evacuationStatus, setEvacuationStatus] =
    useState<RiverEvacuationStatus>("inactive");
  const effectId = useRef(0);
  const worldEffectId = useRef(0);
  const abilityEventId = useRef(0);
  const [metrics, setMetrics] = useState<GameMetrics>({
    speed: 0,
    altitude: 0,
    characterName: "Tarin Vale",
    titanName: "Stormbound Titan",
    form: "human",
    transforming: false,
    transformationCooldown: 0,
    health: 100,
    maxHealth: 100,
    titanHealth: 1000,
    titanMaxHealth: 1000,
    titanHeight: 15,
    fps: 0,
    cameraMode: "third-person",
    stamina: 100,
    maxStamina: 100,
    sprinting: false,
    abilityCooldown: 0,
    abilityActiveRemaining: 0,
  });
  const profile = getCharacterProfile(selectedCharacter);
  const hudCopy = getMessages(language).hud;
  const started = screen === "game";
  const paused = !started || manualOpen || pauseMenuOpen;
  const titanProfile = getTitanProfile(profile.id);
  const keyboardMap = useMemo(
    () => [
      { name: "forward", keys: [keyBindings.forward] },
      { name: "backward", keys: [keyBindings.backward] },
      { name: "left", keys: [keyBindings.left] },
      { name: "right", keys: [keyBindings.right] },
      { name: "cameraUp", keys: ["ArrowUp"] },
      { name: "cameraDown", keys: ["ArrowDown"] },
      { name: "cameraLeft", keys: ["ArrowLeft"] },
      { name: "cameraRight", keys: ["ArrowRight"] },
      { name: "jump", keys: [keyBindings.jump] },
      { name: "sprint", keys: [keyBindings.sprint] },
      { name: "transform", keys: [keyBindings.transform] },
      { name: "specialAbility", keys: [keyBindings.specialAbility] },
      { name: "interact", keys: [keyBindings.interact] },
      { name: "boardBoat", keys: ["KeyR"] },
      { name: "viewToggle", keys: ["KeyV"] },
    ],
    [keyBindings],
  );
  const modelStatus = modelError
    ? hudCopy.modelLoadFailed
    : titanProfile.modelPath
      ? null
      : hudCopy.titanProcedural;
  const selectCharacter = useCallback((id: CharacterId) => {
    setSelectedCharacter(id);
    setModelError(null);
  }, []);
  const changeLanguage = useCallback((nextLanguage: Language) => {
    setLanguage(nextLanguage);
    window.localStorage.setItem("titan-chronicles-language", nextLanguage);
    document.documentElement.lang = nextLanguage;
  }, []);
  const changeMusicVolume = useCallback((volume: number) => {
    setMusicVolume(volume);
    setBackgroundMusicVolume(volume);
  }, []);
  const updateMetrics = useCallback((next: GameMetrics) => {
    setMetrics((current) => ({ ...current, ...next }));
  }, []);
  const updateCameraMode = useCallback((cameraMode: CameraMode) => {
    setMetrics((current) => ({ ...current, cameraMode }));
  }, []);
  const updateNearbyNpc = useCallback((npcId: string | null) => {
    setNearbyNpcId(npcId);
  }, []);
  const updateBoardedBoat = useCallback((boatId: string | null) => {
    setBoardedBoatId(boatId);
    setBoatWait(false);
    if (boatId === "evacuation-ferry") {
      setEvacuationStatus((status) =>
        status === "ready" ? "aboard" : status,
      );
    }
  }, []);
  const handleBoatDisembark = useCallback(
    (boatId: string, dockId: string) => {
      setBoatWait(false);
      if (
        boatId === "evacuation-ferry" &&
        dockId === "north-harbor"
      ) {
        setEvacuationStatus((status) =>
          status === "aboard" ? "complete" : status,
        );
      }
    },
    [],
  );
  const startEvacuation = useCallback(() => {
    setEvacuationProgress(0);
    setEvacuationStatus("active");
    setDialogueNpcId(null);
  }, []);
  const handleEvacueesAtDock = useCallback(
    (count: number) => {
      setEvacuationProgress(Math.min(count, evacuationCivilianCount));
      if (count < evacuationCivilianCount) return;
      setEvacuationStatus((status) => {
        if (status !== "active") return status;
        return boardedBoatId === "evacuation-ferry" ? "aboard" : "ready";
      });
    },
    [boardedBoatId],
  );
  const triggerTransformationEffect = useCallback((effect: TransformationEffect) => {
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
  const triggerTitanAbility = useCallback(
    (
      ability: ReturnType<typeof getTitanProfile>["ability"],
      origin: THREE.Vector3,
      direction: THREE.Vector3,
      createdAt: number,
    ) => {
      abilityEventId.current += 1;
      setAbilityEvent({
        id: abilityEventId.current,
        ability,
        origin: [origin.x, origin.y, origin.z],
        direction: [direction.x, direction.z],
        createdAt,
      });
      if (ability.effect === "heal") {
        const maximumHealth = getTitanProfile(selectedCharacter).health;
        setMetrics((current) => ({
          ...current,
          titanHealth: Math.min(
            maximumHealth,
            current.titanHealth + maximumHealth * 0.32,
          ),
        }));
      }
    },
    [selectedCharacter],
  );
  const reportModelError = useCallback((message: string) => {
    setModelError(message);
  }, []);
  const resetMetrics = useCallback((characterName: string) => {
    setMetrics({
      speed: 0,
      altitude: 0,
      characterName,
      titanName: getTitanProfile(selectedCharacter).name,
      form: "human",
      transforming: false,
      transformationCooldown: 0,
      health: 100,
      maxHealth: 100,
      titanHealth: getTitanProfile(selectedCharacter).health,
      titanMaxHealth: getTitanProfile(selectedCharacter).health,
      titanHeight: getTitanProfile(selectedCharacter).displayHeight,
      fps: 0,
      cameraMode: "third-person",
      stamina: 100,
      maxStamina: 100,
      sprinting: false,
      abilityCooldown: 0,
      abilityActiveRemaining: 0,
    });
  }, []);
  const startGame = useCallback(() => {
    startBackgroundMusic(musicVolume);
    clearDestroyedBuildings();
    resetWallGates();
    setWorldEffect(null);
    setAbilityEvent(null);
    setEffectTrigger(null);
    setNearbyNpcId(null);
    setDialogueNpcId(null);
    setNearbyBoatId(null);
    setBoardedBoatId(null);
    setBoatWait(false);
    setEvacuationProgress(0);
    setEvacuationStatus("inactive");
    setManualOpen(false);
    setPauseMenuOpen(false);
    resetMetrics(getCharacterProfile(selectedCharacter).name);
    setScreen("game");
  }, [musicVolume, resetMetrics, selectedCharacter]);
  const exitGame = useCallback(() => {
    stopBackgroundMusic();
    clearDestroyedBuildings();
    resetWallGates();
    setWorldEffect(null);
    setAbilityEvent(null);
    setEffectTrigger(null);
    setNearbyNpcId(null);
    setDialogueNpcId(null);
    setNearbyBoatId(null);
    setBoardedBoatId(null);
    setBoatWait(false);
    setEvacuationProgress(0);
    setEvacuationStatus("inactive");
    setManualOpen(false);
    setPauseMenuOpen(false);
    resetMetrics(getCharacterProfile(selectedCharacter).name);
    setScreen("home");
  }, [resetMetrics, selectedCharacter]);

  useEffect(() => {
    const storedLanguage = window.localStorage.getItem("titan-chronicles-language");
    if (storedLanguage === "id" || storedLanguage === "en") {
      setLanguage(storedLanguage);
      document.documentElement.lang = storedLanguage;
    }
    const storedMusicVolume = window.localStorage.getItem(
      "titan-chronicles-music-volume",
    );
    if (storedMusicVolume !== null) {
      const parsedVolume = Number(storedMusicVolume);
      if (Number.isFinite(parsedVolume) && parsedVolume >= 0 && parsedVolume <= 1) {
        setMusicVolume(parsedVolume);
      } else {
        console.error("Ignoring invalid saved Titan Chronicles music volume.");
      }
    }
  }, []);

  useEffect(() => {
    const storedSettings = window.localStorage.getItem(
      "titan-chronicles-settings",
    );
    if (storedSettings) {
      let parsed: unknown;
      try {
        parsed = JSON.parse(storedSettings);
      } catch (error) {
        if (!(error instanceof SyntaxError)) throw error;
        console.error("Could not parse saved Titan Chronicles settings.", error);
        parsed = null;
      }

      if (
        parsed !== null &&
        typeof parsed === "object" &&
        "sensitivity" in parsed &&
        "followSpeed" in parsed &&
        typeof parsed.sensitivity === "number" &&
        Number.isFinite(parsed.sensitivity) &&
        parsed.sensitivity >= 0.2 &&
        parsed.sensitivity <= 2.5 &&
        typeof parsed.followSpeed === "number" &&
        Number.isFinite(parsed.followSpeed) &&
        parsed.followSpeed >= 2 &&
        parsed.followSpeed <= 10
      ) {
        setCameraSettings({
          sensitivity: parsed.sensitivity,
          followSpeed: parsed.followSpeed,
        });
      } else if (parsed !== null) {
        console.error("Ignoring invalid saved Titan Chronicles camera settings.");
      }
    }
    const storedBindings = window.localStorage.getItem(
      "titan-chronicles-key-bindings",
    );
    if (storedBindings) {
      let parsedBindings: unknown;
      try {
        parsedBindings = JSON.parse(storedBindings);
      } catch (error) {
        if (!(error instanceof SyntaxError)) throw error;
        console.error("Could not parse saved Titan Chronicles key bindings.", error);
        parsedBindings = null;
      }

      if (isKeyBindings(parsedBindings)) {
        setKeyBindings(parsedBindings);
      } else if (parsedBindings !== null) {
        console.error("Ignoring invalid saved Titan Chronicles key bindings.");
      }
    }
    setSettingsLoaded(true);
  }, []);

  useEffect(() => {
    if (!settingsLoaded) return;
    window.localStorage.setItem(
      "titan-chronicles-settings",
      JSON.stringify(cameraSettings),
    );
    window.localStorage.setItem(
      "titan-chronicles-key-bindings",
      JSON.stringify(keyBindings),
    );
    window.localStorage.setItem(
      "titan-chronicles-music-volume",
      String(musicVolume),
    );
  }, [cameraSettings, keyBindings, musicVolume, settingsLoaded]);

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
      {started && (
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
              evacuationStatus={evacuationStatus}
              abilityEvent={abilityEvent}
              health={metrics.health}
              titanHealth={metrics.titanHealth}
              boardedBoatId={boardedBoatId}
              cameraSettings={cameraSettings}
              onTransformationEffect={triggerTransformationEffect}
              onTransformationBlast={triggerTransformationBlast}
              onAbilityActivated={triggerTitanAbility}
              onModelError={reportModelError}
              shakeId={effectTrigger?.id ?? 0}
              worldEffect={worldEffect}
              onNPCInteract={setDialogueNpcId}
              onNearbyNPCChange={updateNearbyNpc}
              onEvacueesAtDock={handleEvacueesAtDock}
              onBoardedBoatChange={updateBoardedBoat}
              onNearbyBoatChange={setNearbyBoatId}
              onBoatWaitChange={setBoatWait}
              onBoatDisembark={handleBoatDisembark}
            />
          </Canvas>
        </div>
      )}
      {screen === "home" || screen === "menu" || screen === "settings" ? (
        <MainMenu
          view={screen}
          selectedCharacter={selectedCharacter}
          keyBindings={keyBindings}
          language={language}
          settings={cameraSettings}
          musicVolume={musicVolume}
          onLanguageChange={changeLanguage}
          onSettingsChange={setCameraSettings}
          onMusicVolumeChange={changeMusicVolume}
          onCharacterSelect={selectCharacter}
          onKeyBindingsChange={setKeyBindings}
          onViewChange={setScreen}
          onStart={() => setScreen("select")}
        />
      ) : null}
      {started && (
        <SimulatorHUD
          metrics={metrics}
          modelStatus={modelStatus}
          ability={titanProfile.ability}
          keyBindings={keyBindings}
          language={language}
        />
      )}
      {started && (
        <WorldActivityHUD
          nearbyNpcId={nearbyNpcId}
          dialogueNpcId={dialogueNpcId}
          nearbyBoatId={nearbyBoatId}
          boardedBoatId={boardedBoatId}
          boatWait={boatWait}
          interactionKey={keyBindings.interact}
          evacuationStatus={evacuationStatus}
          evacuationProgress={evacuationProgress}
          evacuationGoal={evacuationCivilianCount}
          language={language}
          onCloseDialogue={() => setDialogueNpcId(null)}
          onStartEvacuation={startEvacuation}
        />
      )}
      <CharacterSelection
        visible={screen === "select"}
        selected={selectedCharacter}
        modelError={modelError}
        specialAbilityKey={keyBindings.specialAbility}
        language={language}
        onSelect={selectCharacter}
        onStart={startGame}
        onBack={() => setScreen("home")}
      />
      {started && (
        <TrainingManual
          open={manualOpen}
          settings={cameraSettings}
          musicVolume={musicVolume}
          keyBindings={keyBindings}
          language={language}
          onOpenChange={setManualOpen}
          onSettingsChange={setCameraSettings}
          onMusicVolumeChange={changeMusicVolume}
          onKeyBindingsChange={setKeyBindings}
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
