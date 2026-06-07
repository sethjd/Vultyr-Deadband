export type ResourceKey = "scrap" | "wood" | "stone" | "fuel" | "metal" | "components";

export type ResourceBag = Record<ResourceKey, number>;
export type ResourceCost = Partial<ResourceBag>;

export type TroopStatus = "available" | "stationed" | "injured";

export interface Troop {
  id: string;
  name: string;
  callsign: string;
  specialty: string;
  level: number;
  health: number;
  maxHealth: number;
  attack: number;
  defence: number;
  weapon: string;
  armour: string;
  status: TroopStatus;
  stationedAt?: string;
}

export interface Tower {
  id: string;
  name: string;
  sector: string;
  owner: "Neutral" | "Vultyr";
  claimedAt: number | null;
  lastRewardAt: number;
  storedRewards: number;
  defenderSlots: number;
  stationedTroopIds: string[];
  outputPerMinute: number;
  signalStrength: number;
}

export type BuildingKey = "workbench" | "storage" | "barracks" | "furnace" | "radioTable";

export interface ActivityEntry {
  id: string;
  text: string;
  time: number;
  tone?: "good" | "danger" | "neutral";
}

export interface RaidResult {
  won: boolean;
  targetName: string;
  playerPower: number;
  enemyPower: number;
  summary: string;
}

export interface GameState {
  version: number;
  player: {
    name: string;
    level: number;
    xp: number;
  };
  resources: ResourceBag;
  inventory: Record<string, number>;
  troops: Troop[];
  towers: Tower[];
  baseLevels: Record<BuildingKey, number>;
  recentActivity: ActivityEntry[];
  lastRaid: RaidResult | null;
}

export interface ResourceNodeDefinition {
  id: string;
  name: string;
  shortLabel: string;
  resource: ResourceKey | "mixed";
  mapClass: string;
  symbol: string;
}

export interface CraftingRecipe {
  id: string;
  name: string;
  category: "Weapon" | "Armour" | "Medical";
  description: string;
  cost: ResourceCost;
  icon: string;
}

export interface RaidTarget {
  id: string;
  name: string;
  faction: string;
  defence: number;
  rewardTier: number;
  description: string;
}

export type ScreenId = "map" | "base" | "troops" | "craft" | "towers" | "raid";
