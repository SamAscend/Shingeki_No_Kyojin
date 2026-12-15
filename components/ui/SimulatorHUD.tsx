"use client";

import type { CharacterMetrics } from "../simulator/Character";

export default function SimulatorHUD({
  metrics,
  modelStatus,
}: {
  metrics: CharacterMetrics;
  modelStatus: string | null;
}) {
  return (
    <div className="sim-hud">
      <header className="hud-header">
        <div>
          <h1>ODM SIMULATOR</h1>
          <p>MEDIEVAL WALLED DISTRICT // TRAINING PROTOTYPE</p>
        </div>
        <span className="status">
          <span className="status-dot" />
          SYSTEM ONLINE
        </span>
      </header>

      <div className="hud-bottom">
        <div className="phase-panel">
          <span>ACTIVE SCOUT</span>
          <strong>{metrics.characterName}</strong>
          {modelStatus && <small>{modelStatus}</small>}
          <small>{metrics.cameraMode.toUpperCase()}</small>
          <small>
            LEFT {metrics.leftTethered ? "LINKED" : "READY"} // RIGHT{" "}
            {metrics.rightTethered ? "LINKED" : "READY"}
          </small>
          <small>
            {metrics.transformed
              ? "FORM ACTIVE"
              : metrics.abilityActive
                ? "ABILITY ACTIVE"
                : "T · SPECIAL ABILITY"}
          </small>
          <small>{metrics.fps.toFixed(0)} FPS // {metrics.tetherCount}/2 CABLES</small>
          <small>SPEED {metrics.speed.toFixed(1)} M/S</small>
          <small>ALTITUDE {metrics.altitude.toFixed(1)} M</small>
        </div>
      </div>
    </div>
  );
}
