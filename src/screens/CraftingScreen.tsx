import { CostList } from "../components/CostList";
import { Panel } from "../components/Panel";
import { RECIPES } from "../data/gameData";
import type { GameState } from "../types";

interface CraftingScreenProps {
  state: GameState;
  onCraft: (recipeId: string) => void;
}

export function CraftingScreen({ state, onCraft }: CraftingScreenProps) {
  return (
    <div className="screen">
      <div className="screen-title">
        <div>
          <span className="eyebrow">Workbench Level {state.baseLevels.workbench}</span>
          <h2>Field Fabrication</h2>
        </div>
        <div className="power-indicator">
          <i />
          ONLINE
        </div>
      </div>

      <div className="craft-layout">
        <div className="recipe-list">
          {RECIPES.map((recipe) => (
            <Panel className="recipe-card" key={recipe.id}>
              <div className="recipe-icon">{recipe.icon}</div>
              <div className="recipe-info">
                <span className="eyebrow">{recipe.category}</span>
                <h3>{recipe.name}</h3>
                <p>{recipe.description}</p>
                <CostList cost={recipe.cost} resources={state.resources} />
              </div>
              <button className="button button-rust" onClick={() => onCraft(recipe.id)} type="button">
                Craft
              </button>
            </Panel>
          ))}
        </div>

        <Panel eyebrow="Storage Manifest" title="Inventory" className="inventory-panel">
          <div className="inventory-list">
            {Object.entries(state.inventory)
              .filter(([, quantity]) => quantity > 0)
              .map(([name, quantity]) => (
                <div className="inventory-item" key={name}>
                  <span className="inventory-mark">{name.slice(0, 1)}</span>
                  <div>
                    <strong>{name}</strong>
                    <small>Stored at hideout</small>
                  </div>
                  <b>x{quantity}</b>
                </div>
              ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
