export type CharacterId = "tarin" | "rhea" | "bram";
export type AbilityEffect = "spark" | "surge" | "shockwave";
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
  assetPath: string;
  modelScale: number;
  modelRotationY: number;
  movementStyle: string;
  agility: CharacterRating;
  durability: CharacterRating;
  visual: CharacterVisual;
  abilityName: string;
  abilityDescription: string;
  ability: "shift" | "agility" | "tornado";
  effect: AbilityEffect;
  formScale: number;
  movementMultiplier: number;
  formMovementMultiplier: number;
  agilityMultiplier: number;
  abilityDuration: number;
  abilityCooldown: number;
};

const originalCharacterHeight = 2.254;

export const characterProfiles: readonly CharacterProfile[] = [
  {
    id: "tarin",
    name: "Tarin Vale",
    title: "The Trailblazer",
    description: "A balanced scout trained for precise aerial traversal.",
    modelPath: null,
    assetPath: "/assets/characters/tarin/tarin.glb",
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
    abilityName: "Stormbound Form",
    abilityDescription: "Grows just above the district walls, but moves more slowly.",
    ability: "shift",
    effect: "spark",
    formScale: 15 / originalCharacterHeight,
    movementMultiplier: 1,
    formMovementMultiplier: 0.78,
    agilityMultiplier: 1,
    abilityDuration: 0,
    abilityCooldown: 0,
  },
  {
    id: "rhea",
    name: "Rhea Sol",
    title: "The Windrunner",
    description: "A nimble scout with quick acceleration and aerial control.",
    modelPath: null,
    assetPath: "/assets/characters/rhea/rhea.glb",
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
    abilityName: "Tempest Vortex",
    abilityDescription: "Summons a powerful tornado that scatters the surrounding area.",
    ability: "tornado",
    effect: "surge",
    formScale: 1,
    movementMultiplier: 1.16,
    formMovementMultiplier: 1,
    agilityMultiplier: 1.55,
    abilityDuration: 6,
    abilityCooldown: 9,
  },
  {
    id: "bram",
    name: "Bram Korr",
    title: "The Bulwark",
    description: "A sturdy scout who can assume a massive guardian form.",
    modelPath: null,
    assetPath: "/assets/characters/bram/bram.glb",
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
    abilityName: "Colossus Form",
    abilityDescription: "Grows just above the district walls with slower movement.",
    ability: "shift",
    effect: "shockwave",
    formScale: 20.5,
    movementMultiplier: 0.92,
    formMovementMultiplier: 0.58,
    agilityMultiplier: 1,
    abilityDuration: 0,
    abilityCooldown: 0,
  },
];

export function getCharacterProfile(id: CharacterId) {
  const profile = characterProfiles.find((entry) => entry.id === id);
  if (!profile) throw new Error(`Unknown character profile: ${id}`);
  return profile;
}
