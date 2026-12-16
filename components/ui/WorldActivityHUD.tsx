"use client";

import { useSyncExternalStore } from "react";
import { getNPCProfile } from "../../systems/NPCConfig";
import { getMessages, type Language } from "../../systems/Localization";
import {
  riverBoats,
  type RiverEvacuationStatus,
} from "../../systems/WaterEnvironmentConfig";
import { formatKeyBinding } from "../../systems/KeyBindings";
import {
  getWallGateStatesSnapshot,
  requestWallGateOperation,
  subscribeToWallGates,
  wallGateProfiles,
} from "../../systems/WallGateSystem";

type Props = {
  nearbyNpcId: string | null;
  dialogueNpcId: string | null;
  nearbyBoatId: string | null;
  boardedBoatId: string | null;
  boatWait: boolean;
  interactionKey: string;
  evacuationStatus: RiverEvacuationStatus;
  evacuationProgress: number;
  evacuationGoal: number;
  language: Language;
  onCloseDialogue: () => void;
  onStartEvacuation: () => void;
};

export default function WorldActivityHUD({
  nearbyNpcId,
  dialogueNpcId,
  nearbyBoatId,
  boardedBoatId,
  boatWait,
  interactionKey,
  evacuationStatus,
  evacuationProgress,
  evacuationGoal,
  language,
  onCloseDialogue,
  onStartEvacuation,
}: Props) {
  const text = getMessages(language).hud;
  const gateStates = useSyncExternalStore(
    subscribeToWallGates,
    getWallGateStatesSnapshot,
    getWallGateStatesSnapshot,
  );
  const nearbyNpc = nearbyNpcId ? getNPCProfile(nearbyNpcId) : null;
  const dialogueNpc = dialogueNpcId ? getNPCProfile(dialogueNpcId) : null;
  const dialogueGateState =
    dialogueNpc?.gateId ? gateStates[dialogueNpc.gateId] : null;
  const activeGate = wallGateProfiles.find((gate) =>
    ["GUARD_APPROACHING", "LEVER_ACTIVATING", "OPENING", "CLOSING"].includes(
      gateStates[gate.id].status,
    ),
  );
  const gateStatusText = (status: string) => {
    switch (status) {
      case "GUARD_APPROACHING":
        return text.gateGuardApproaching;
      case "LEVER_ACTIVATING":
        return text.gateLeverActivating;
      case "OPENING":
        return text.gateOpening;
      case "OPEN":
        return text.gateOpen;
      case "CLOSING":
        return text.gateClosing;
      default:
        return text.gateClosed;
    }
  };
  const nearbyBoat = nearbyBoatId
    ? riverBoats.find((boat) => boat.id === nearbyBoatId)
    : null;
  const evacuationMessage =
    evacuationStatus === "active"
      ? text.evacuationActive
      : evacuationStatus === "ready"
        ? text.evacuationReady
        : evacuationStatus === "aboard"
          ? text.evacuationRide
          : evacuationStatus === "complete"
            ? text.evacuationComplete
            : null;

  return (
    <aside className="world-activity-overlay" aria-live="polite">
      {nearbyNpc && !dialogueNpc && (
        <div className="world-activity-prompt">
          <kbd>{formatKeyBinding(interactionKey)}</kbd>
          <span>
            {text.interactHint} <strong>{nearbyNpc.name}</strong>
          </span>
        </div>
      )}

      {boardedBoatId || nearbyBoat ? (
        <div className="world-activity-prompt">
          <kbd>R</kbd>
          <span>
            {boardedBoatId
              ? text.boatLeaveHint
              : `${text.boatBoardHint} · ${nearbyBoat?.name}`}
          </span>
        </div>
      ) : null}

      {boatWait && (
        <div className="world-activity-prompt">{text.boatWait}</div>
      )}

      {activeGate && (
        <section className="world-activity-event" aria-live="polite">
          <strong>{activeGate.name}</strong>
          <span>{gateStatusText(gateStates[activeGate.id].status)}</span>
        </section>
      )}

      {evacuationMessage && (
        <section className="world-activity-event" aria-live="polite">
          <strong>{text.riverEvacuation}</strong>
          <span>{evacuationMessage}</span>
          {(evacuationStatus === "active" ||
            evacuationStatus === "ready") && (
            <small>
              {text.evacuationProgress}: {evacuationProgress}/{evacuationGoal}
            </small>
          )}
        </section>
      )}

      {dialogueNpc && (
        <section
          className="world-activity-dialogue"
          role="dialog"
          aria-label={dialogueNpc.name}
        >
          <p className="world-activity-speaker">
            {dialogueNpc.name}
            <span>{dialogueNpc.category}</span>
          </p>
          <p>{dialogueNpc.dialogue[language]}</p>
          {dialogueNpc.gateId && dialogueGateState && (
            <div className="gate-dialogue-status">
              <span>{gateStatusText(dialogueGateState.status)}</span>
              {(dialogueGateState.status === "CLOSED" ||
                dialogueGateState.status === "OPEN") && (
                <button
                  type="button"
                  onClick={() => {
                    if (dialogueNpc.gateId) {
                      requestWallGateOperation(dialogueNpc.gateId);
                    }
                    onCloseDialogue();
                  }}
                >
                  {dialogueGateState.status === "OPEN"
                    ? text.closeGate
                    : text.openGate}
                </button>
              )}
            </div>
          )}
          {dialogueNpc.id === "oren" && evacuationStatus === "inactive" && (
            <button type="button" onClick={onStartEvacuation}>
              {text.startEvacuation}
            </button>
          )}
          <button type="button" onClick={onCloseDialogue}>
            {text.closeDialogue}
          </button>
        </section>
      )}
    </aside>
  );
}
