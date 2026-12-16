export type SettlementStyle = "middle" | "outer";

export type SettlementSite = {
  id: string;
  name: string;
  center: readonly [number, number];
  radius: number;
  style: SettlementStyle;
};

export type FarmFieldSite = {
  id: string;
  center: readonly [number, number];
  width: number;
  depth: number;
  rotation: number;
};

export const middleSettlements: readonly SettlementSite[] = [
  {
    id: "crossway",
    name: "Crossway",
    center: [-130, -38],
    radius: 2,
    style: "middle",
  },
  {
    id: "eastbank",
    name: "Eastbank",
    center: [122, -58],
    radius: 2,
    style: "middle",
  },
  {
    id: "southcourt",
    name: "Southcourt",
    center: [24, 145],
    radius: 2,
    style: "middle",
  },
];

export const outerSettlements: readonly SettlementSite[] = [
  {
    id: "westmere",
    name: "Westmere",
    center: [-164, -65],
    radius: 1,
    style: "outer",
  },
  {
    id: "millstead",
    name: "Millstead",
    center: [164, -65],
    radius: 1,
    style: "outer",
  },
  {
    id: "lowfield",
    name: "Lowfield",
    center: [-118, 155],
    radius: 1,
    style: "outer",
  },
  {
    id: "brookhollow",
    name: "Brookhollow",
    center: [122, 155],
    radius: 1,
    style: "outer",
  },
  {
    id: "southmead",
    name: "Southmead",
    center: [0, -198],
    radius: 1,
    style: "outer",
  },
];

export const farmFields: readonly FarmFieldSite[] = [
  {
    id: "west-crops",
    center: [-205, 5],
    width: 26,
    depth: 19,
    rotation: 0.18,
  },
  {
    id: "west-south-crops",
    center: [-170, -108],
    width: 31,
    depth: 21,
    rotation: -0.5,
  },
  {
    id: "northwest-crops",
    center: [-75, 194],
    width: 28,
    depth: 18,
    rotation: 0.55,
  },
  {
    id: "southwest-crops",
    center: [-75, -195],
    width: 25,
    depth: 18,
    rotation: -0.3,
  },
];

export const districtSites = [...middleSettlements, ...outerSettlements];
