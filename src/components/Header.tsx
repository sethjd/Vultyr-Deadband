import { RESOURCE_META } from "../data/gameData";
import type { GameState, ResourceKey } from "../types";

const RESOURCE_KEYS = Object.keys(RESOURCE_META) as ResourceKey[];

interface HeaderProps {
  state: GameState;
}

export function Header({ state }: HeaderProps) {
  return (
    <header className="game-header">
      <div className="brand-row">
        <div className="brand-mark" aria-hidden="true">
          <i />
          <span>V</span>
        </div>
        <div className="brand-copy">
          <span className="eyebrow">Wasteland Network</span>
          <h1>
            Vultyr <b>Deadband</b>
          </h1>
        </div>
        <div className="level-badge">
          <span>LVL</span>
          <strong>{state.player.level}</strong>
          <small>{state.player.xp}/100 XP</small>
        </div>
      </div>

      <div className="resource-strip">
        {RESOURCE_KEYS.map((key) => (
          <div className="resource-counter" key={key} title={RESOURCE_META[key].label}>
            <span className={`resource-symbol resource-${key}`}>{RESOURCE_META[key].symbol}</span>
            <div>
              <small>{RESOURCE_META[key].short}</small>
              <strong>{Math.floor(state.resources[key])}</strong>
            </div>
          </div>
        ))}
      </div>
    </header>
  );
}
