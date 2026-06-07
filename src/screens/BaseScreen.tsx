import { CostList } from "../components/CostList";
import { Panel } from "../components/Panel";
import { BUILDING_META } from "../data/gameData";
import { getBuildingUpgradeCost } from "../hooks/useGameState";
import type { BuildingKey, GameState } from "../types";

const BUILDING_KEYS = Object.keys(BUILDING_META) as BuildingKey[];

interface BaseScreenProps {
  state: GameState;
  onUpgrade: (building: BuildingKey) => void;
}

export function BaseScreen({ state, onUpgrade }: BaseScreenProps) {
  const totalLevel = BUILDING_KEYS.reduce((total, key) => total + state.baseLevels[key], 0);
  const baseLevel = Math.max(1, Math.floor(totalLevel / BUILDING_KEYS.length));

  return (
    <div className="screen">
      <div className="screen-title">
        <div>
          <span className="eyebrow">Personal Hideout</span>
          <h2>The Hollow</h2>
        </div>
        <div className="base-level">
          <span>BASE</span>
          <strong>{baseLevel}</strong>
        </div>
      </div>

      <Panel className="hideout-overview">
        <div className="hideout-art">
          <div className="sky-smoke smoke-one" />
          <div className="sky-smoke smoke-two" />
          <div className="hideout-building building-main">
            <i />
          </div>
          <div className="hideout-building building-side" />
          <div className="radio-mast">
            <i />
            <i />
          </div>
          <div className="fence fence-one" />
          <div className="fence fence-two" />
          <div className="hideout-label">
            <small>PERIMETER</small>
            <strong>SECURE</strong>
          </div>
        </div>
      </Panel>

      <div className="building-grid">
        {BUILDING_KEYS.map((key) => {
          const meta = BUILDING_META[key];
          const level = state.baseLevels[key];
          const cost = getBuildingUpgradeCost(key, level);
          return (
            <Panel className="building-card" key={key}>
              <div className="building-card-top">
                <span className="building-icon">{meta.symbol}</span>
                <div>
                  <small>LEVEL {level}</small>
                  <h3>{meta.name}</h3>
                </div>
              </div>
              <p>{meta.description}</p>
              <CostList cost={cost} resources={state.resources} />
              <button className="button button-rust" onClick={() => onUpgrade(key)} type="button">
                Upgrade to {level + 1}
              </button>
            </Panel>
          );
        })}
      </div>
    </div>
  );
}
