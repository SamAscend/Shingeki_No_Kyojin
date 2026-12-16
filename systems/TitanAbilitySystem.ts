import type { TitanAbilityProfile } from "./TitanRoster";

export type TitanAbilityEvent = {
  id: number;
  ability: TitanAbilityProfile;
  origin: readonly [number, number, number];
  direction: readonly [number, number];
  createdAt: number;
};

export const maximumHumanStamina = 100;
export const humanSprintStaminaDrain = 24;
export const humanStaminaRegeneration = 19;
