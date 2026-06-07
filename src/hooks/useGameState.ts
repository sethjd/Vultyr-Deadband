import { useCallback, useEffect, useState } from "react";
import { BUILDING_META, createInitialState, RECIPES } from "../data/gameData";
import type {
  BuildingKey,
  GameState,
  RaidTarget,
  ResourceBag,
  ResourceCost,
  ResourceKey,
  ResourceNodeDefinition,
} from "../types";

const STORAGE_KEY = "vultyr-deadband-save-v1";
const RESOURCE_KEYS: ResourceKey[] = ["scrap", "wood", "stone", "fuel", "metal", "components"];

function loadGame(): GameState {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return createInitialState();

    const parsed = JSON.parse(stored) as GameState;
    return parsed.version === 1 ? parsed : createInitialState();
  } catch {
    return createInitialState();
  }
}

function canAfford(resources: ResourceBag, cost: ResourceCost): boolean {
  return RESOURCE_KEYS.every((key) => resources[key] >= (cost[key] ?? 0));
}

function spendResources(resources: ResourceBag, cost: ResourceCost): ResourceBag {
  return RESOURCE_KEYS.reduce(
    (next, key) => ({ ...next, [key]: next[key] - (cost[key] ?? 0) }),
    { ...resources },
  );
}

function addLog(
  state: GameState,
  text: string,
  tone: "good" | "danger" | "neutral" = "neutral",
): GameState {
  return {
    ...state,
    recentActivity: [
      { id: `${Date.now()}-${Math.random()}`, text, time: Date.now(), tone },
      ...state.recentActivity,
    ].slice(0, 24),
  };
}

function accrueTowerRewards(state: GameState, now = Date.now()): GameState {
  let changed = false;
  const towers = state.towers.map((tower) => {
    if (tower.owner !== "Vultyr") return tower;

    const elapsedMinutes = Math.max(0, now - tower.lastRewardAt) / 60_000;
    if (elapsedMinutes < 0.01) return tower;

    changed = true;
    return {
      ...tower,
      lastRewardAt: now,
      storedRewards: Math.min(999, tower.storedRewards + elapsedMinutes * tower.outputPerMinute),
    };
  });

  return changed ? { ...state, towers } : state;
}

export function getBuildingUpgradeCost(building: BuildingKey, level: number): ResourceCost {
  const meta = BUILDING_META[building];
  return {
    [meta.resourceA]: 25 * level,
    [meta.resourceB]: 16 * level,
  };
}

export function getTroopUpgradeCost(level: number): ResourceCost {
  return { scrap: 24 * level, metal: 10 * level };
}

export function useGameState() {
  const [state, setState] = useState<GameState>(loadGame);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setState((current) => accrueTowerRewards(current));
    }, 3_000);
    return () => window.clearInterval(timer);
  }, []);

  const collectNode = useCallback((node: ResourceNodeDefinition) => {
    setState((current) => {
      const gains: ResourceCost = {};

      if (node.resource === "mixed") {
        const shuffled = [...RESOURCE_KEYS].sort(() => Math.random() - 0.5).slice(0, 2);
        shuffled.forEach((key) => {
          gains[key] = 2 + Math.floor(Math.random() * 5);
        });
      } else {
        gains[node.resource] = 5 + Math.floor(Math.random() * 8);
      }

      const resources = { ...current.resources };
      RESOURCE_KEYS.forEach((key) => {
        resources[key] += gains[key] ?? 0;
      });

      const lootText = RESOURCE_KEYS.filter((key) => gains[key])
        .map((key) => `+${gains[key]} ${key}`)
        .join(", ");

      return addLog({ ...current, resources }, `${node.name} searched: ${lootText}.`, "good");
    });
  }, []);

  const craftItem = useCallback((recipeId: string) => {
    setState((current) => {
      const recipe = RECIPES.find((item) => item.id === recipeId);
      if (!recipe) return current;
      if (!canAfford(current.resources, recipe.cost)) {
        return addLog(current, `Not enough materials to craft ${recipe.name}.`, "danger");
      }

      return addLog(
        {
          ...current,
          resources: spendResources(current.resources, recipe.cost),
          inventory: {
            ...current.inventory,
            [recipe.name]: (current.inventory[recipe.name] ?? 0) + 1,
          },
        },
        `${recipe.name} crafted at the Workbench.`,
        "good",
      );
    });
  }, []);

  const upgradeBuilding = useCallback((building: BuildingKey) => {
    setState((current) => {
      const level = current.baseLevels[building];
      const cost = getBuildingUpgradeCost(building, level);
      const name = BUILDING_META[building].name;

      if (!canAfford(current.resources, cost)) {
        return addLog(current, `${name} upgrade stalled: materials required.`, "danger");
      }

      return addLog(
        {
          ...current,
          resources: spendResources(current.resources, cost),
          baseLevels: { ...current.baseLevels, [building]: level + 1 },
        },
        `${name} upgraded to level ${level + 1}.`,
        "good",
      );
    });
  }, []);

  const upgradeTroop = useCallback((troopId: string) => {
    setState((current) => {
      const troop = current.troops.find((item) => item.id === troopId);
      if (!troop) return current;
      const cost = getTroopUpgradeCost(troop.level);

      if (!canAfford(current.resources, cost)) {
        return addLog(current, `${troop.name} training needs more scrap and metal.`, "danger");
      }

      return addLog(
        {
          ...current,
          resources: spendResources(current.resources, cost),
          troops: current.troops.map((item) =>
            item.id === troopId
              ? {
                  ...item,
                  level: item.level + 1,
                  maxHealth: item.maxHealth + 12,
                  health: item.health + 12,
                  attack: item.attack + 5,
                  defence: item.defence + 4,
                }
              : item,
          ),
        },
        `${troop.callsign} advanced to level ${troop.level + 1}.`,
        "good",
      );
    });
  }, []);

  const healTroop = useCallback((troopId: string) => {
    setState((current) => {
      const troop = current.troops.find((item) => item.id === troopId);
      if (!troop || troop.status !== "injured") return current;

      const medkits = current.inventory["Basic Medkit"] ?? 0;
      const canPayScrap = current.resources.scrap >= 20;
      if (medkits < 1 && !canPayScrap) {
        return addLog(current, `${troop.callsign} needs a medkit or 20 scrap for treatment.`, "danger");
      }

      const inventory = { ...current.inventory };
      const resources = { ...current.resources };
      if (medkits > 0) {
        inventory["Basic Medkit"] = medkits - 1;
      } else {
        resources.scrap -= 20;
      }

      return addLog(
        {
          ...current,
          inventory,
          resources,
          troops: current.troops.map((item) =>
            item.id === troopId ? { ...item, status: "available", health: item.maxHealth } : item,
          ),
        },
        `${troop.callsign} is patched up and available.`,
        "good",
      );
    });
  }, []);

  const claimTower = useCallback((towerId: string) => {
    setState((current) => {
      const tower = current.towers.find((item) => item.id === towerId);
      if (!tower || tower.owner !== "Neutral") return current;
      const now = Date.now();

      return addLog(
        {
          ...current,
          towers: current.towers.map((item) =>
            item.id === towerId
              ? { ...item, owner: "Vultyr", claimedAt: now, lastRewardAt: now }
              : item,
          ),
        },
        `${tower.name} brought online. Scrap is now accumulating.`,
        "good",
      );
    });
  }, []);

  const toggleDefender = useCallback((towerId: string, troopId: string) => {
    setState((current) => {
      const tower = current.towers.find((item) => item.id === towerId);
      const troop = current.troops.find((item) => item.id === troopId);
      if (!tower || !troop || tower.owner !== "Vultyr") return current;

      const isHere = troop.stationedAt === towerId;
      if (!isHere && troop.status !== "available") return current;
      if (!isHere && tower.stationedTroopIds.length >= tower.defenderSlots) {
        return addLog(current, `${tower.name} has no open defender slots.`, "danger");
      }

      const verb = isHere ? "recalled from" : "stationed at";
      return addLog(
        {
          ...current,
          towers: current.towers.map((item) => {
            if (item.id !== towerId) return item;
            return {
              ...item,
              stationedTroopIds: isHere
                ? item.stationedTroopIds.filter((id) => id !== troopId)
                : [...item.stationedTroopIds, troopId],
            };
          }),
          troops: current.troops.map((item) =>
            item.id === troopId
              ? {
                  ...item,
                  status: isHere ? "available" : "stationed",
                  stationedAt: isHere ? undefined : towerId,
                }
              : item,
          ),
        },
        `${troop.callsign} ${verb} ${tower.name}.`,
        "neutral",
      );
    });
  }, []);

  const collectTowerRewards = useCallback((towerId: string) => {
    setState((rawCurrent) => {
      const current = accrueTowerRewards(rawCurrent);
      const tower = current.towers.find((item) => item.id === towerId);
      if (!tower || tower.owner !== "Vultyr") return current;

      const amount = Math.floor(tower.storedRewards);
      if (amount < 1) return addLog(current, `${tower.name} has no full scrap bundles ready.`, "neutral");

      return addLog(
        {
          ...current,
          resources: { ...current.resources, scrap: current.resources.scrap + amount },
          towers: current.towers.map((item) =>
            item.id === towerId ? { ...item, storedRewards: item.storedRewards - amount } : item,
          ),
        },
        `${amount} scrap collected from ${tower.name}.`,
        "good",
      );
    });
  }, []);

  const simulateRaid = useCallback((troopIds: string[], target: RaidTarget) => {
    setState((current) => {
      const attackers = current.troops.filter(
        (troop) => troopIds.includes(troop.id) && troop.status === "available",
      );
      if (attackers.length === 0) {
        return addLog(current, "Raid cancelled: no available troops selected.", "danger");
      }

      const basePower = attackers.reduce((total, troop) => total + troop.attack, 0);
      const playerPower = Math.round(basePower * (0.85 + Math.random() * 0.35));
      const enemyPower = Math.round(target.defence * (0.88 + Math.random() * 0.24));
      const won = playerPower >= enemyPower;

      if (won) {
        const scrap = 20 * target.rewardTier + Math.floor(Math.random() * 16);
        const fuel = 4 * target.rewardTier + Math.floor(Math.random() * 5);
        const components = target.rewardTier + Math.floor(Math.random() * 3);
        const xpGain = 30 * target.rewardTier;
        const xp = current.player.xp + xpGain;
        const levelsGained = Math.floor(xp / 100);
        const player = {
          ...current.player,
          level: current.player.level + levelsGained,
          xp: xp % 100,
        };
        const summary = `Victory. Recovered ${scrap} scrap, ${fuel} fuel, ${components} components and ${xpGain} XP.`;

        return addLog(
          {
            ...current,
            player,
            resources: {
              ...current.resources,
              scrap: current.resources.scrap + scrap,
              fuel: current.resources.fuel + fuel,
              components: current.resources.components + components,
            },
            lastRaid: { won, targetName: target.name, playerPower, enemyPower, summary },
          },
          `${target.name} raided successfully. ${summary}`,
          "good",
        );
      }

      const injuredId = attackers[Math.floor(Math.random() * attackers.length)].id;
      const injured = attackers.find((troop) => troop.id === injuredId);
      const summary = `${injured?.callsign ?? "A survivor"} was injured during the retreat.`;

      return addLog(
        {
          ...current,
          troops: current.troops.map((troop) =>
            troop.id === injuredId
              ? {
                  ...troop,
                  status: "injured",
                  health: Math.max(1, Math.round(troop.maxHealth * 0.35)),
                }
              : troop,
          ),
          lastRaid: { won, targetName: target.name, playerPower, enemyPower, summary },
        },
        `Raid on ${target.name} failed. ${summary}`,
        "danger",
      );
    });
  }, []);

  const resetGame = useCallback(() => {
    setState(createInitialState());
  }, []);

  return {
    state,
    actions: {
      collectNode,
      craftItem,
      upgradeBuilding,
      upgradeTroop,
      healTroop,
      claimTower,
      toggleDefender,
      collectTowerRewards,
      simulateRaid,
      resetGame,
    },
  };
}
