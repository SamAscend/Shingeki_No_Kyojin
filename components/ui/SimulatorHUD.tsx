"use client";

import type { GameMetrics } from "../simulator/GameController";
import {
  formatKeyBinding,
  type KeyBindings,
} from "../../systems/KeyBindings";
import type { TitanAbilityProfile } from "../../systems/TitanRoster";
import { getMessages, type Language } from "../../systems/Localization";

export default function SimulatorHUD({
  metrics,
  modelStatus,
  ability,
  keyBindings,
  language,
}: {
  metrics: GameMetrics;
  modelStatus: string | null;
  ability: TitanAbilityProfile;
  keyBindings: KeyBindings;
  language: Language;
}) {
  const copy = getMessages(language);
  const text = copy.hud;
  const isTitan = metrics.form === "titan";
  const currentHealth = isTitan ? metrics.titanHealth : metrics.health;
  const maximumHealth = isTitan ? metrics.titanMaxHealth : metrics.maxHealth;
  const healthRatio =
    maximumHealth > 0
      ? Math.min(1, Math.max(0, currentHealth / maximumHealth))
      : 0;
  const abilityReady = metrics.abilityCooldown <= 0;
  const abilityProgress = Math.max(
    0,
    Math.min(1, 1 - metrics.abilityCooldown / ability.cooldown),
  );
  const abilityStatus = !isTitan || metrics.transforming
    ? text.abilityRequiresTitan
    : metrics.abilityActiveRemaining > 0
      ? `${text.abilityActive} · ${metrics.abilityActiveRemaining.toFixed(1)}s`
      : abilityReady
        ? text.abilityReady
        : `${text.abilityCooldown} · ${metrics.abilityCooldown.toFixed(1)}s`;

  return (
    <div className="sim-hud titan-hud">
      <header className="hud-header">
        <div>
          <h1>TITAN CHRONICLES</h1>
          <p>{text.subtitle}</p>
        </div>
        <span className="status">
          <span className="status-dot" />
          {text.online}
        </span>
      </header>

      <div className="hud-bottom">
        <section className="player-status-panel" aria-live="polite">
          <div className="hud-form-heading">
            <span className={`form-indicator${isTitan ? " titan" : ""}`} />
            <span>{isTitan ? text.titanFormName : text.humanFormName}</span>
            <strong>{isTitan ? metrics.titanName : metrics.characterName}</strong>
          </div>
          <div className="health-heading">
            <span>{text.health}</span>
            <strong>
              {Math.ceil(currentHealth)} / {maximumHealth}
            </strong>
          </div>
          <div
            className="health-track"
            role="progressbar"
            aria-label={text.health}
            aria-valuemin={0}
            aria-valuemax={maximumHealth}
            aria-valuenow={Math.ceil(currentHealth)}
          >
            <span
              className={healthRatio < 0.3 ? "is-critical" : ""}
              style={{ width: `${healthRatio * 100}%` }}
            />
          </div>
          <div className="hud-footline">
            <span>
              {metrics.transforming
                ? text.transforming
                : metrics.transformationCooldown > 0
                  ? `${text.transformCooldown} ${metrics.transformationCooldown.toFixed(1)}s`
                  : text.transformReady}
            </span>
            <span>
              <kbd>{formatKeyBinding(keyBindings.transform)}</kbd>
              {text.transformHint}
            </span>
          </div>
          <div className="hud-metrics">
            {isTitan && (
              <span>
                {text.titanHeight} {metrics.titanHeight} M
              </span>
            )}
            <span>{text.speed} {metrics.speed.toFixed(1)} M/S</span>
            <span>{text.altitude} {metrics.altitude.toFixed(1)} M</span>
            <span>{metrics.fps.toFixed(0)} FPS</span>
          </div>
          {modelStatus && <p className="hud-model-note">{modelStatus}</p>}
        </section>
        <section className="hud-ability-panel" aria-live="polite">
          <div className="hud-ability-heading">
            <span>{text.ability}</span>
            <kbd>{formatKeyBinding(keyBindings.specialAbility)}</kbd>
          </div>
          <strong>{ability.name}</strong>
          <p className="hud-ability-description">{ability.description}</p>
          <span className="hud-ability-status">{abilityStatus}</span>
          <div
            className="ability-cooldown-track"
            role="progressbar"
            aria-label={text.abilityCooldown}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(abilityProgress * 100)}
          >
            <span style={{ width: `${abilityProgress * 100}%` }} />
          </div>
          {!isTitan && (
            <div className="hud-stamina">
              <div>
                <span>{text.stamina}</span>
                {metrics.sprinting && <strong>{text.sprinting}</strong>}
              </div>
              <div
                className="stamina-track"
                role="progressbar"
                aria-label={text.stamina}
                aria-valuemin={0}
                aria-valuemax={metrics.maxStamina}
                aria-valuenow={Math.round(metrics.stamina)}
              >
                <span
                  style={{
                    width: `${(metrics.stamina / metrics.maxStamina) * 100}%`,
                  }}
                />
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
