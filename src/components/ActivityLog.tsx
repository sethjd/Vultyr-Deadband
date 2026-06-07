import type { ActivityEntry } from "../types";

interface ActivityLogProps {
  entries: ActivityEntry[];
}

export function ActivityLog({ entries }: ActivityLogProps) {
  return (
    <div className="activity-list">
      {entries.slice(0, 5).map((entry) => (
        <div className={`activity-entry tone-${entry.tone ?? "neutral"}`} key={entry.id}>
          <span className="activity-pip" />
          <p>{entry.text}</p>
          <time>
            {new Intl.DateTimeFormat(undefined, {
              hour: "numeric",
              minute: "2-digit",
            }).format(entry.time)}
          </time>
        </div>
      ))}
    </div>
  );
}
