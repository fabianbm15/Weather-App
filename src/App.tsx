import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as W from "./lib/weatherData";
import type { Model, Place } from "./lib/weatherData";
import { mountScene, type Scene } from "./lib/weatherScene";
import { buildView, SKY, type LayerId } from "./lib/view";
import Header from "./components/Header";
import SavedCities from "./components/SavedCities";
import Hero from "./components/Hero";
import { Summary, Hourly, Daily } from "./components/Forecast";
import Tiles from "./components/Tiles";
import WeatherMap from "./components/WeatherMap";

type Unit = "C" | "F";

const DEFAULT_CITY = "Bogotá";

const read = <T,>(k: string): T | null => {
  try {
    return JSON.parse(localStorage.getItem(k) || "null") as T | null;
  } catch {
    return null;
  }
};
const store = (k: string, v: unknown) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* almacenamiento lleno o bloqueado */
  }
};
const same = (a: Place | null, b: Place | null) =>
  !!(a && b && Math.abs(a.lat - b.lat) < 0.01 && Math.abs(a.lon - b.lon) < 0.01);

export default function App() {
  const [place, setPlace] = useState<Place | null>(null);
  const [unit, setUnit] = useState<Unit>(() => (read<Unit>("clima-unit") === "F" ? "F" : "C"));
  const [model, setModel] = useState<Model | null>(null);
  const [demo, setDemo] = useState(false);
  const [status, setStatus] = useState("Cargando…");
  const [cities, setCities] = useState<Place[]>(() => {
    const c = read<Place[]>("clima-cities");
    return Array.isArray(c) ? c : [];
  });
  const [layer, setLayer] = useState<LayerId>("precipitation_new");

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<Scene | null>(null);
  const reqId = useRef(0);

  const load = useCallback(async (p: Place, u: Unit) => {
    const id = ++reqId.current;
    setPlace(p);
    setUnit(u);
    setStatus("Actualizando…");
    store("clima-place", p);
    store("clima-unit", u);
    const units = u === "F" ? "imperial" : "metric";
    try {
      const m = await W.load(p.lat, p.lon, units);
      if (id !== reqId.current) return; // llegó una petición más reciente
      setModel(m);
      setDemo(false);
      setStatus("Actualizado " + new Date().toLocaleTimeString("es-CO", { hour: "numeric", minute: "2-digit" }));
    } catch {
      if (id !== reqId.current) return;
      setModel(W.demo(p, units));
      setDemo(true);
      setStatus("Sin conexión con el servidor · datos de ejemplo");
    }
  }, []);

  // Arranque: última ciudad vista, o la ciudad por defecto.
  useEffect(() => {
    const saved = read<Place>("clima-place");
    const start: Promise<Place> =
      saved && saved.lat != null
        ? Promise.resolve(saved)
        : W.search(DEFAULT_CITY)
            .catch(() => [])
            .then((r) => r[0] || W.cities()[0]);
    start.then((p) => load(p, unit));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cielo animado de fondo.
  useEffect(() => {
    if (!canvasRef.current) return;
    const scene = mountScene(canvasRef.current);
    sceneRef.current = scene;
    return () => {
      scene.destroy();
      sceneRef.current = null;
    };
  }, []);

  const kind = model ? model.now.kind : "partly";
  const night = model ? model.now.night : false;
  useEffect(() => {
    sceneRef.current?.set({ kind, night });
  }, [kind, night]);

  const metric = unit !== "F";
  const view = useMemo(() => buildView(model, place, metric, layer), [model, place, metric, layer]);

  const changeUnit = (u: Unit) => {
    if (u !== unit && place) load(place, u);
  };
  const saveCity = () => {
    if (!place) return;
    const cs = cities.concat([place]).slice(-8);
    store("clima-cities", cs);
    setCities(cs);
  };
  const removeCity = (c: Place) => {
    const cs = cities.filter((x) => !same(x, c));
    store("clima-cities", cs);
    setCities(cs);
  };
  const locate = () => {
    if (!navigator.geolocation) return setStatus("Tu navegador no permite ubicación");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude,
          lon = pos.coords.longitude;
        const info = await W.reverse(lat, lon);
        load({ ...info, lat, lon }, unit);
      },
      () => setStatus("Permiso de ubicación denegado"),
    );
  };

  return (
    <div style={{ minHeight: "100vh", position: "relative", backgroundImage: SKY[kind][night ? 1 : 0], backgroundAttachment: "fixed" }}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{ position: "fixed", inset: 0, width: "100%", height: "100%", display: "block", pointerEvents: "none" }}
      />
      <div
        style={{
          position: "relative",
          maxWidth: 1240,
          margin: "0 auto",
          padding: "20px clamp(14px,3vw,28px) 40px",
          display: "flex",
          flexDirection: "column",
          gap: 18,
        }}
      >
        <Header
          metric={metric}
          onPick={(p) => load(p, unit)}
          onLocate={locate}
          onRefresh={() => place && load(place, unit)}
          onUnit={changeUnit}
        />
        <SavedCities
          cities={cities}
          isCurrent={(c) => same(c, place)}
          canSave={!!place && !cities.some((c) => same(c, place))}
          onPick={(c) => load(c, unit)}
          onRemove={removeCity}
          onSave={saveCity}
        />

        <main style={{ display: "flex", flexWrap: "wrap", gap: 20, alignItems: "flex-start" }}>
          <Hero place={place} view={view} kind={kind} night={night} metric={metric} status={status} demo={demo} />

          <div style={{ flex: "999 1 560px", minWidth: 0, display: "flex", flexDirection: "column", gap: 18 }}>
            <Summary view={view} kind={kind} night={night} />
            <Hourly view={view} />
            <Daily view={view} />
            <Tiles view={view} metric={metric} />
            <WeatherMap view={view} placeName={place ? place.name : ""} layer={layer} onLayer={setLayer} />
            <footer
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 10,
                padding: "4px 4px 0",
                fontSize: 13,
                color: "rgba(255,255,255,.88)",
                lineHeight: 1.5,
              }}
            >
              <span>
                Datos:{" "}
                <a href="https://openweathermap.org" target="_blank" rel="noopener">
                  OpenWeatherMap
                </a>
                , plan gratuito: Current Weather, 5 Day / 3 Hour Forecast, Air Pollution, Geocoding y Weather Maps 1.0.
              </span>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}
