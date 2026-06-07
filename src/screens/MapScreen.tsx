import { ActivityLog } from "../components/ActivityLog";
import { Panel } from "../components/Panel";
import { RESOURCE_NODES } from "../data/gameData";
import type { GameState, ResourceNodeDefinition } from "../types";

interface MapScreenProps {
  state: GameState;
  onCollect: (node: ResourceNodeDefinition) => void;
  onOpenTowers: () => void;
}

export function MapScreen({ state, onCollect, onOpenTowers }: MapScreenProps) {
  return (
    <div className="screen map-screen">
      <div className="screen-title">
        <div>
          <span className="eyebrow">Sector D-17</span>
          <h2>Deadband Survey</h2>
        </div>
        <div className="signal-readout">
          <span className="signal-bars">
            <i />
            <i />
            <i />
            <i />
          </span>
          <div>
            <small>LOCAL SIGNAL</small>
            <strong>UNSTABLE</strong>
          </div>
        </div>
      </div>

      <Panel className="map-panel">
        <div className="fake-map" aria-label="Map of resource nodes and signal towers">
          <div className="map-grid" />
          <div className="wasteland-zone zone-one">SALT FLATS</div>
          <div className="wasteland-zone zone-two">ASH FIELD</div>
          <div className="wasteland-zone zone-three">OLD YARDS</div>
          <div className="road road-a" />
          <div className="road road-b" />
          <div className="road road-c" />
          <div className="player-marker">
            <span />
            <b>YOU</b>
          </div>

          {RESOURCE_NODES.map((node) => (
            <button
              className={`map-node ${node.mapClass}`}
              key={node.id}
              onClick={() => onCollect(node)}
              type="button"
            >
              <span className="node-pulse" />
              <b>{node.symbol}</b>
              <small>{node.shortLabel}</small>
            </button>
          ))}

          {state.towers.map((tower, index) => (
            <button
              className={`map-tower tower-${index + 1} ${tower.owner === "Vultyr" ? "owned" : ""}`}
              key={tower.id}
              onClick={onOpenTowers}
              type="button"
            >
              <span className="tower-signal">
                <i />
                <i />
              </span>
              <b>R</b>
              <small>{tower.name}</small>
            </button>
          ))}

          <div className="map-coordinate">31.952 / 115.861</div>
          <div className="map-compass">N</div>
        </div>
        <div className="map-legend">
          <span>
            <i className="legend-resource" /> Resource
          </span>
          <span>
            <i className="legend-tower" /> Relay
          </span>
          <span className="map-hint">Tap a marker to interact</span>
        </div>
      </Panel>

      <Panel eyebrow="Field Report" title="Recent Activity">
        <ActivityLog entries={state.recentActivity} />
      </Panel>
    </div>
  );
}
