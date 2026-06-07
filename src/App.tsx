import { useEffect, useState } from "react";
import { BottomNav } from "./components/BottomNav";
import { Header } from "./components/Header";
import { useGameState } from "./hooks/useGameState";
import { BaseScreen } from "./screens/BaseScreen";
import { CraftingScreen } from "./screens/CraftingScreen";
import { MapScreen } from "./screens/MapScreen";
import { RaidScreen } from "./screens/RaidScreen";
import { TowersScreen } from "./screens/TowersScreen";
import { TroopsScreen } from "./screens/TroopsScreen";
import type { ScreenId } from "./types";

function App() {
  const { state, actions } = useGameState();
  const [activeScreen, setActiveScreen] = useState<ScreenId>("map");
  const [toastId, setToastId] = useState<string | null>(null);

  const latestActivity = state.recentActivity[0];

  useEffect(() => {
    if (!latestActivity || latestActivity.id === "initial-signal") return;
    setToastId(latestActivity.id);
    const timer = window.setTimeout(() => setToastId(null), 2_800);
    return () => window.clearTimeout(timer);
  }, [latestActivity]);

  return (
    <div className="app-shell">
      <Header state={state} />

      <main>
        {activeScreen === "map" && (
          <MapScreen
            state={state}
            onCollect={actions.collectNode}
            onOpenTowers={() => setActiveScreen("towers")}
          />
        )}
        {activeScreen === "base" && (
          <BaseScreen state={state} onUpgrade={actions.upgradeBuilding} />
        )}
        {activeScreen === "troops" && (
          <TroopsScreen
            state={state}
            onHeal={actions.healTroop}
            onUpgrade={actions.upgradeTroop}
          />
        )}
        {activeScreen === "craft" && (
          <CraftingScreen state={state} onCraft={actions.craftItem} />
        )}
        {activeScreen === "towers" && (
          <TowersScreen
            state={state}
            onClaim={actions.claimTower}
            onCollect={actions.collectTowerRewards}
            onToggleDefender={actions.toggleDefender}
          />
        )}
        {activeScreen === "raid" && <RaidScreen state={state} onRaid={actions.simulateRaid} />}
      </main>

      {toastId && latestActivity && (
        <div className={`loot-toast toast-${latestActivity.tone ?? "neutral"}`} role="status">
          <span>{latestActivity.tone === "danger" ? "!" : "+"}</span>
          <p>{latestActivity.text}</p>
        </div>
      )}

      <BottomNav active={activeScreen} onChange={setActiveScreen} />
    </div>
  );
}

export default App;
