"use client";

import { useEffect, useState } from "react";

import type { CameraSettings } from "../../systems/CameraSettings";

type Section = "controls" | "guide" | "tips" | "settings";

type Props = {
  open: boolean;
  settings: CameraSettings;
  onOpenChange: (open: boolean) => void;
  onSettingsChange: (settings: CameraSettings) => void;
};

const sections: { id: Section; label: string }[] = [
  { id: "controls", label: "Controls" },
  { id: "guide", label: "ODM guide" },
  { id: "tips", label: "Tips" },
  { id: "settings", label: "Settings" },
];

const manualContent: Record<Exclude<Section, "settings">, string[]> = {
  controls: [
    "Arrow Up / Down — Walk forward / backward",
    "Arrow Left / Right — Move laterally",
    "Q / E — Fire or release the left / right cable independently",
    "R / F — Aim the cable higher / lower",
    "Shift — Boost and reel in while tethered",
    "Space — Jump, or release all cables while airborne",
    "W / S — Look up / down",
    "A / D — Rotate the camera left / right",
    "V — Switch first-person / third-person view",
    "T — Use your selected character's ability",
    "Esc — Close this manual",
  ],
  guide: [
    "Aim the camera at a building or wall, then press Q or E to attach a cable.",
    "If no anchor is hit, the cable still fires and retracts without pulling you.",
    "Use both cables to steer around anchor points.",
    "Hold Shift while tethered to boost and reel in.",
    "Release a cable at the right moment to keep your momentum.",
    "Use R and F to aim above or below the horizon.",
  ],
  tips: [
    "A single cable can make tight turns around a building.",
    "Two cables provide more control, but may limit your turning radius.",
    "Avoid firing through rooftops; the nearest collision surface blocks the shot.",
    "The selected scout changes movement tuning and the T ability.",
  ],
};

export default function TrainingManual({
  open,
  settings,
  onOpenChange,
  onSettingsChange,
}: Props) {
  const [activeSection, setActiveSection] = useState<Section>("controls");

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onOpenChange(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onOpenChange]);

  return (
    <>
      <button
        className="manual-trigger"
        type="button"
        onClick={() => onOpenChange(true)}
        aria-label="Open training manual"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z" />
          <path d="M4 5.5v13A2.5 2.5 0 0 1 6.5 16H20M8 7h8M8 10h8" />
        </svg>
        <span>Manual</span>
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
                <p className="manual-eyebrow">FIELD GUIDE // TRAINING DIVISION</p>
                <h2 id="manual-title">Training Manual</h2>
              </div>
              <button
                type="button"
                className="manual-close"
                onClick={() => onOpenChange(false)}
                aria-label="Close training manual"
              >
                ×
              </button>
            </header>

            <nav className="manual-tabs" aria-label="Manual sections">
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
                    <span>Camera sensitivity</span>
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
                    <span>Camera follow speed</span>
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
                  <p className="manual-note">
                    Audio and graphics quality controls are not available in this
                    prototype yet.
                  </p>
                </div>
              ) : (
                <ul>
                  {manualContent[activeSection].map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </div>
            <p className="manual-footer">Press Esc to close · Gameplay is paused</p>
          </section>
        </div>
      )}
    </>
  );
}
