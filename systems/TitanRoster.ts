import type {
  CharacterId,
  TransformationEffect,
} from "./CharacterProfiles";

export type TitanMovementType =
  | "balanced"
  | "agile"
  | "heavy"
  | "ranged"
  | "quadruped"
  | "resilient"
  | "plated"
  | "quick";

export type TitanAbilityEffect =
  | "melee-boost"
  | "area-knockback"
  | "fortify"
  | "projectile"
  | "stun-wave"
  | "charge"
  | "heal"
  | "speed-boost"
  | "special-form";

export type TitanAbilityVisualEffect =
  | "surge"
  | "gale-ring"
  | "stone-aura"
  | "flare-projectile"
  | "resonance-wave"
  | "charge-trail"
  | "healing-pulse"
  | "echo-beacon"
  | "prism-aura";

export type TitanAbilityProfile = {
  id:
    | "breaker-rush"
    | "gale-ring"
    | "granite-guard"
    | "flare-lance"
    | "sonic-stagger"
    | "wild-charge"
    | "vital-recall"
    | "echo-step"
    | "prism-ascendance";
  name: string;
  description: string;
  effect: TitanAbilityEffect;
  visualEffect: TitanAbilityVisualEffect;
  cooldown: number;
  duration: number;
  radius: number;
  damage: number;
  color: string;
};

export type TitanSpecialForm = {
  name: string;
  referenceHeight: number;
  displayHeight: number;
  modelSourceHeight: number;
  modelScale: number;
  cameraDistanceFactor: number;
  collisionRadiusMultiplier: number;
};

export type TitanProfile = {
  id: CharacterId;
  name: string;
  referenceHeight: number;
  displayHeight: number;
  modelSourceHeight: number;
  modelScale: number;
  cameraDistanceFactor: number;
  collisionRadiusMultiplier: number;
  lodDistance: number;
  health: number;
  speed: number;
  strength: number;
  defense: number;
  modelPath: string | null;
  transformationAnimation: TransformationEffect;
  movementType: TitanMovementType;
  ability: TitanAbilityProfile;
  specialForm?: TitanSpecialForm;
  canJump: boolean;
  colors: {
    skin: string;
    shadow: string;
    hair: string;
    accent: string;
  };
};

type TitanProfileConfig = Omit<TitanProfile, "modelScale">;

function createTitanProfile(config: TitanProfileConfig): TitanProfile {
  return {
    ...config,
    modelScale: config.displayHeight / config.modelSourceHeight,
  };
}

function createSpecialForm(
  config: Omit<TitanSpecialForm, "modelScale">,
): TitanSpecialForm {
  return {
    ...config,
    modelScale: config.displayHeight / config.modelSourceHeight,
  };
}

export const titanProfiles: readonly TitanProfile[] = [
  createTitanProfile({
    id: "tarin",
    name: "Stormbound Titan",
    referenceHeight: 15,
    displayHeight: 15,
    modelSourceHeight: 2.22,
    cameraDistanceFactor: 0.88,
    collisionRadiusMultiplier: 1.9,
    lodDistance: 14,
    health: 1000,
    speed: 5.2,
    strength: 7,
    defense: 5,
    modelPath: null,
    transformationAnimation: "spark",
    movementType: "balanced",
    ability: {
      id: "breaker-rush",
      name: "Breaker Rush",
      description: "Boosts close-range attack power for a short time.",
      effect: "melee-boost",
      visualEffect: "surge",
      cooldown: 18,
      duration: 7,
      radius: 0,
      damage: 0,
      color: "#e5aa65",
    },
    canJump: true,
    colors: {
      skin: "#a9674d",
      shadow: "#60423c",
      hair: "#43332e",
      accent: "#d8aa70",
    },
  }),
  createTitanProfile({
    id: "rhea",
    name: "Tempest Titan",
    referenceHeight: 14,
    displayHeight: 14,
    modelSourceHeight: 2.18,
    cameraDistanceFactor: 0.9,
    collisionRadiusMultiplier: 1.7,
    lodDistance: 13,
    health: 820,
    speed: 7,
    strength: 5,
    defense: 4,
    modelPath: null,
    transformationAnimation: "surge",
    movementType: "agile",
    ability: {
      id: "gale-ring",
      name: "Gale Ring",
      description: "Sends a sweeping gust through the nearby area.",
      effect: "area-knockback",
      visualEffect: "gale-ring",
      cooldown: 22,
      duration: 1,
      radius: 22,
      damage: 95,
      color: "#8ed9dd",
    },
    canJump: true,
    colors: {
      skin: "#788f8b",
      shadow: "#3e595b",
      hair: "#28383b",
      accent: "#b1d5cc",
    },
  }),
  createTitanProfile({
    id: "bram",
    name: "Bulwark Titan",
    referenceHeight: 60,
    displayHeight: 60,
    modelSourceHeight: 2.3,
    cameraDistanceFactor: 1.05,
    collisionRadiusMultiplier: 1.5,
    lodDistance: 17,
    health: 1400,
    speed: 3.2,
    strength: 10,
    defense: 10,
    modelPath: null,
    transformationAnimation: "shockwave",
    movementType: "heavy",
    ability: {
      id: "granite-guard",
      name: "Granite Guard",
      description: "Reduces incoming damage for a limited duration.",
      effect: "fortify",
      visualEffect: "stone-aura",
      cooldown: 24,
      duration: 8,
      radius: 0,
      damage: 0,
      color: "#cf9873",
    },
    canJump: false,
    colors: {
      skin: "#8a5948",
      shadow: "#4b3637",
      hair: "#332d30",
      accent: "#c99263",
    },
  }),
  createTitanProfile({
    id: "kael",
    name: "Sunspike Titan",
    referenceHeight: 17,
    displayHeight: 17,
    modelSourceHeight: 2.24,
    cameraDistanceFactor: 0.95,
    collisionRadiusMultiplier: 1.95,
    lodDistance: 15,
    health: 940,
    speed: 5.6,
    strength: 8,
    defense: 5,
    modelPath: null,
    transformationAnimation: "spark",
    movementType: "ranged",
    ability: {
      id: "flare-lance",
      name: "Flare Lance",
      description: "Fires a focused energy lance at a distant target.",
      effect: "projectile",
      visualEffect: "flare-projectile",
      cooldown: 16,
      duration: 0.8,
      radius: 48,
      damage: 260,
      color: "#ffd36b",
    },
    canJump: true,
    colors: {
      skin: "#b7794d",
      shadow: "#674435",
      hair: "#49332a",
      accent: "#ffd36b",
    },
  }),
  createTitanProfile({
    id: "mira",
    name: "Resonant Titan",
    referenceHeight: 5,
    displayHeight: 5,
    modelSourceHeight: 2.18,
    cameraDistanceFactor: 0.86,
    collisionRadiusMultiplier: 1.7,
    lodDistance: 12,
    health: 790,
    speed: 6.2,
    strength: 5,
    defense: 4,
    modelPath: null,
    transformationAnimation: "surge",
    movementType: "agile",
    ability: {
      id: "sonic-stagger",
      name: "Sonic Stagger",
      description: "Disrupts nearby foes, briefly interrupting their attacks.",
      effect: "stun-wave",
      visualEffect: "resonance-wave",
      cooldown: 21,
      duration: 2.5,
      radius: 18,
      damage: 55,
      color: "#cf9bea",
    },
    canJump: true,
    colors: {
      skin: "#a98296",
      shadow: "#5c435c",
      hair: "#35283c",
      accent: "#d7a9e3",
    },
  }),
  createTitanProfile({
    id: "orin",
    name: "Thundertread Titan",
    referenceHeight: 4,
    displayHeight: 4,
    modelSourceHeight: 2.05,
    cameraDistanceFactor: 1,
    collisionRadiusMultiplier: 2.2,
    lodDistance: 16,
    health: 1180,
    speed: 4.8,
    strength: 8,
    defense: 7,
    modelPath: null,
    transformationAnimation: "shockwave",
    movementType: "quadruped",
    ability: {
      id: "wild-charge",
      name: "Wild Charge",
      description: "Surges forward with increased speed and impact.",
      effect: "charge",
      visualEffect: "charge-trail",
      cooldown: 20,
      duration: 5,
      radius: 14,
      damage: 180,
      color: "#b5d77b",
    },
    canJump: false,
    colors: {
      skin: "#708b58",
      shadow: "#3b503d",
      hair: "#333b2d",
      accent: "#c4d985",
    },
  }),
  createTitanProfile({
    id: "sena",
    name: "Lifebloom Titan",
    referenceHeight: 15,
    displayHeight: 15,
    modelSourceHeight: 2.21,
    cameraDistanceFactor: 0.9,
    collisionRadiusMultiplier: 1.9,
    lodDistance: 13,
    health: 960,
    speed: 5.4,
    strength: 6,
    defense: 6,
    modelPath: null,
    transformationAnimation: "spark",
    movementType: "resilient",
    ability: {
      id: "vital-recall",
      name: "Vital Recall",
      description: "Restores a portion of Titan form health.",
      effect: "heal",
      visualEffect: "healing-pulse",
      cooldown: 28,
      duration: 0,
      radius: 0,
      damage: 0,
      color: "#a5dc8c",
    },
    canJump: true,
    colors: {
      skin: "#9b785e",
      shadow: "#55453a",
      hair: "#443734",
      accent: "#a5dc8c",
    },
  }),
  createTitanProfile({
    id: "dax",
    name: "Prism Titan",
    referenceHeight: 15,
    displayHeight: 15,
    modelSourceHeight: 2.3,
    cameraDistanceFactor: 1.02,
    collisionRadiusMultiplier: 2.3,
    lodDistance: 16,
    health: 1080,
    speed: 4.8,
    strength: 7,
    defense: 8,
    modelPath: null,
    transformationAnimation: "shockwave",
    movementType: "plated",
    ability: {
      id: "prism-ascendance",
      name: "Prism Ascendance",
      description: "Temporarily expands into a towering reinforced form.",
      effect: "special-form",
      visualEffect: "prism-aura",
      cooldown: 28,
      duration: 9,
      radius: 0,
      damage: 0,
      color: "#8cd9e6",
    },
    specialForm: createSpecialForm({
      name: "Prism Ascendant",
      referenceHeight: 23,
      displayHeight: 23,
      modelSourceHeight: 2.3,
      cameraDistanceFactor: 1.12,
      collisionRadiusMultiplier: 2.65,
    }),
    canJump: false,
    colors: {
      skin: "#66848c",
      shadow: "#394c57",
      hair: "#2d3740",
      accent: "#9be1e6",
    },
  }),
  createTitanProfile({
    id: "yara",
    name: "Echo Titan",
    referenceHeight: 250,
    displayHeight: 250,
    modelSourceHeight: 2.18,
    cameraDistanceFactor: 0.85,
    collisionRadiusMultiplier: 1.7,
    lodDistance: 12,
    health: 760,
    speed: 6.5,
    strength: 5,
    defense: 3,
    modelPath: null,
    transformationAnimation: "surge",
    movementType: "quick",
    ability: {
      id: "echo-step",
      name: "Echo Step",
      description: "Uses an echo pulse to accelerate movement for a short time.",
      effect: "speed-boost",
      visualEffect: "echo-beacon",
      cooldown: 19,
      duration: 7,
      radius: 0,
      damage: 0,
      color: "#e9c779",
    },
    canJump: true,
    colors: {
      skin: "#ad8d65",
      shadow: "#5f4d3d",
      hair: "#43352e",
      accent: "#ebcf8a",
    },
  }),
];

export function getTitanProfile(id: CharacterId) {
  const profile = titanProfiles.find((entry) => entry.id === id);
  if (!profile) throw new Error(`Unknown Titan profile: ${id}`);
  return profile;
}

export const humanHeight = 2.254;
export const transformationDuration = 1.15;
export const transformationCooldown = 3;
