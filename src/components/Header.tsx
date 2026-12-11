import { useEffect, useRef, useState } from "react";
import { search, type Place } from "../lib/weatherData";
import { weatherIcon } from "../lib/weatherIcons";
import Icon from "./Icon";

interface Props {
  metric: boolean;
  onPick: (p: Place) => void;
  onLocate: () => void;
  onRefresh: () => void;
  onUnit: (u: "C" | "F") => void;
}

export default function Header({ metric, onPick, onLocate, onRefresh, onUnit }: Props) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Place[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const latestQ = useRef("");

  useEffect(() => () => clearTimeout(timer.current), []);

  const onQuery = (value: string) => {
    setQ(value);
    latestQ.current = value;
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      const res = await search(value).catch(() => []);
      if (latestQ.current === value) setResults(res);
    }, 300);
  };
  const pick = (p: Place) => {
    setQ("");
    latestQ.current = "";
    setResults([]);
    onPick(p);
  };

  const hasResults = results.length > 0 && q.trim().length > 1;
  const unitBtn = (on: boolean) => ({
    height: 36,
    minWidth: 46,
    border: 0,
    borderRadius: 999,
    cursor: "pointer",
    fontWeight: 600,
    background: on ? "#fff" : "transparent",
    color: on ? "#14233d" : "#fff",
    transition: "background .2s",
  });

  return (
    <header style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginRight: "auto" }}>
        <img src={weatherIcon("partly", false)} width={40} height={40} alt="" />
        <span style={{ fontSize: 21, fontWeight: 600, letterSpacing: "-0.01em" }}>Clima</span>
      </div>
      <div style={{ position: "relative", flex: "1 1 240px", maxWidth: 440 }}>
        <label htmlFor="clima-q" className="sr-only">
          Buscar ciudad
        </label>
        <Icon name="search" size={18} stroke={2} style={{ position: "absolute", left: 16, top: 13, opacity: 0.85 }} />
        <input
          id="clima-q"
          value={q}
          onChange={(e) => onQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && hasResults) pick(results[0]);
            if (e.key === "Escape") {
              setResults([]);
              onQuery("");
            }
          }}
          placeholder="Buscar ciudad…"
          autoComplete="off"
          style={{
            width: "100%",
            height: 44,
            padding: "0 16px 0 44px",
            borderRadius: 999,
            border: "1px solid rgba(255,255,255,.24)",
            background: "rgba(255,255,255,.14)",
            outline: "none",
            fontSize: 15,
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
          }}
        />
        {hasResults && (
          <div
            style={{
              position: "absolute",
              top: 52,
              left: 0,
              right: 0,
              zIndex: 30,
              padding: 6,
              borderRadius: 20,
              background: "rgba(14,24,42,.88)",
              border: "1px solid rgba(255,255,255,.16)",
              backdropFilter: "blur(22px)",
              WebkitBackdropFilter: "blur(22px)",
              boxShadow: "0 18px 40px rgba(0,0,0,.3)",
            }}
          >
            {results.map((r) => (
              <button key={`${r.lat},${r.lon}`} className="result" onClick={() => pick(r)}>
                <Icon name="pin" size={18} stroke={2} style={{ flex: "none", opacity: 0.8 }} />
                <span style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
                  <span style={{ fontWeight: 600 }}>{r.name}</span>
                  <span style={{ fontSize: 13, color: "rgba(255,255,255,.78)" }}>{r.region}</span>
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
      <button className="ibtn" onClick={onLocate} aria-label="Usar mi ubicación" title="Usar mi ubicación">
        <Icon name="locate" size={20} stroke={2} />
      </button>
      <button className="ibtn" onClick={onRefresh} aria-label="Actualizar" title="Actualizar">
        <Icon name="refresh" size={19} stroke={2} />
      </button>
      <div
        role="group"
        aria-label="Unidades de temperatura"
        style={{ display: "flex", padding: 3, borderRadius: 999, background: "rgba(255,255,255,.12)", border: "1px solid rgba(255,255,255,.22)", flex: "none" }}
      >
        <button onClick={() => onUnit("C")} aria-pressed={metric} style={unitBtn(metric)}>
          °C
        </button>
        <button onClick={() => onUnit("F")} aria-pressed={!metric} style={unitBtn(!metric)}>
          °F
        </button>
      </div>
    </header>
  );
}
