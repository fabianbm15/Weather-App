import { useRef, type PointerEvent } from "react";
import type { Kind, Place } from "../lib/weatherData";
import { weatherIcon } from "../lib/weatherIcons";
import type { View } from "../lib/view";
import Icon from "./Icon";

interface Props {
  place: Place | null;
  view: View;
  kind: Kind;
  night: boolean;
  metric: boolean;
  status: string;
  demo: boolean;
}

export default function Hero({ place, view: v, kind, night, metric, status, demo }: Props) {
  const iconRef = useRef<HTMLImageElement>(null);

  // Inclina el ícono 3D siguiendo el puntero.
  const tilt = (e: PointerEvent<HTMLDivElement>) => {
    const el = iconRef.current;
    if (!el) return;
    const b = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width - 0.5,
      y = (e.clientY - b.top) / b.height - 0.5;
    el.style.transform = `rotateY(${(x * 24).toFixed(1)}deg) rotateX(${(-y * 18).toFixed(1)}deg) scale(1.04)`;
  };
  const untilt = () => {
    if (iconRef.current) iconRef.current.style.transform = "";
  };

  return (
    <section className="hero-col" aria-label="Clima actual" style={{ flex: "1 1 340px", minWidth: 0 }}>
      <div onPointerMove={tilt} onPointerLeave={untilt} style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", padding: "8px 4px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 15, fontWeight: 500, color: "rgba(255,255,255,.92)" }}>
          <Icon name="pin" size={16} stroke={2} />
          <span>{place ? place.region : ""}</span>
        </div>
        <h1
          style={{
            margin: "4px 0 0",
            fontSize: "clamp(34px,4vw,46px)",
            fontWeight: 600,
            letterSpacing: "-0.02em",
            lineHeight: 1.05,
            textShadow: "0 2px 18px rgba(0,0,0,.18)",
          }}
        >
          {place ? place.name : "Cargando…"}
        </h1>
        <div style={{ marginTop: 6, fontSize: 15, color: "rgba(255,255,255,.9)" }}>{v.dateLine}</div>
        <div className="float" style={{ alignSelf: "center", margin: "4px 0 -10px", perspective: 900 }}>
          <img
            ref={iconRef}
            className="hero3d"
            src={weatherIcon(kind, night, true)}
            alt={v.condition}
            width={250}
            height={250}
            style={{ display: "block", width: "min(250px,62vw)", height: "auto" }}
          />
        </div>
        <div style={{ display: "flex", alignItems: "flex-start", lineHeight: 0.85, textShadow: "0 4px 30px rgba(0,0,0,.15)" }}>
          <span style={{ fontSize: "clamp(104px,11vw,150px)", fontWeight: 200, letterSpacing: "-0.06em" }}>{v.temp}</span>
          <span style={{ fontSize: "clamp(40px,4vw,56px)", fontWeight: 300, marginTop: 10 }}>°{metric ? "C" : "F"}</span>
        </div>
        <div style={{ fontSize: 26, fontWeight: 500, letterSpacing: "-0.01em", marginTop: 12 }}>{v.condition}</div>
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 8, fontSize: 16, color: "rgba(255,255,255,.94)" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
            <Icon name="up" size={15} stroke={2.4} />
            Máx {v.hi}°
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
            <Icon name="down" size={15} stroke={2.4} />
            Mín {v.lo}°
          </span>
          <span>Sensación {v.feels}°</span>
        </div>
        <div
          role="status"
          style={{
            marginTop: 16,
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "6px 12px",
            borderRadius: 999,
            background: "rgba(255,255,255,.13)",
            border: "1px solid rgba(255,255,255,.18)",
            fontSize: 13,
          }}
        >
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: demo ? "#ffd23f" : "#4cd97b" }} />
          {status}
        </div>
      </div>
    </section>
  );
}
