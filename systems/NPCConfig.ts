import {
  wallGateProfiles,
  type WallGateId,
} from "./WallGateSystem";

export type NPCCategory = "civilian" | "soldier" | "scout";
export type NPCFaction = "civilians" | "garrison" | "scouts";

export type NPCProfile = {
  id: string;
  name: string;
  category: NPCCategory;
  faction: NPCFaction;
  position: readonly [number, number, number];
  patrolRadius: number;
  phase: number;
  gateId?: WallGateId;
  clothing: string;
  accent: string;
  dialogue: {
    en: string;
    id: string;
  };
};

const residentNPCProfiles: readonly NPCProfile[] = [
  {
    id: "mara",
    name: "Mara",
    category: "civilian",
    faction: "civilians",
    position: [-7, 0, 12],
    patrolRadius: 2.2,
    phase: 0.4,
    clothing: "#9b765b",
    accent: "#d5b879",
    dialogue: {
      en: "The north avenue has been restless lately. Keep an eye out for the scouts.",
      id: "Jalan utara terasa tidak tenang belakangan ini. Tolong perhatikan para pengintai.",
    },
  },
  {
    id: "oren",
    name: "Oren",
    category: "soldier",
    faction: "garrison",
    position: [-9, 0, 96],
    patrolRadius: 1.8,
    phase: 1.8,
    clothing: "#596b5a",
    accent: "#b59b66",
    dialogue: {
      en: "We are evacuating civilians to North Harbor. Board the marked ferry and escort them to safety.",
      id: "Kami mengevakuasi warga ke Pelabuhan Utara. Naiki feri evakuasi dan kawal mereka menuju tempat aman.",
    },
  },
  {
    id: "sella",
    name: "Sella",
    category: "scout",
    faction: "scouts",
    position: [7, 0, 34],
    patrolRadius: 4.2,
    phase: 2.6,
    clothing: "#4c665c",
    accent: "#c0aa76",
    dialogue: {
      en: "I marked a safe route through the district. Stay on the open avenues.",
      id: "Aku menandai jalur aman melewati distrik. Tetaplah di jalan yang terbuka.",
    },
  },
  {
    id: "tavi",
    name: "Tavi",
    category: "civilian",
    faction: "civilians",
    position: [-7, 0, 32],
    patrolRadius: 2.5,
    phase: 3.1,
    clothing: "#766b83",
    accent: "#c68f69",
    dialogue: {
      en: "The market is quieter than usual. I hope the guards can keep everyone safe.",
      id: "Pasar lebih sepi dari biasanya. Semoga para penjaga bisa melindungi semua orang.",
    },
  },
  {
    id: "bren",
    name: "Bren",
    category: "soldier",
    faction: "garrison",
    position: [7, 0, 49],
    patrolRadius: 3.3,
    phase: 4.2,
    clothing: "#596b5a",
    accent: "#b59b66",
    dialogue: {
      en: "We need supplies at the western post. The roads are still passable for now.",
      id: "Pos barat membutuhkan persediaan. Untuk saat ini jalannya masih bisa dilewati.",
    },
  },
  {
    id: "niko",
    name: "Niko",
    category: "civilian",
    faction: "civilians",
    position: [-7, 0, 50],
    patrolRadius: 2.4,
    phase: 5.3,
    clothing: "#6d7b87",
    accent: "#d1b276",
    dialogue: {
      en: "Have you spoken with the scouts? They know what is happening beyond the walls.",
      id: "Kamu sudah bicara dengan para pengintai? Mereka tahu keadaan di luar tembok.",
    },
  },
  {
    id: "lyra",
    name: "Lyra",
    category: "scout",
    faction: "scouts",
    position: [-7, 0, 72],
    patrolRadius: 4.5,
    phase: 6.1,
    clothing: "#4c665c",
    accent: "#c0aa76",
    dialogue: {
      en: "The outer road is a good place to train, but do not wander too far alone.",
      id: "Jalan luar cocok untuk berlatih, tetapi jangan berjalan terlalu jauh sendirian.",
    },
  },
  {
    id: "pax",
    name: "Pax",
    category: "civilian",
    faction: "civilians",
    position: [-7, 0, 66],
    patrolRadius: 2.1,
    phase: 7.4,
    clothing: "#8a665b",
    accent: "#c6aa75",
    dialogue: {
      en: "If you are heading out, please help keep the district safe on your return.",
      id: "Jika kamu akan pergi, tolong bantu jaga distrik tetap aman saat kembali.",
    },
  },
];

export const npcProfiles: readonly NPCProfile[] = [
  ...residentNPCProfiles,
  ...wallGateProfiles.map((gate, index): NPCProfile => ({
    id: gate.guardId,
    name: `${gate.name} Guard`,
    category: "soldier",
    faction: "garrison",
    position: gate.guardPosition,
    patrolRadius: 0,
    phase: index * 1.7,
    gateId: gate.id,
    clothing: "#596b5a",
    accent: "#d0b06e",
    dialogue: {
      en: `I control access to the ${gate.name}. Request an opening or closing and I will operate the lever.`,
      id: `Saya menjaga akses ${gate.name}. Minta gerbang dibuka atau ditutup, lalu saya akan mengoperasikan tuas.`,
    },
  })),
];

export const maximumActiveNPCs = 8;
export const npcSpawnRadius = 96;
export const npcSpawnCheckInterval = 1;
export const npcInteractionRange = 4;
export const evacuationCivilianCount = npcProfiles.filter(
  (npc) => npc.category === "civilian",
).length;

export function getNPCProfile(id: string) {
  const profile = npcProfiles.find((entry) => entry.id === id);
  if (!profile) throw new Error(`Unknown NPC profile: ${id}`);
  return profile;
}
