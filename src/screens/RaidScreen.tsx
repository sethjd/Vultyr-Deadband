import { useEffect, useMemo, useState } from "react";
import { Panel } from "../components/Panel";
import { RAID_TARGETS } from "../data/gameData";
import type { GameState, RaidTarget } from "../types";

interface RaidScreenProps {
  state: GameState;
  onRaid: (troopIds: string[], target: RaidTarget) => void;
}

export function RaidScreen({ state, onRaid }: RaidScreenProps) {
  const [targetId, setTargetId] = useState(RAID_TARGETS[0].id);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const target = RAID_TARGETS.find((item) => item.id === targetId) ?? RAID_TARGETS[0];
  const availableTroops = state.troops.filter((troop) => troop.status === "available");

  useEffect(() => {
    setSelectedIds((ids) =>
      ids.filter((id) => availableTroops.some((troop) => troop.id === id)),
    );
  }, [state.troops]);

  const attackPower = useMemo(
    () =>
      availableTroops
        .filter((troop) => selectedIds.includes(troop.id))
        .reduce((total, troop) => total + troop.attack, 0),
    [availableTroops, selectedIds],
  );

  function toggleTroop(troopId: string) {
    setSelectedIds((current) =>
      current.includes(troopId)
        ? current.filter((id) => id !== troopId)
        : [...current, troopId],
    );
  }

  return (
    <div className="screen">
      <div className="screen-title">
        <div>
          <span className="eyebrow">Offensive Operations</span>
          <h2>Raid Planner</h2>
        </div>
        <div className="threat-level">
          <i />
          LIVE INTEL
        </div>
      </div>

      <Panel eyebrow="Intercepted Targets" title="Choose Enemy Relay">
        <div className="target-selector">
          {RAID_TARGETS.map((item) => (
            <button
              className={targetId === item.id ? "selected" : ""}
              key={item.id}
              onClick={() => setTargetId(item.id)}
              type="button"
            >
              <span>T{item.rewardTier}</span>
              <div>
                <strong>{item.name}</strong>
                <small>{item.faction}</small>
              </div>
              <b>{item.defence} DEF</b>
            </button>
          ))}
        </div>
      </Panel>

      <Panel className="raid-target-card">
        <div className="raid-landscape">
          <div className="raid-sun" />
          <div className="raid-ridge ridge-back" />
          <div className="raid-ridge ridge-front" />
          <div className="enemy-mast">
            <i />
            <i />
            <span />
          </div>
          <div className="enemy-banner">HOSTILE</div>
        </div>
        <div className="raid-target-copy">
          <span className="eyebrow">{target.faction}</span>
          <h3>{target.name}</h3>
          <p>{target.description}</p>
        </div>
      </Panel>

      <Panel eyebrow="Assault Team" title="Select Available Troops">
        <div className="raid-troops">
          {availableTroops.map((troop) => {
            const selected = selectedIds.includes(troop.id);
            return (
              <button
                className={selected ? "selected" : ""}
                key={troop.id}
                onClick={() => toggleTroop(troop.id)}
                type="button"
              >
                <span>{troop.callsign.slice(0, 1)}</span>
                <div>
                  <strong>{troop.callsign}</strong>
                  <small>{troop.name}</small>
                </div>
                <b>ATK {troop.attack}</b>
                <i>{selected ? "READY" : "ADD"}</i>
              </button>
            );
          })}
          {availableTroops.length === 0 && (
            <p className="empty-note">No available troops. Recall defenders or treat injuries first.</p>
          )}
        </div>
      </Panel>

      <div className="raid-calculation">
        <div>
          <small>EST. ATTACK</small>
          <strong>{attackPower}</strong>
        </div>
        <span>VS</span>
        <div>
          <small>ENEMY DEFENCE</small>
          <strong>{target.defence}</strong>
        </div>
      </div>

      <button
        className="button button-raid"
        disabled={selectedIds.length === 0}
        onClick={() => onRaid(selectedIds, target)}
        type="button"
      >
        Simulate Raid
      </button>

      {state.lastRaid && (
        <Panel
          className={`raid-result ${state.lastRaid.won ? "raid-win" : "raid-loss"}`}
          eyebrow="After Action Report"
          title={state.lastRaid.won ? "Tower Breached" : "Assault Repelled"}
        >
          <div className="result-score">
            <span>Your force: {state.lastRaid.playerPower}</span>
            <span>Enemy force: {state.lastRaid.enemyPower}</span>
          </div>
          <p>{state.lastRaid.summary}</p>
        </Panel>
      )}
    </div>
  );
}
