export type WallGateId = "inner" | "middle" | "outer";
export type WallGateStatus =
  | "CLOSED"
  | "GUARD_APPROACHING"
  | "LEVER_ACTIVATING"
  | "OPENING"
  | "OPEN"
  | "CLOSING";
export type WallGateAction = "open" | "close";

export type WallGateProfile = {
  id: WallGateId;
  name: string;
  district: string;
  radius: number;
  height: number;
  color: string;
  gateWidth: number;
  doorHeight: number;
  guardId: string;
  guardPosition: readonly [number, number, number];
  leverPosition: readonly [number, number, number];
};

export type WallGateState = {
  status: WallGateStatus;
  action: WallGateAction;
  openFraction: number;
};

export const wallGateProfiles: readonly WallGateProfile[] = [
  {
    id: "inner",
    name: "Inner Wall",
    district: "Highcourt",
    radius: 110,
    height: 22,
    color: "#928875",
    gateWidth: 22,
    doorHeight: 18,
    guardId: "inner-gate-guard",
    guardPosition: [-14, 0, 105],
    leverPosition: [-18, 0, 106],
  },
  {
    id: "middle",
    name: "Middle Wall",
    district: "Crossway",
    radius: 170,
    height: 29,
    color: "#837b69",
    gateWidth: 22,
    doorHeight: 18,
    guardId: "middle-gate-guard",
    guardPosition: [-14, 0, 165],
    leverPosition: [-18, 0, 166],
  },
  {
    id: "outer",
    name: "Outer Wall",
    district: "Greenmarch",
    radius: 232,
    height: 36,
    color: "#716d60",
    gateWidth: 22,
    doorHeight: 18,
    guardId: "outer-gate-guard",
    guardPosition: [-14, 0, 227],
    leverPosition: [-18, 0, 228],
  },
];

const profilesById = new Map(
  wallGateProfiles.map((profile) => [profile.id, profile]),
);
const listenersById = new Map<WallGateId, Set<() => void>>();
const allListeners = new Set<() => void>();

function createClosedStates(): Record<WallGateId, WallGateState> {
  return {
    inner: { status: "CLOSED", action: "open", openFraction: 0 },
    middle: { status: "CLOSED", action: "open", openFraction: 0 },
    outer: { status: "CLOSED", action: "open", openFraction: 0 },
  };
}

let gateStates = createClosedStates();

export function getWallGateProfile(id: WallGateId): WallGateProfile {
  const profile = profilesById.get(id);
  if (!profile) throw new Error(`Unknown wall gate: ${id}`);
  return profile;
}

export function getWallGateState(id: WallGateId): WallGateState {
  return gateStates[id];
}

export function getWallGateStatesSnapshot() {
  return gateStates;
}

export function subscribeToWallGate(
  id: WallGateId,
  listener: () => void,
) {
  let listeners = listenersById.get(id);
  if (!listeners) {
    listeners = new Set();
    listenersById.set(id, listeners);
  }
  listeners.add(listener);
  return () => listeners?.delete(listener);
}

export function subscribeToWallGates(listener: () => void) {
  allListeners.add(listener);
  return () => allListeners.delete(listener);
}

function notifyGateChange(id: WallGateId) {
  listenersById.get(id)?.forEach((listener) => listener());
  allListeners.forEach((listener) => listener());
}

export function setWallGateStatus(id: WallGateId, status: WallGateStatus) {
  gateStates = {
    ...gateStates,
    [id]: { ...gateStates[id], status },
  };
  notifyGateChange(id);
}

export function setWallGateOpenFraction(id: WallGateId, fraction: number) {
  gateStates[id].openFraction = Math.max(0, Math.min(1, fraction));
}

export function requestWallGateOperation(id: WallGateId) {
  const current = gateStates[id];
  const action =
    current.status === "CLOSED"
      ? "open"
      : current.status === "OPEN"
        ? "close"
        : null;
  if (!action) return false;

  gateStates = {
    ...gateStates,
    [id]: {
      ...current,
      action,
      status: "GUARD_APPROACHING",
    },
  };
  notifyGateChange(id);
  return true;
}

export function isWallGatePassable(
  id: WallGateId,
  playerBottom: number,
  playerHeight: number,
) {
  const profile = getWallGateProfile(id);
  const state = gateStates[id];
  const clearanceHeight = state.openFraction * (profile.height + 2);
  return (
    playerBottom + playerHeight <= clearanceHeight ||
    playerBottom >= clearanceHeight + profile.doorHeight
  );
}

export function resetWallGates() {
  gateStates = createClosedStates();
  wallGateProfiles.forEach((profile) => notifyGateChange(profile.id));
}
