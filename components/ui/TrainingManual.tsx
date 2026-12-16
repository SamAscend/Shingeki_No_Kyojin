"use client";

import { useState } from "react";

import type { CameraSettings } from "../../systems/CameraSettings";
import {
  getMessages,
  type Language,
} from "../../systems/Localization";
import type { KeyBindings } from "../../systems/KeyBindings";
import LanguageSwitch from "./LanguageSwitch";
import KeyBindingsEditor from "./KeyBindingsEditor";

type Section = "controls" | "guide" | "tips" | "settings";

type Props = {
  open: boolean;
  settings: CameraSettings;
  keyBindings: KeyBindings;
  musicVolume: number;
  language: Language;
  onOpenChange: (open: boolean) => void;
  onSettingsChange: (settings: CameraSettings) => void;
  onMusicVolumeChange: (volume: number) => void;
  onKeyBindingsChange: (bindings: KeyBindings) => void;
  onLanguageChange: (language: Language) => void;
};

export default function TrainingManual({
  open,
  settings,
  keyBindings,
  musicVolume,
  language,
  onOpenChange,
  onSettingsChange,
  onMusicVolumeChange,
  onKeyBindingsChange,
  onLanguageChange,
}: Props) {
  const [activeSection, setActiveSection] = useState<Section>("controls");
  const copy = getMessages(language).manual;
  const settingsCopy = getMessages(language).settings;
  const keyLabels = {
    forward: settingsCopy.keyForward,
    backward: settingsCopy.keyBackward,
    left: settingsCopy.keyLeft,
    right: settingsCopy.keyRight,
    sprint: settingsCopy.keySprint,
    jump: settingsCopy.keyJump,
    interact: settingsCopy.keyInteract,
    transform: settingsCopy.keyTransform,
    specialAbility: settingsCopy.keyAbility,
  };
  const sections: { id: Section; label: string }[] = [
    { id: "controls", label: copy.sections.controls },
    { id: "guide", label: copy.sections.guide },
    { id: "tips", label: copy.sections.tips },
    { id: "settings", label: copy.sections.settings },
  ];

  return (
    <>
      <button
        className="manual-trigger"
        type="button"
        onClick={() => onOpenChange(true)}
        aria-label={copy.openLabel}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z" />
          <path d="M4 5.5v13A2.5 2.5 0 0 1 6.5 16H20M8 7h8M8 10h8" />
        </svg>
        <span>{copy.trigger}</span>
      </button>

      {open && (
        <div
          className="manual-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onOpenChange(false);
          }}
        >
          <section
            className="training-manual"
            role="dialog"
            aria-modal="true"
            aria-labelledby="manual-title"
          >
            <header className="manual-header">
              <div>
                <p className="manual-eyebrow">{copy.eyebrow}</p>
                <h2 id="manual-title">{copy.title}</h2>
              </div>
              <button
                type="button"
                className="manual-close"
                onClick={() => onOpenChange(false)}
                aria-label={copy.closeLabel}
              >
                ×
              </button>
            </header>

            <nav className="manual-tabs" aria-label={copy.sectionsLabel}>
              {sections.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  className={activeSection === section.id ? "is-active" : ""}
                  onClick={() => setActiveSection(section.id)}
                  aria-current={activeSection === section.id ? "page" : undefined}
                >
                  {section.label}
                </button>
              ))}
            </nav>

            <div className="manual-content">
              {activeSection === "settings" ? (
                <div className="manual-settings">
                  <label>
                    <span>{copy.sensitivity}</span>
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
                    <span>{copy.followSpeed}</span>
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
                    <span>{settingsCopy.musicVolume}</span>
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
                  <div className="manual-language-row">
                    <span>{copy.language}</span>
                    <LanguageSwitch
                      language={language}
                      label={copy.language}
                      onChange={onLanguageChange}
                    />
                  </div>
                  <KeyBindingsEditor
                    bindings={keyBindings}
                    title={settingsCopy.keyBindingsTitle}
                    captureHint={settingsCopy.keyBindingCapture}
                    duplicateHint={settingsCopy.keyBindingDuplicate}
                    actionLabels={keyLabels}
                    onChange={onKeyBindingsChange}
                  />
                  <p className="manual-note">
                    {copy.note}
                  </p>
                </div>
              ) : (
                <ul>
                  {copy[activeSection].map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </div>
            <p className="manual-footer">{copy.footer}</p>
          </section>
        </div>
      )}
    </>
  );
}
