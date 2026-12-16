"use client";

import type { CameraSettings } from "../../systems/CameraSettings";
import {
  getMessages,
  type Language,
} from "../../systems/Localization";
import {
  characterProfiles,
  type CharacterId,
} from "../../systems/CharacterProfiles";
import type { KeyBindings } from "../../systems/KeyBindings";
import LanguageSwitch from "./LanguageSwitch";
import KeyBindingsEditor from "./KeyBindingsEditor";

export type MainMenuView = "home" | "menu" | "settings";

type Props = {
  view: MainMenuView;
  selectedCharacter: CharacterId;
  keyBindings: KeyBindings;
  language: Language;
  settings: CameraSettings;
  musicVolume: number;
  onLanguageChange: (language: Language) => void;
  onSettingsChange: (settings: CameraSettings) => void;
  onMusicVolumeChange: (volume: number) => void;
  onCharacterSelect: (id: CharacterId) => void;
  onKeyBindingsChange: (bindings: KeyBindings) => void;
  onViewChange: (view: MainMenuView) => void;
  onStart: () => void;
};

export default function MainMenu({
  view,
  selectedCharacter,
  keyBindings,
  language,
  settings,
  musicVolume,
  onLanguageChange,
  onSettingsChange,
  onMusicVolumeChange,
  onCharacterSelect,
  onKeyBindingsChange,
  onViewChange,
  onStart,
}: Props) {
  const copy = getMessages(language);
  const activeCharacter = characterProfiles.find(
    (profile) => profile.id === selectedCharacter,
  );
  if (!activeCharacter) {
    throw new Error(`Character profile "${selectedCharacter}" is not configured.`);
  }
  const activeCharacterCopy = copy.characters[selectedCharacter];
  const keyLabels = {
    forward: copy.settings.keyForward,
    backward: copy.settings.keyBackward,
    left: copy.settings.keyLeft,
    right: copy.settings.keyRight,
    sprint: copy.settings.keySprint,
    jump: copy.settings.keyJump,
    interact: copy.settings.keyInteract,
    transform: copy.settings.keyTransform,
    specialAbility: copy.settings.keyAbility,
  };

  return (
    <section className="main-menu-screen">
      <div className="menu-atmosphere" aria-hidden="true">
        <div className="menu-sun" />
        <div className="menu-wall" />
        <div className="menu-city menu-city-back" />
        <div className="menu-city menu-city-front" />
        <div className="menu-scout-mark">TC</div>
      </div>

      <header className="main-menu-header">
        <button
          type="button"
          className="menu-brand"
          onClick={() => onViewChange("home")}
          aria-label={copy.home.homeLabel}
        >
          <span className="brand-symbol">T</span>
          <span>
            <strong>TITAN</strong>
            <small>CHRONICLES // 01</small>
          </span>
        </button>
        <LanguageSwitch
          language={language}
          label={copy.home.languageLabel}
          onChange={onLanguageChange}
        />
      </header>

      <div className={`main-menu-content view-${view}`}>
        {view === "home" && (
          <>
            <section className="home-copy">
              <p className="menu-eyebrow">{copy.home.eyebrow}</p>
              <h1>{copy.home.title}</h1>
              <p className="home-description">{copy.home.description}</p>
              <div className="home-actions">
                <button
                  type="button"
                  className="menu-start-button"
                  onClick={onStart}
                >
                  <span className="button-mark">↗</span>
                  {copy.home.start}
                </button>
                <div className="home-secondary-actions">
                  <button
                    type="button"
                    className="menu-secondary-button"
                    onClick={() => onViewChange("menu")}
                  >
                    {copy.home.menu}
                    <span>01</span>
                  </button>
                  <button
                    type="button"
                    className="menu-secondary-button"
                    onClick={() => onViewChange("settings")}
                  >
                    {copy.home.settings}
                    <span>02</span>
                  </button>
                </div>
              </div>
              <p className="menu-footer">{copy.home.footer}</p>
            </section>
            <aside className="home-scout-card">
              <div className="scout-card-topline">
                <span className="scout-card-indicator" />
                <span>{copy.hud.scout}</span>
                <small>LIVE // 0{characterProfiles.length}</small>
              </div>
              <div className={`home-scout-portrait scout-${selectedCharacter}`}>
                <div className="scout-orbit scout-orbit-outer" />
                <div className="scout-orbit scout-orbit-inner" />
                <span className="scout-monogram">
                  {activeCharacter.name
                    .split(" ")
                    .map((part) => part[0])
                    .join("")}
                </span>
                <span className="scout-portrait-id">
                  {copy.home.fieldId} / {selectedCharacter.toUpperCase()}
                </span>
                <span className="scout-coordinate">
                  {copy.home.coordinate} / 42° 06′ N
                </span>
              </div>
              <div className="scout-card-details">
                <div>
                  <span className="scout-card-label">{activeCharacterCopy.title}</span>
                  <h2>{activeCharacter.name}</h2>
                  <p>{activeCharacterCopy.abilityName}</p>
                </div>
                <span className="scout-card-ability" aria-hidden="true">Q</span>
              </div>
              <div
                className="home-scout-picker"
                role="group"
                aria-label={copy.selection.charactersLabel}
              >
                {characterProfiles.map((profile) => (
                  <button
                    key={profile.id}
                    type="button"
                    className={profile.id === selectedCharacter ? "is-selected" : ""}
                    aria-pressed={profile.id === selectedCharacter}
                    onClick={() => onCharacterSelect(profile.id)}
                  >
                    <span>
                      {profile.name
                        .split(" ")
                        .map((part) => part[0])
                        .join("")}
                    </span>
                    <small>{profile.name.split(" ")[0]}</small>
                  </button>
                ))}
              </div>
              <div className="scout-card-bottomline">
                <span>{copy.home.ready}</span>
                <span>•••</span>
              </div>
            </aside>
          </>
        )}

        {view === "menu" && (
          <section className="menu-detail-panel">
            <button
              type="button"
              className="menu-back-button"
              onClick={() => onViewChange("home")}
            >
              ← {copy.menu.back}
            </button>
            <p className="menu-eyebrow">{copy.menu.eyebrow}</p>
            <h1>{copy.menu.title}</h1>
            <p className="menu-detail-intro">{copy.menu.description}</p>
            <div className="menu-info-grid">
              <article className="menu-info-card objective-card">
                <span className="menu-card-index">01 / OBJECTIVE</span>
                <h2>{copy.menu.objective}</h2>
                <p>{copy.menu.objectiveText}</p>
                <strong>{copy.menu.roster}</strong>
              </article>
              <article className="menu-info-card">
                <span className="menu-card-index">02 / FIELD KEYS</span>
                <h2>{copy.menu.controls}</h2>
                <ul>
                  {copy.menu.controlsList.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            </div>
          </section>
        )}

        {view === "settings" && (
          <section className="menu-detail-panel settings-panel">
            <button
              type="button"
              className="menu-back-button"
              onClick={() => onViewChange("home")}
            >
              ← {copy.settings.back}
            </button>
            <p className="menu-eyebrow">{copy.settings.eyebrow}</p>
            <h1>{copy.settings.title}</h1>
            <p className="menu-detail-intro">{copy.settings.description}</p>
            <div className="main-settings-controls">
              <label>
                <span>{copy.settings.sensitivity}</span>
                <output>{settings.sensitivity.toFixed(2)}</output>
                <input
                  type="range"
                  min="0.2"
                  max="2.5"
                  step="0.05"
                  value={settings.sensitivity}
                  onChange={(event) =>
                    onSettingsChange({
                      ...settings,
                      sensitivity: Number(event.target.value),
                    })
                  }
                />
              </label>
              <label>
                <span>{copy.settings.followSpeed}</span>
                <output>{settings.followSpeed.toFixed(1)}</output>
                <input
                  type="range"
                  min="2"
                  max="10"
                  step="0.5"
                  value={settings.followSpeed}
                  onChange={(event) =>
                    onSettingsChange({
                      ...settings,
                      followSpeed: Number(event.target.value),
                    })
                  }
                />
              </label>
              <label>
                <span>{copy.settings.musicVolume}</span>
                <output>{Math.round(musicVolume * 100)}%</output>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={musicVolume}
                  onChange={(event) =>
                    onMusicVolumeChange(Number(event.target.value))
                  }
                />
              </label>
              <div className="settings-language-row">
                <span>{copy.settings.language}</span>
                <LanguageSwitch
                  language={language}
                  label={copy.settings.language}
                  onChange={onLanguageChange}
                />
              </div>
              <KeyBindingsEditor
                bindings={keyBindings}
                title={copy.settings.keyBindingsTitle}
                captureHint={copy.settings.keyBindingCapture}
                duplicateHint={copy.settings.keyBindingDuplicate}
                actionLabels={keyLabels}
                onChange={onKeyBindingsChange}
              />
            </div>
            <p className="settings-hint">{copy.settings.hint}</p>
          </section>
        )}
      </div>

      <footer className="main-menu-bottom">
        <span>TITAN CHRONICLES</span>
        <span>BEYOND HUMANITY · 01</span>
      </footer>
    </section>
  );
}
