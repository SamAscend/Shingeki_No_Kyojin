export type RiverWaypoint = {
  position: readonly [number, number, number];
  width: number;
  depth: number;
};

export type RiverDock = {
  id: string;
  name: string;
  position: readonly [number, number, number];
  landingSide: -1 | 1;
  rotation: number;
};

export type RiverBoatProfile = {
  id: string;
  name: string;
  startDockId: string;
  endDockId: string;
  startT: number;
  endT: number;
  speed: number;
  passengerCount: number;
  evacuationRoute: boolean;
};

export type RiverEvacuationStatus =
  | "inactive"
  | "active"
  | "ready"
  | "aboard"
  | "complete";

export const riverWaypoints: readonly RiverWaypoint[] = [
  { position: [100, 0, -190], width: 10, depth: 2.6 },
  { position: [143, 0, -160], width: 10, depth: 2.8 },
  { position: [178, 0, -120], width: 11, depth: 3 },
  { position: [206, 0, -60], width: 12, depth: 3.2 },
  { position: [215, 0, 0], width: 12, depth: 3.4 },
  { position: [206, 0, 60], width: 12, depth: 3.2 },
  { position: [178, 0, 120], width: 11, depth: 3 },
  { position: [143, 0, 160], width: 10, depth: 2.8 },
  { position: [100, 0, 190], width: 10, depth: 2.6 },
];

export const riverBankWidth = 5;
export const riverBridgeCrossings = [
  {
    centerX: 215,
    centerZ: 0,
    halfLength: 5.5,
    halfDeckWidth: 6.5,
    rampHalfWidth: 15,
    deckHeight: 2.9,
  },
] as const;

export const riverDocks: readonly RiverDock[] = [
  {
    id: "district-quay",
    name: "Crossway Quay",
    position: [167, 0, -111],
    landingSide: 1,
    rotation: 0.72,
  },
  {
    id: "north-harbor",
    name: "Eastbank Harbor",
    position: [194, 0, 55],
    landingSide: 1,
    rotation: -0.44,
  },
  {
    id: "forest-landing",
    name: "Greenmarch Landing",
    position: [118, 0, 163],
    landingSide: 1,
    rotation: -0.96,
  },
];

export const riverBoats: readonly RiverBoatProfile[] = [
  {
    id: "evacuation-ferry",
    name: "Evacuation Ferry",
    startDockId: "district-quay",
    endDockId: "north-harbor",
    startT: 0.22,
    endT: 0.63,
    speed: 8,
    passengerCount: 4,
    evacuationRoute: true,
  },
  {
    id: "forest-ferry",
    name: "Forest Ferry",
    startDockId: "north-harbor",
    endDockId: "forest-landing",
    startT: 0.63,
    endT: 0.93,
    speed: 7,
    passengerCount: 2,
    evacuationRoute: false,
  },
];

export const maximumActiveBoats = 2;
export const boatBoardingRange = 9;
export const boatDockingDuration = 4;
export const dockSurfaceHeight = 0.43;

export function getRiverDock(id: string) {
  const dock = riverDocks.find((entry) => entry.id === id);
  if (!dock) throw new Error(`Unknown river dock: ${id}`);
  return dock;
}

export function getRiverDockLandingPosition(
  dockId: string,
  offset = 1.5,
): [number, number, number] {
  const dock = getRiverDock(dockId);
  const localX = -dock.landingSide * offset;
  return [
    dock.position[0] + localX * Math.cos(dock.rotation),
    dockSurfaceHeight,
    dock.position[2] - localX * Math.sin(dock.rotation),
  ];
}

export function getRiverDockBoatPosition(dockId: string): [number, number, number] {
  const dock = getRiverDock(dockId);
  const localX = dock.landingSide * 12;
  return [
    dock.position[0] + localX * Math.cos(dock.rotation),
    0.04,
    dock.position[2] - localX * Math.sin(dock.rotation),
  ];
}
