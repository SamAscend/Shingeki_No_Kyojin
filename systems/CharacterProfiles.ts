export type CharacterId =
  | "tarin"
  | "rhea"
  | "bram"
  | "kael"
  | "mira"
  | "orin"
  | "sena"
  | "dax"
  | "yara";
export type TransformationEffect = "spark" | "surge" | "shockwave";
export type CharacterRating = "Low" | "Medium" | "High";

type CharacterVisual = {
  build: "balanced" | "agile" | "heavy";
  hairStyle: "swept" | "short" | "tied-back";
  jacket: string;
  trim: string;
  pants: string;
  skin: string;
  hair: string;
  cape: string;
  metal: string;
};

export type CharacterProfile = {
  id: CharacterId;
  name: string;
  title: string;
  description: string;
  modelPath: string | null;
  modelScale: number;
  modelRotationY: number;
  movementStyle: string;
  agility: CharacterRating;
  durability: CharacterRating;
  visual: CharacterVisual;
  humanMovementMultiplier: number;
  sprintMultiplier: number;
};

export const characterProfiles: readonly CharacterProfile[] = [
  {
    id: "tarin",
    name: "Tarin Vale",
    title: "The Trailblazer",
    description: "A balanced scout trained for precise aerial traversal.",
    modelPath: null,
    modelScale: 1.9,
    modelRotationY: 0,
    movementStyle: "Balanced",
    agility: "Medium",
    durability: "Medium",
    visual: {
      build: "balanced",
      hairStyle: "swept",
      jacket: "#536e5d",
      trim: "#c5a36d",
      pants: "#343d3a",
      skin: "#d4aa8d",
      hair: "#704d3b",
      cape: "#795c3f",
      metal: "#b2a27e",
    },
    humanMovementMultiplier: 1,
    sprintMultiplier: 1.65,
  },
  {
    id: "rhea",
    name: "Rhea Sol",
    title: "The Windrunner",
    description: "A nimble scout with quick acceleration and aerial control.",
    modelPath: null,
    modelScale: 1.9,
    modelRotationY: 0,
    movementStyle: "Fast",
    agility: "High",
    durability: "Low",
    visual: {
      build: "agile",
      hairStyle: "short",
      jacket: "#385b68",
      trim: "#95c0c3",
      pants: "#303b4b",
      skin: "#e0b69d",
      hair: "#403734",
      cape: "#648b92",
      metal: "#a7bdc0",
    },
    humanMovementMultiplier: 1.12,
    sprintMultiplier: 1.8,
  },
  {
    id: "bram",
    name: "Bram Korr",
    title: "The Bulwark",
    description: "A sturdy scout who can assume a massive guardian form.",
    modelPath: null,
    modelScale: 1.9,
    modelRotationY: 0,
    movementStyle: "Heavy",
    agility: "Low",
    durability: "High",
    visual: {
      build: "heavy",
      hairStyle: "tied-back",
      jacket: "#775144",
      trim: "#c28d61",
      pants: "#464047",
      skin: "#c99475",
      hair: "#49342d",
      cape: "#573d37",
      metal: "#b68055",
    },
    humanMovementMultiplier: 0.94,
    sprintMultiplier: 1.55,
  },
  {
    id: "kael",
    name: "Kael Rook",
    title: "The Farstriker",
    description: "A patient marksman with a calm eye and a measured pace.",
    modelPath: null,
    modelScale: 1.9,
    modelRotationY: 0,
    movementStyle: "Steady",
    agility: "Medium",
    durability: "Medium",
    visual: {
      build: "balanced",
      hairStyle: "short",
      jacket: "#765b3e",
      trim: "#dfbc79",
      pants: "#3d3c37",
      skin: "#c99778",
      hair: "#302c2a",
      cape: "#70513c",
      metal: "#c8ac73",
    },
    humanMovementMultiplier: 0.98,
    sprintMultiplier: 1.62,
  },
  {
    id: "mira",
    name: "Mira Fen",
    title: "The Resonant",
    description: "A quick-footed pathfinder whose timing unsettles a crowd.",
    modelPath: null,
    modelScale: 1.9,
    modelRotationY: 0,
    movementStyle: "Agile",
    agility: "High",
    durability: "Low",
    visual: {
      build: "agile",
      hairStyle: "tied-back",
      jacket: "#6b4d70",
      trim: "#d2a6d4",
      pants: "#373442",
      skin: "#dfb39b",
      hair: "#3b2b3c",
      cape: "#805e82",
      metal: "#c6a9c5",
    },
    humanMovementMultiplier: 1.08,
    sprintMultiplier: 1.75,
  },
  {
    id: "orin",
    name: "Orin Pike",
    title: "The Longstride",
    description: "A tireless trail runner built for a decisive forward charge.",
    modelPath: null,
    modelScale: 1.9,
    modelRotationY: 0,
    movementStyle: "Charging",
    agility: "Medium",
    durability: "High",
    visual: {
      build: "heavy",
      hairStyle: "swept",
      jacket: "#486c54",
      trim: "#b7c77a",
      pants: "#343f37",
      skin: "#c99778",
      hair: "#433932",
      cape: "#587343",
      metal: "#9cb08b",
    },
    humanMovementMultiplier: 1.02,
    sprintMultiplier: 1.68,
  },
  {
    id: "sena",
    name: "Sena Voss",
    title: "The Lifekeeper",
    description: "A steady field medic who keeps moving when others tire.",
    modelPath: null,
    modelScale: 1.9,
    modelRotationY: 0,
    movementStyle: "Resilient",
    agility: "Medium",
    durability: "High",
    visual: {
      build: "balanced",
      hairStyle: "tied-back",
      jacket: "#76514e",
      trim: "#d9a985",
      pants: "#3d3b3e",
      skin: "#e1b99d",
      hair: "#4c3538",
      cape: "#865f59",
      metal: "#c9a98c",
    },
    humanMovementMultiplier: 1,
    sprintMultiplier: 1.7,
  },
  {
    id: "dax",
    name: "Dax Rowan",
    title: "The Glasswright",
    description: "A deliberate defender who turns careful timing into cover.",
    modelPath: null,
    modelScale: 1.9,
    modelRotationY: 0,
    movementStyle: "Defensive",
    agility: "Low",
    durability: "High",
    visual: {
      build: "heavy",
      hairStyle: "short",
      jacket: "#3f596d",
      trim: "#a6d1d0",
      pants: "#343a43",
      skin: "#d0a587",
      hair: "#343942",
      cape: "#527488",
      metal: "#a8c8cf",
    },
    humanMovementMultiplier: 0.96,
    sprintMultiplier: 1.6,
  },
  {
    id: "yara",
    name: "Yara Quill",
    title: "The Wayfinder",
    description: "A resourceful scout who draws danger away from the group.",
    modelPath: null,
    modelScale: 1.9,
    modelRotationY: 0,
    movementStyle: "Quick",
    agility: "High",
    durability: "Medium",
    visual: {
      build: "agile",
      hairStyle: "swept",
      jacket: "#796246",
      trim: "#d8c28c",
      pants: "#3d3d36",
      skin: "#d9aa8a",
      hair: "#403126",
      cape: "#92774f",
      metal: "#c2b285",
    },
    humanMovementMultiplier: 1.06,
    sprintMultiplier: 1.74,
  },
];

export function getCharacterProfile(id: CharacterId) {
  const profile = characterProfiles.find((entry) => entry.id === id);
  if (!profile) throw new Error(`Unknown character profile: ${id}`);
  return profile;
}
