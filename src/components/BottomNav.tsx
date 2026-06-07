import type { ScreenId } from "../types";

const NAV_ITEMS: { id: ScreenId; label: string; icon: string }[] = [
  { id: "map", label: "Map", icon: "M" },
  { id: "base", label: "Base", icon: "B" },
  { id: "troops", label: "Troops", icon: "T" },
  { id: "craft", label: "Craft", icon: "C" },
  { id: "towers", label: "Towers", icon: "R" },
  { id: "raid", label: "Raid", icon: "!" },
];

interface BottomNavProps {
  active: ScreenId;
  onChange: (screen: ScreenId) => void;
}

export function BottomNav({ active, onChange }: BottomNavProps) {
  return (
    <nav className="bottom-nav" aria-label="Primary navigation">
      {NAV_ITEMS.map((item) => (
        <button
          className={active === item.id ? "active" : ""}
          key={item.id}
          onClick={() => onChange(item.id)}
          type="button"
        >
          <span className="nav-icon">{item.icon}</span>
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
}
