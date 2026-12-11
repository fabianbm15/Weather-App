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
import Author from "./components/Author";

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
// Posición del dispositivo; acepta una lectura de hasta 10 min para responder rápido.
const getPosition = () =>
  new Promise<GeolocationPosition>((resolve, reject) => {
    if (!navigator.geolocation) return reject({ code: 2 });
    navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 15000, maximumAge: 600000 });
  });
const GEO_ERROR: Record<number, string> = {
  1: "Permiso de ubicación denegado",
  2: "Ubicación no disponible: revisa que la ubicación del sistema esté activada",
  3: "Se agotó el tiempo buscando tu ubicación",
};
const geoPermission = async (): Promise<PermissionState | "unknown"> => {
  try {
    return (await navigator.permissions.query({ name: "geolocation" })).state;
  } catch {
    return "unknown";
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

  /** Carga el clima de `p`. `note` se agrega al estado (p. ej. "ubicación aproximada"). */
  const load = useCallback(async (p: Place, u: Unit, note?: string) => {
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
      setStatus(
        "Actualizado " + new Date().toLocaleTimeString("es-CO", { hour: "numeric", minute: "2-digit" }) + (note ? " · " + note : ""),
      );
    } catch {
      if (id !== reqId.current) return;
      setModel(W.demo(p, units));
      setDemo(true);
      setStatus("Sin conexión con el servidor · datos de ejemplo");
    }
  }, []);

  // Ubicación actual: "clima-follow" recuerda que el usuario quiere ver dónde está, hasta que elija otra ciudad.
  // Si el navegador no logra dar la posición (sin GPS, ubicación del sistema apagada, tiempo agotado),
  // usa la ubicación aproximada por IP. Si el usuario negó el permiso, no la busca por otro medio.
  const locate = useCallback(
    async (u: Unit, fallback?: Place) => {
      const id = ++reqId.current;
      setStatus("Buscando tu ubicación…");
      let coords: { lat: number; lon: number } | null = null,
        note: string | undefined,
        error = "";
      try {
        const pos = await getPosition();
        coords = { lat: pos.coords.latitude, lon: pos.coords.longitude };
      } catch (e) {
        const code = (e as { code?: number }).code || 2;
        error = GEO_ERROR[code] || GEO_ERROR[2];
        if (code !== 1) {
          coords = await W.ipLocation();
          if (coords) note = "ubicación aproximada";
        }
      }
      if (id !== reqId.current) return; // eligió otra ciudad mientras tanto
      if (coords) {
        const { lat, lon } = coords;
        const info = await W.reverse(lat, lon);
        if (id !== reqId.current) return;
        store("clima-follow", true);
        load({ ...info, lat, lon }, u, note);
      } else if (fallback) load(fallback, u, error.toLowerCase());
      else setStatus(error);
    },
    [load],
  );
  const pick = (p: Place, u: Unit = unit) => {
    store("clima-follow", false);
    load(p, u);
  };

  // Arranque: si hay permiso de ubicación (y el usuario no eligió otra ciudad), su ubicación;
  // si no, la última ciudad vista o la ciudad por defecto.
  useEffect(() => {
    (async () => {
      const saved = read<Place>("clima-place");
      const fallback: Place =
        saved && saved.lat != null
          ? saved
          : await W.search(DEFAULT_CITY)
              .catch(() => [])
              .then((r) => r[0] || W.cities()[0]);
      const follow = read<boolean>("clima-follow");
      const perm = await geoPermission();
      const useGeo = perm !== "denied" && (follow === true || (follow == null && (perm === "granted" || !saved)));
      if (useGeo) locate(unit, fallback);
      else load(fallback, unit);
    })();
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
  const view = useMemo(() => buildView(model, place, metric), [model, place, metric]);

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
          onPick={(p) => pick(p)}
          onLocate={() => locate(unit)}
          onRefresh={() => place && load(place, unit)}
          onUnit={changeUnit}
        />
        <SavedCities
          cities={cities}
          isCurrent={(c) => same(c, place)}
          canSave={!!place && !cities.some((c) => same(c, place))}
          onPick={(c) => pick(c)}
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
            <WeatherMap place={place} layer={layer} onLayer={setLayer} />
            <Author />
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
                textShadow: "0 1px 3px rgba(0,12,30,.5)",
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
