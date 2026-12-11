import type { Place } from "../lib/weatherData";
import Icon from "./Icon";

interface Props {
  cities: Place[];
  isCurrent: (c: Place) => boolean;
  canSave: boolean;
  onPick: (c: Place) => void;
  onRemove: (c: Place) => void;
  onSave: () => void;
}

export default function SavedCities({ cities, isCurrent, canSave, onPick, onRemove, onSave }: Props) {
  return (
    <nav aria-label="Ciudades guardadas" className="scroll" style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 2 }}>
      {cities.map((c) => (
        <span
          key={`${c.lat},${c.lon}`}
          className={isCurrent(c) ? undefined : "control"}
          style={{
            display: "inline-flex",
            alignItems: "center",
            flex: "none",
            borderRadius: 999,
            ...(isCurrent(c) ? { background: "#fff", color: "#14233d", border: "1px solid #fff" } : {}),
          }}
        >
          <button
            onClick={() => onPick(c)}
            style={{ height: 36, padding: "0 4px 0 14px", border: 0, background: "transparent", cursor: "pointer", fontSize: 14, fontWeight: 500, whiteSpace: "nowrap" }}
          >
            {c.name}
          </button>
          <button
            onClick={() => onRemove(c)}
            aria-label={"Quitar " + c.name}
            style={{ width: 32, height: 36, border: 0, background: "transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", opacity: 0.8 }}
          >
            <Icon name="x" size={14} stroke={2.4} />
          </button>
        </span>
      ))}
      {canSave && (
        <button className="chip" onClick={onSave}>
          <Icon name="plus" size={16} stroke={2.4} />
          Guardar ciudad
        </button>
      )}
    </nav>
  );
}
