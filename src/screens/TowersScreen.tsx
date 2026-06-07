import { Panel } from "../components/Panel";
import type { GameState } from "../types";

function formatControlTime(claimedAt: number | null): string {
  if (!claimedAt) return "--";
  const totalSeconds = Math.floor((Date.now() - claimedAt) / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${hours.toString().padStart(2, "0")}:${minutes
    .toString()
    .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
}

interface TowersScreenProps {
  state: GameState;
  onClaim: (towerId: string) => void;
  onToggleDefender: (towerId: string, troopId: string) => void;
  onCollect: (towerId: string) => void;
}

export function TowersScreen({
  state,
  onClaim,
  onToggleDefender,
  onCollect,
}: TowersScreenProps) {
  const ownedCount = state.towers.filter((tower) => tower.owner === "Vultyr").length;

  return (
    <div className="screen">
      <div className="screen-title">
        <div>
          <span className="eyebrow">Signal Control</span>
          <h2>Relay Network</h2>
        </div>
        <div className="tower-summary">
          <strong>{ownedCount}/3</strong>
          <span>ONLINE</span>
        </div>
      </div>

      <div className="tower-list">
        {state.towers.map((tower, index) => {
          const stationed = state.troops.filter((troop) =>
            tower.stationedTroopIds.includes(troop.id),
          );
          const eligibleTroops = state.troops.filter(
            (troop) => troop.status === "available" || troop.stationedAt === tower.id,
          );

          return (
            <Panel
              className={`tower-card ${tower.owner === "Vultyr" ? "tower-owned" : ""}`}
              key={tower.id}
            >
              <div className="tower-card-main">
                <div className={`tower-illustration tower-art-${index + 1}`}>
                  <span className="tower-wave wave-one" />
                  <span className="tower-wave wave-two" />
                  <i className="mast-leg leg-left" />
                  <i className="mast-leg leg-right" />
                  <i className="mast-cross cross-one" />
                  <i className="mast-cross cross-two" />
                </div>
                <div className="tower-copy">
                  <span className="eyebrow">{tower.sector}</span>
                  <h3>{tower.name}</h3>
                  <div className={`owner-label owner-${tower.owner.toLowerCase()}`}>
                    {tower.owner}
                  </div>
                </div>
                <div className="signal-strength">
                  <strong>{tower.signalStrength}%</strong>
                  <small>SIGNAL</small>
                </div>
              </div>

              <div className="tower-stats">
                <div>
                  <small>CONTROL TIME</small>
                  <strong>{formatControlTime(tower.claimedAt)}</strong>
                </div>
                <div>
                  <small>STORED</small>
                  <strong>{Math.floor(tower.storedRewards)} scrap</strong>
                </div>
                <div>
                  <small>OUTPUT</small>
                  <strong>{tower.outputPerMinute}/min</strong>
                </div>
                <div>
                  <small>DEFENDERS</small>
                  <strong>
                    {stationed.length}/{tower.defenderSlots}
                  </strong>
                </div>
              </div>

              {tower.owner === "Neutral" ? (
                <button className="button button-rust claim-button" onClick={() => onClaim(tower.id)}>
                  Claim Neutral Tower
                </button>
              ) : (
                <>
                  <div className="defender-section">
                    <div className="section-label">
                      <span>DEFENDER DETAIL</span>
                      <small>Tap to station or recall</small>
                    </div>
                    <div className="defender-options">
                      {eligibleTroops.map((troop) => {
                        const selected = troop.stationedAt === tower.id;
                        return (
                          <button
                            className={selected ? "selected" : ""}
                            key={troop.id}
                            onClick={() => onToggleDefender(tower.id, troop.id)}
                            type="button"
                          >
                            <span>{troop.callsign.slice(0, 1)}</span>
                            <div>
                              <strong>{troop.callsign}</strong>
                              <small>DEF {troop.defence}</small>
                            </div>
                            <b>{selected ? "ON" : "+"}</b>
                          </button>
                        );
                      })}
                      {eligibleTroops.length === 0 && (
                        <p className="empty-note">No available troops. Recall one from another tower.</p>
                      )}
                    </div>
                  </div>
                  <button
                    className="button button-dark"
                    disabled={tower.storedRewards < 1}
                    onClick={() => onCollect(tower.id)}
                    type="button"
                  >
                    Collect {Math.floor(tower.storedRewards)} Scrap
                  </button>
                </>
              )}
            </Panel>
          );
        })}
      </div>
    </div>
  );
}
