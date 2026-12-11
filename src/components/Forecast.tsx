import type { Kind } from "../lib/weatherData";
import { weatherIcon } from "../lib/weatherIcons";
import type { View } from "../lib/view";
import Icon from "./Icon";

const muted = (o: number) => `rgba(255,255,255,${o})`;

export function Summary({ view: v, kind, night }: { view: View; kind: Kind; night: boolean }) {
  return (
    <section className="glass card" aria-label="Resumen del día">
      <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
        <img src={weatherIcon(kind, night)} width={56} height={56} alt="" style={{ flex: "none" }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
          <h2 style={{ margin: 0, fontSize: 19, fontWeight: 600, letterSpacing: "-0.01em" }}>{v.summaryTitle}</h2>
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5, color: muted(0.92) }}>{v.summaryText}</p>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(128px,1fr))", gap: 10, marginTop: 16 }}>
        {v.quick.map((s) => (
          <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 16, background: "rgba(255,255,255,.09)" }}>
            <Icon name={s.icon} size={22} stroke={2} style={{ flex: "none", opacity: 0.9 }} />
            <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
              <span style={{ fontSize: 12, color: muted(0.82) }}>{s.label}</span>
              <span style={{ fontSize: 17, fontWeight: 600, whiteSpace: "nowrap" }}>{s.value}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Hourly({ view: v }: { view: View }) {
  return (
    <section className="glass card" aria-label="Pronóstico por horas">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
        <h2 className="cap">
          <Icon name="clock" />
          Pronóstico por horas
        </h2>
        <span style={{ fontSize: 13, color: muted(0.8) }}>Cada 3 horas · próximas 45 h</span>
      </div>
      <div className="scroll" style={{ overflowX: "auto", margin: "14px -8px 0", padding: "0 8px 6px" }}>
        <div style={{ position: "relative", width: 1216 }}>
          <svg width={1216} height={80} aria-hidden="true" style={{ position: "absolute", left: 0, top: 86, display: "block" }}>
            <defs>
              <linearGradient id="hourArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#fff" stopOpacity=".28" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={v.areaD} fill="url(#hourArea)" />
            <path d={v.lineD} fill="none" stroke="rgba(255,255,255,.92)" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
            <path d={v.dotsD} fill="#fff" />
          </svg>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(16,76px)" }}>
            {v.hours.map((h) => (
              <div
                key={h.key}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  padding: "12px 0 10px",
                  borderRadius: 18,
                  background: h.now ? "rgba(255,255,255,.14)" : "transparent",
                }}
              >
                <span style={{ height: 18, fontSize: 13, fontWeight: 600, whiteSpace: "nowrap" }}>{h.time}</span>
                <img src={h.icon} width={40} height={40} alt={h.alt} style={{ marginTop: 8 }} />
                <div style={{ position: "relative", width: "100%", height: 80, marginTop: 8 }}>
                  <span style={{ position: "absolute", left: 0, right: 0, top: h.ty, textAlign: "center", fontSize: 17, fontWeight: 600 }}>{h.temp}°</span>
                </div>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: 12, fontWeight: 600, color: "#bfe4ff", opacity: h.popOp }}>
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z" />
                  </svg>
                  {h.pop}%
                </span>
                <span style={{ marginTop: 6, fontSize: 12, color: muted(0.8), whiteSpace: "nowrap" }}>{h.wind}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Daily({ view: v }: { view: View }) {
  return (
    <section className="glass card" aria-label="Pronóstico de los próximos días">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, flexWrap: "wrap", marginBottom: 6 }}>
        <h2 className="cap">
          <Icon name="calendar" />
          Próximos días
        </h2>
        <span style={{ fontSize: 13, color: muted(0.8) }}>Mínima y máxima</span>
      </div>
      {v.days.map((d) => (
        <div key={d.key} className="day-row">
          <span style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
            <span style={{ fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{d.name}</span>
            <span className="hide-sm" style={{ fontSize: 12, color: muted(0.78) }}>
              {d.date}
            </span>
          </span>
          <span style={{ fontSize: 13, fontWeight: 600, color: "#bfe4ff", textAlign: "right" }}>{d.pop}</span>
          <img src={d.icon} width={32} height={32} alt={d.alt} />
          <span style={{ textAlign: "right", color: muted(0.82) }}>{d.lo}°</span>
          <div className="bar" style={{ overflow: "visible" }}>
            <div style={{ position: "absolute", top: 0, bottom: 0, left: d.left, width: d.width, borderRadius: 3, background: d.grad }}>
              {d.showNow && (
                <span
                  style={{
                    position: "absolute",
                    top: "50%",
                    left: d.nowLeft,
                    width: 12,
                    height: 12,
                    margin: "-6px 0 0 -6px",
                    borderRadius: "50%",
                    background: "#fff",
                    border: "2px solid rgba(20,35,61,.55)",
                  }}
                />
              )}
            </div>
          </div>
          <span style={{ fontWeight: 600 }}>{d.hi}°</span>
        </div>
      ))}
    </section>
  );
}
