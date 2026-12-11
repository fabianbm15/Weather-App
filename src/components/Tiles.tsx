import type { ReactNode } from "react";
import type { View } from "../lib/view";
import Icon, { type IconName } from "./Icon";

const sub = { fontSize: 12, color: "rgba(255,255,255,.82)" } as const;

function Tile({ icon, title, wide, children }: { icon: IconName; title: string; wide?: boolean; children: ReactNode }) {
  return (
    <div className={"glass tile" + (wide ? " wide" : "")}>
      <div className="cap">
        <Icon name={icon} />
        {title}
      </div>
      {children}
    </div>
  );
}

function Bar({ pct, bg }: { pct: string; bg: string }) {
  return (
    <div className="bar" style={{ marginTop: "auto" }}>
      <div style={{ position: "absolute", inset: "0 auto 0 0", width: pct, borderRadius: 3, background: bg }} />
    </div>
  );
}

const AQ_COLORS = ["#4cd97b", "#b7e34a", "#ffd23f", "#ff8a3d", "#e8475f"];

export default function Tiles({ view: v, metric }: { view: View; metric: boolean }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(190px,1fr))", gap: 14 }}>
      <Tile icon="wind" title="Viento">
        <div style={{ display: "flex", alignItems: "center", gap: 12, flex: 1 }}>
          <svg viewBox="0 0 120 120" width="92" height="92" aria-hidden="true" style={{ flex: "none" }}>
            <circle cx="60" cy="60" r="50" fill="rgba(255,255,255,.06)" stroke="rgba(255,255,255,.35)" strokeWidth="8" strokeDasharray="1 7.727" />
            <text x="60" y="27" fill="#fff" fontSize="11" fontWeight="700" textAnchor="middle">N</text>
            <text x="60" y="102" fill="rgba(255,255,255,.75)" fontSize="10" fontWeight="600" textAnchor="middle">S</text>
            <text x="97" y="64" fill="rgba(255,255,255,.75)" fontSize="10" fontWeight="600" textAnchor="middle">E</text>
            <text x="23" y="64" fill="rgba(255,255,255,.75)" fontSize="10" fontWeight="600" textAnchor="middle">O</text>
            <g transform={`rotate(${v.windRot} 60 60)`}>
              <path d="M60 34 L68 50 L60 46 L52 50 Z" fill="#fff" />
              <line x1="60" y1="46" x2="60" y2="84" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="60" cy="86" r="3.5" fill="none" stroke="#fff" strokeWidth="2" />
            </g>
          </svg>
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <span className="big">{v.windV}</span>
            <span style={{ fontSize: 13, color: "rgba(255,255,255,.85)" }}>{metric ? "km/h" : "mph"}</span>
          </div>
        </div>
        <div className="note">{v.windNote}</div>
      </Tile>

      <Tile icon="droplet" title="Humedad">
        <span className="big">{v.humV}</span>
        <Bar pct={v.humPct} bg="linear-gradient(90deg,#9fd8ff,#4fa3ff)" />
        <div className="note">{v.humNote}</div>
      </Tile>

      <Tile icon="thermometer" title="Sensación térmica">
        <span className="big">{v.feelsV}</span>
        <div className="note" style={{ marginTop: "auto" }}>
          {v.feelsNote}
        </div>
      </Tile>

      <Tile icon="sunrise" title="Sol" wide>
        <svg viewBox="0 0 300 124" aria-hidden="true" style={{ width: "100%", height: "auto", display: "block", maxHeight: 150 }}>
          <defs>
            <radialGradient id="sunDot">
              <stop offset="0" stopColor="#FFE9A3" />
              <stop offset=".45" stopColor="#FFC542" stopOpacity=".9" />
              <stop offset="1" stopColor="#FFC542" stopOpacity="0" />
            </radialGradient>
          </defs>
          <line x1="6" y1="110" x2="294" y2="110" stroke="rgba(255,255,255,.35)" strokeWidth="1.5" />
          <path d="M20 110 A130 90 0 0 1 280 110" fill="none" stroke="rgba(255,255,255,.4)" strokeWidth="2" strokeDasharray="4 6" />
          <path d="M20 110 A130 90 0 0 1 280 110" fill="none" stroke="#FFD36B" strokeWidth="3" strokeLinecap="round" pathLength={100} strokeDasharray={v.sunDash} />
          <circle cx={v.sunX} cy={v.sunY} r="22" fill="url(#sunDot)" opacity={v.sunOp} />
          <circle cx={v.sunX} cy={v.sunY} r="7" fill="#FFF3C4" opacity={v.sunOp} />
        </svg>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 8 }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={sub}>Amanecer</span>
            <span style={{ fontSize: 20, fontWeight: 500 }}>{v.sunrise}</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
            <span style={sub}>Duración del día</span>
            <span style={{ fontSize: 16, fontWeight: 500, marginTop: 3 }}>{v.dayLen}</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
            <span style={sub}>Atardecer</span>
            <span style={{ fontSize: 20, fontWeight: 500 }}>{v.sunset}</span>
          </div>
        </div>
        <div className="note">{v.sunNote}</div>
      </Tile>

      <Tile icon="gauge" title="Presión">
        <div style={{ position: "relative", alignSelf: "center", marginTop: 4 }}>
          <svg viewBox="0 0 120 70" width="140" height="82" aria-hidden="true" style={{ display: "block" }}>
            <path d="M12 62 A48 48 0 0 1 108 62" fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="9" strokeLinecap="round" />
            <path d="M12 62 A48 48 0 0 1 108 62" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" pathLength={100} strokeDasharray={v.pDash} />
          </svg>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, textAlign: "center", lineHeight: 1 }}>
            <span style={{ fontSize: 24, fontWeight: 400 }}>{v.pV}</span>
            <span style={{ display: "block", fontSize: 11, color: "rgba(255,255,255,.82)", marginTop: 2 }}>hPa</span>
          </div>
        </div>
        <div className="note" style={{ marginTop: "auto" }}>
          {v.pNote}
        </div>
      </Tile>

      <Tile icon="leaf" title="Calidad del aire" wide>
        <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
          <span className="big">{v.aqiV}</span>
          <span style={{ fontSize: 20, fontWeight: 500 }}>{v.aqiLabel}</span>
          <span style={{ fontSize: 12, color: "rgba(255,255,255,.8)" }}>Escala OpenWeather 1–5</span>
        </div>
        <div style={{ position: "relative", margin: "4px 0 6px" }}>
          <div style={{ display: "flex", gap: 4, height: 8 }}>
            {AQ_COLORS.map((c) => (
              <span key={c} style={{ flex: 1, borderRadius: 4, background: c }} />
            ))}
          </div>
          <span
            style={{
              position: "absolute",
              top: -4,
              left: v.aqiLeft,
              width: 16,
              height: 16,
              marginLeft: -8,
              borderRadius: "50%",
              background: "#fff",
              border: `3px solid ${v.aqiColor}`,
              boxShadow: "0 2px 8px rgba(0,0,0,.25)",
            }}
          />
        </div>
        <div className="note">{v.aqiNote}</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: "auto" }}>
          {v.comps.map((p) => (
            <span key={p.k} style={{ display: "inline-flex", alignItems: "baseline", gap: 5, padding: "5px 10px", borderRadius: 999, background: "rgba(255,255,255,.1)", fontSize: 12 }}>
              <b style={{ fontWeight: 600 }}>{p.k}</b>
              <span>{p.v}</span>
            </span>
          ))}
        </div>
      </Tile>

      <Tile icon="eye" title="Visibilidad">
        <span className="big">{v.visV}</span>
        <div className="note" style={{ marginTop: "auto" }}>
          {v.visNote}
        </div>
      </Tile>

      <Tile icon="cloud" title="Nubosidad">
        <span className="big">{v.cloudV}</span>
        <Bar pct={v.cloudPct} bg="linear-gradient(90deg,rgba(255,255,255,.55),#fff)" />
        <div className="note">{v.cloudNote}</div>
      </Tile>

      <Tile icon="umbrella" title="Lluvia · 24 h">
        <span className="big">{v.rainV}</span>
        <div className="note" style={{ marginTop: "auto" }}>
          {v.rainNote}
        </div>
      </Tile>

      <Tile icon="moon" title="Luna">
        <div style={{ display: "flex", alignItems: "center", gap: 12, flex: 1 }}>
          {v.moonIcon && <img src={v.moonIcon} width={62} height={62} alt="" style={{ flex: "none" }} />}
          <div style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
            <span style={{ fontSize: 18, fontWeight: 500, lineHeight: 1.2 }}>{v.moonName}</span>
            <span style={{ fontSize: 13, color: "rgba(255,255,255,.85)" }}>{v.moonIll}</span>
          </div>
        </div>
        <div className="note">{v.moonNext}</div>
      </Tile>
    </div>
  );
}
