"use client";

import type { CharacterMetrics } from "../simulator/Character";
import { getMessages, type Language } from "../../systems/Localization";

export default function SimulatorHUD({
  metrics,
  modelStatus,
  language,
}: {
  metrics: CharacterMetrics;
  modelStatus: string | null;
  language: Language;
}) {
  const text = getMessages(language).hud;
  return (
    <div className="sim-hud">
      <header className="hud-header">
        <div>
          <h1>ODM SIMULATOR</h1>
          <p>{text.subtitle}</p>
        </div>
        <span className="status">
          <span className="status-dot" />
          {text.online}
        </span>
      </header>

      <div className="hud-bottom">
        <div className="phase-panel">
          <span>{text.scout}</span>
          <strong>{metrics.characterName}</strong>
          {modelStatus && <small>{modelStatus}</small>}
          <small>{metrics.cameraMode.toUpperCase()}</small>
          <small>
            LEFT {metrics.leftTethered ? text.linked : text.ready} // RIGHT{" "}
            {metrics.rightTethered ? text.linked : text.ready}
          </small>
          <small>
            {metrics.transformed
              ? text.formActive
              : metrics.abilityActive
                ? text.abilityActive
                : text.abilityHint}
          </small>
          <small>{metrics.fps.toFixed(0)} FPS // {metrics.tetherCount}/2 {text.cables}</small>
          <small>{text.speed} {metrics.speed.toFixed(1)} M/S</small>
          <small>{text.altitude} {metrics.altitude.toFixed(1)} M</small>
        </div>
      </div>
    </div>
  );
}
