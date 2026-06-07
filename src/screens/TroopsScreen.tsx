import { CostList } from "../components/CostList";
import { Panel } from "../components/Panel";
import { getTroopUpgradeCost } from "../hooks/useGameState";
import type { GameState } from "../types";

interface TroopsScreenProps {
  state: GameState;
  onUpgrade: (troopId: string) => void;
  onHeal: (troopId: string) => void;
}

export function TroopsScreen({ state, onUpgrade, onHeal }: TroopsScreenProps) {
  const available = state.troops.filter((troop) => troop.status === "available").length;

  return (
    <div className="screen">
      <div className="screen-title">
        <div>
          <span className="eyebrow">Survivor Detail</span>
          <h2>Deadband Crew</h2>
        </div>
        <div className="crew-count">
          <strong>{available}</strong>
          <span>AVAILABLE</span>
        </div>
      </div>

      <div className="troop-grid">
        {state.troops.map((troop, index) => (
          <Panel className={`troop-card troop-color-${index + 1}`} key={troop.id}>
            <div className="troop-card-header">
              <div className="troop-portrait">
                <span>{troop.callsign.slice(0, 1)}</span>
                <i />
              </div>
              <div className="troop-identity">
                <span className="eyebrow">{troop.specialty}</span>
                <h3>{troop.name}</h3>
                <p>"{troop.callsign}"</p>
              </div>
              <div className={`status-badge status-${troop.status}`}>{troop.status}</div>
            </div>

            <div className="stat-row">
              <div>
                <small>LVL</small>
                <strong>{troop.level}</strong>
              </div>
              <div>
                <small>HEALTH</small>
                <strong>
                  {troop.health}/{troop.maxHealth}
                </strong>
              </div>
              <div>
                <small>ATK</small>
                <strong>{troop.attack}</strong>
              </div>
              <div>
                <small>DEF</small>
                <strong>{troop.defence}</strong>
              </div>
            </div>

            <div className="health-track">
              <span style={{ width: `${(troop.health / troop.maxHealth) * 100}%` }} />
            </div>

            <div className="loadout">
              <div>
                <small>WEAPON</small>
                <span>{troop.weapon}</span>
              </div>
              <div>
                <small>ARMOUR</small>
                <span>{troop.armour}</span>
              </div>
            </div>

            {troop.status === "injured" ? (
              <button className="button button-medical" onClick={() => onHeal(troop.id)} type="button">
                Treat Injury
              </button>
            ) : (
              <>
                <CostList cost={getTroopUpgradeCost(troop.level)} resources={state.resources} />
                <button
                  className="button button-rust"
                  disabled={troop.status !== "available"}
                  onClick={() => onUpgrade(troop.id)}
                  type="button"
                >
                  {troop.status === "stationed" ? "Stationed at Tower" : "Train Survivor"}
                </button>
              </>
            )}
          </Panel>
        ))}
      </div>
    </div>
  );
}
