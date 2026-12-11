import type { SyntheticEvent } from "react";
import { LAYERS, type LayerId, type Tile, type View } from "../lib/view";
import Icon from "./Icon";

const hide = (e: SyntheticEvent<HTMLImageElement>) => {
  e.currentTarget.style.display = "none";
};

function TileImg({ t, overlay }: { t: Tile; overlay?: boolean }) {
  return (
    <img
      src={t.src}
      alt=""
      onError={hide}
      width={256}
      height={256}
      style={{
        position: "absolute",
        left: `calc(50% + ${t.dx}px)`,
        top: `calc(50% + ${t.dy}px)`,
        width: 256,
        height: 256,
        maxWidth: "none",
        opacity: overlay ? 0.9 : 1,
      }}
    />
  );
}

interface Props {
  view: View;
  placeName: string;
  layer: LayerId;
  onLayer: (id: LayerId) => void;
}

export default function WeatherMap({ view: v, placeName, layer, onLayer }: Props) {
  const current = LAYERS.find((l) => l.id === layer) || LAYERS[0];
  const panel = { background: "rgba(10,18,32,.74)", fontSize: 12 } as const;

  return (
    <section className="glass card" aria-label="Mapa del clima">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <h2 className="cap">
          <Icon name="map" />
          Mapa del clima
        </h2>
        <div role="group" aria-label="Capa del mapa" className="scroll" style={{ display: "flex", gap: 6, overflowX: "auto" }}>
          {LAYERS.map((l) => {
            const on = l.id === current.id;
            return (
              <button
                key={l.id}
                onClick={() => onLayer(l.id)}
                aria-pressed={on}
                style={{
                  height: 32,
                  padding: "0 12px",
                  borderRadius: 999,
                  border: "1px solid rgba(255,255,255,.22)",
                  cursor: "pointer",
                  fontSize: 13,
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                  background: on ? "#fff" : "rgba(255,255,255,.1)",
                  color: on ? "#14233d" : "#fff",
                }}
              >
                {l.name}
              </button>
            );
          })}
        </div>
      </div>
      <div
        style={{
          position: "relative",
          height: 320,
          borderRadius: 18,
          overflow: "hidden",
          marginTop: 14,
          background:
            "radial-gradient(circle at 50% 50%,rgba(120,170,255,.18),rgba(120,170,255,0) 55%),repeating-linear-gradient(0deg,rgba(255,255,255,.06) 0 1px,transparent 1px 40px),repeating-linear-gradient(90deg,rgba(255,255,255,.06) 0 1px,transparent 1px 40px),#15223a",
        }}
      >
        {v.tiles.map((t) => (
          <TileImg key={t.src} t={t} />
        ))}
        {/* key = src: al cambiar de capa se crea una imagen nueva y se olvida un error anterior */}
        {v.overlays.map((t) => (
          <TileImg key={t.src} t={t} overlay />
        ))}
        <span
          className="ping"
          style={{ position: "absolute", left: "50%", top: "50%", width: 16, height: 16, margin: "-8px 0 0 -8px", borderRadius: "50%", background: "#fff", border: "4px solid #2f84ff" }}
        />
        <span
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: "translate(-50%,14px)",
            padding: "3px 9px",
            borderRadius: 999,
            background: "rgba(10,18,32,.72)",
            fontSize: 12,
            fontWeight: 600,
            whiteSpace: "nowrap",
          }}
        >
          {placeName}
        </span>
        <div
          style={{
            ...panel,
            position: "absolute",
            left: 12,
            bottom: 12,
            padding: "8px 12px",
            borderRadius: 12,
            display: "flex",
            flexDirection: "column",
            gap: 6,
            minWidth: 170,
          }}
        >
          <span style={{ fontWeight: 600 }}>{current.name}</span>
          <span style={{ height: 6, borderRadius: 3, background: current.legend }} />
          <span style={{ display: "flex", justifyContent: "space-between", color: "rgba(255,255,255,.85)" }}>
            <span>{current.lo}</span>
            <span>{current.hi}</span>
          </span>
        </div>
        <span style={{ position: "absolute", right: 8, bottom: 6, fontSize: 10, color: "rgba(255,255,255,.75)" }}>
          © OpenStreetMap · © CARTO · OpenWeather
        </span>
      </div>
    </section>
  );
}
