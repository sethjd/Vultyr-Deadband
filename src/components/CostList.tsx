import { RESOURCE_META } from "../data/gameData";
import type { ResourceBag, ResourceCost, ResourceKey } from "../types";

const KEYS = Object.keys(RESOURCE_META) as ResourceKey[];

interface CostListProps {
  cost: ResourceCost;
  resources?: ResourceBag;
}

export function CostList({ cost, resources }: CostListProps) {
  return (
    <div className="cost-list" aria-label="Resource cost">
      {KEYS.filter((key) => cost[key]).map((key) => {
        const affordable = resources ? resources[key] >= (cost[key] ?? 0) : true;
        return (
          <span className={`cost-chip ${affordable ? "" : "cost-missing"}`} key={key}>
            <b>{RESOURCE_META[key].symbol}</b>
            {cost[key]}
          </span>
        );
      })}
    </div>
  );
}
