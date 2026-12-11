// Datos del clima desde OpenWeatherMap (solo APIs del plan gratuito), siempre a través del proxy /api/owm,
// que agrega la API key del lado del servidor:
//   /data/2.5/weather · /data/2.5/forecast · /data/2.5/air_pollution · /geo/1.0/direct · /geo/1.0/reverse · /map/{layer}/{z}/{x}/{y}.png

export const API_BASE = "/api/owm";

export type Kind = "clear" | "partly" | "clouds" | "drizzle" | "rain" | "storm" | "snow" | "fog";
export type Units = "metric" | "imperial";

export interface Place {
  name: string;
  region: string;
  lat: number;
  lon: number;
  /** Temperatura media aproximada (°C), solo para el modo de ejemplo. */
  base?: number;
}

export interface Hour {
  dt: number;
  temp: number;
  pop: number;
  kind: Kind;
  night: boolean;
  desc: string;
  wind: number | null;
  rain: number;
}

export interface Day {
  date: string;
  min: number;
  max: number;
  pop: number;
  kind: Kind;
  rain: number;
}

export interface Now {
  dt: number;
  temp: number;
  feels: number;
  desc: string;
  kind: Kind;
  night: boolean;
  humidity: number;
  dew: number;
  pressure: number;
  grnd?: number;
  visibility?: number;
  clouds: number;
  wind: number | null;
  gust: number | null;
  deg: number;
  rain1h: number;
  sunrise: number;
  sunset: number;
}

export interface Air {
  aqi: number;
  c: Partial<Record<"pm2_5" | "pm10" | "o3" | "no2" | "so2" | "co", number>>;
}

export interface Model {
  tz: number;
  metric: boolean;
  now: Now;
  hourly: Hour[];
  daily: Day[];
  air: Air | null;
}

// --- Formas mínimas de las respuestas de OWM que usamos ---
interface OwmCondition {
  id: number;
  description: string;
  icon: string;
}
interface OwmCurrent {
  dt: number;
  timezone?: number;
  weather: OwmCondition[];
  main: { temp: number; feels_like: number; humidity: number; pressure: number; grnd_level?: number };
  visibility?: number;
  clouds?: { all: number };
  wind: { speed: number; deg?: number; gust?: number };
  rain?: { "1h"?: number };
  snow?: { "1h"?: number };
  sys: { sunrise: number; sunset: number };
}
interface OwmForecastItem {
  dt: number;
  main: { temp: number };
  weather: OwmCondition[];
  pop?: number;
  wind?: { speed: number };
  rain?: { "3h"?: number };
  snow?: { "3h"?: number };
  sys?: { pod: "d" | "n" };
}
interface OwmForecast {
  list: OwmForecastItem[];
  city?: { timezone: number };
}
interface OwmAir {
  list: { main: { aqi: number }; components: Air["c"] }[];
}
interface OwmGeo {
  name: string;
  local_names?: Record<string, string>;
  lat: number;
  lon: number;
  country: string;
  state?: string;
}

export const LABEL: Record<Kind, string> = {
  clear: "Despejado",
  partly: "Parcialmente nublado",
  clouds: "Nublado",
  drizzle: "Llovizna",
  rain: "Lluvia",
  storm: "Tormenta eléctrica",
  snow: "Nieve",
  fog: "Niebla",
};
const SEV: Record<Kind, number> = { clear: 0, partly: 1, clouds: 2, fog: 3, drizzle: 4, rain: 5, snow: 6, storm: 7 };

// Ciudades locales para el modo de ejemplo y como respaldo de la búsqueda.
const CITIES: Place[] = (
  [
    ["Bogotá", "Cundinamarca, Colombia", 4.711, -74.072, 14],
    ["Medellín", "Antioquia, Colombia", 6.244, -75.581, 22],
    ["Cali", "Valle del Cauca, Colombia", 3.452, -76.532, 24],
    ["Barranquilla", "Atlántico, Colombia", 10.964, -74.796, 28],
    ["Cartagena", "Bolívar, Colombia", 10.391, -75.479, 28],
    ["Bucaramanga", "Santander, Colombia", 7.119, -73.122, 23],
    ["San Gil", "Santander, Colombia", 6.555, -73.134, 24],
    ["Ocamonte", "Santander, Colombia", 6.341, -73.122, 19],
    ["Santa Marta", "Magdalena, Colombia", 11.241, -74.199, 28],
    ["Pereira", "Risaralda, Colombia", 4.813, -75.696, 21],
    ["Manizales", "Caldas, Colombia", 5.07, -75.517, 17],
    ["Villavicencio", "Meta, Colombia", 4.142, -73.627, 26],
    ["Tunja", "Boyacá, Colombia", 5.535, -73.367, 13],
    ["Madrid", "España", 40.416, -3.703, 8],
    ["Ciudad de México", "México", 19.432, -99.133, 15],
    ["Nueva York", "Estados Unidos", 40.713, -74.006, 2],
  ] as const
).map(([name, region, lat, lon, base]) => ({ name, region, lat, lon, base }));

export const cities = (): Place[] => CITIES.slice();

const plain = (s: string) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
export const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

let regionNames: Intl.DisplayNames | null = null;
try {
  regionNames = new Intl.DisplayNames(["es"], { type: "region" });
} catch {
  /* navegador sin Intl.DisplayNames */
}
const country = (c: string) => {
  try {
    return (regionNames && regionNames.of(c)) || c;
  } catch {
    return c;
  }
};

async function get<T>(path: string, params: Record<string, string | number | null | undefined>): Promise<T> {
  const u = new URL(API_BASE + path, window.location.href);
  Object.entries(params).forEach(([k, v]) => v != null && u.searchParams.set(k, String(v)));
  const r = await fetch(u.toString());
  if (!r.ok) throw Object.assign(new Error("HTTP " + r.status), { status: r.status });
  return r.json() as Promise<T>;
}

export function kindOf(id: number): Kind {
  if (id >= 200 && id < 300) return "storm";
  if (id >= 300 && id < 400) return "drizzle";
  if (id >= 500 && id < 600) return id === 511 ? "snow" : id === 500 || id === 520 ? "drizzle" : "rain";
  if (id >= 600 && id < 700) return "snow";
  if (id >= 700 && id < 800) return "fog";
  if (id === 800) return "clear";
  if (id === 801 || id === 802) return "partly";
  return "clouds";
}

// Convierte las 3 respuestas de OWM en el modelo que pinta la página.
function normalize(cur: OwmCurrent, fc: OwmForecast, air: OwmAir | null, units: Units): Model {
  const metric = units !== "imperial";
  const tz = cur.timezone != null ? cur.timezone : (fc.city && fc.city.timezone) || 0;
  const wind = (v: number | undefined) => (v == null ? null : metric ? v * 3.6 : v); // m/s → km/h, o mph
  const dew = (t: number, rh: number) => {
    const c = metric ? t : ((t - 32) * 5) / 9,
      a = 17.62,
      b = 243.12;
    const g = Math.log(Math.max(rh, 1) / 100) + (a * c) / (b + c),
      d = (b * g) / (a - g);
    return metric ? d : (d * 9) / 5 + 32;
  };
  const w0 = cur.weather[0];
  const hourly: Hour[] = fc.list.map((it) => ({
    dt: it.dt,
    temp: it.main.temp,
    pop: Math.round((it.pop || 0) * 100),
    kind: kindOf(it.weather[0].id),
    night: !!(it.sys && it.sys.pod === "n"),
    desc: cap(it.weather[0].description),
    wind: wind(it.wind && it.wind.speed),
    rain: (it.rain && it.rain["3h"]) || (it.snow && it.snow["3h"]) || 0,
  }));
  const dayKey = (dt: number) => new Date((dt + tz) * 1000).toISOString().slice(0, 10);
  const todayK = dayKey(cur.dt);
  const groups: Record<string, Hour[]> = { [todayK]: [] };
  hourly.forEach((h) => {
    const k = dayKey(h.dt);
    (groups[k] = groups[k] || []).push(h);
  });
  const daily: Day[] = Object.keys(groups)
    .sort()
    .filter((k) => k >= todayK)
    .slice(0, 6)
    .map((k) => {
      const hs = groups[k],
        isToday = k === todayK;
      const temps = hs.map((h) => h.temp).concat(isToday ? [cur.main.temp] : []);
      const days = hs.filter((h) => !h.night);
      const pool = days.length ? days : hs;
      const score: Partial<Record<Kind, number>> = {};
      pool.forEach((h) => {
        score[h.kind] = (score[h.kind] || 0) + 1 + SEV[h.kind] * 0.15;
      });
      const kind = ((Object.keys(score) as Kind[]).sort((a, b) => (score[b] || 0) - (score[a] || 0))[0] ||
        kindOf(w0.id)) as Kind;
      return {
        date: k,
        min: Math.min(...temps),
        max: Math.max(...temps),
        pop: hs.length ? Math.max(...hs.map((h) => h.pop)) : 0,
        kind,
        rain: hs.reduce((s, h) => s + h.rain, 0),
      };
    });
  const night = cur.dt < cur.sys.sunrise || cur.dt > cur.sys.sunset;
  const a0 = air && air.list && air.list[0];
  return {
    tz,
    metric,
    now: {
      dt: cur.dt,
      temp: cur.main.temp,
      feels: cur.main.feels_like,
      desc: cap(w0.description),
      kind: kindOf(w0.id),
      night,
      humidity: cur.main.humidity,
      dew: dew(cur.main.temp, cur.main.humidity),
      pressure: cur.main.pressure,
      grnd: cur.main.grnd_level,
      visibility: cur.visibility,
      clouds: (cur.clouds && cur.clouds.all) || 0,
      wind: wind(cur.wind.speed),
      gust: wind(cur.wind.gust),
      deg: cur.wind.deg || 0,
      rain1h: (cur.rain && cur.rain["1h"]) || (cur.snow && cur.snow["1h"]) || 0,
      sunrise: cur.sys.sunrise,
      sunset: cur.sys.sunset,
    },
    hourly: hourly.slice(0, 16),
    daily,
    air: a0 ? { aqi: a0.main.aqi, c: a0.components } : null,
  };
}

export async function load(lat: number, lon: number, units: Units): Promise<Model> {
  const p = { lat, lon, units, lang: "es" };
  const [cur, fc, air] = await Promise.all([
    get<OwmCurrent>("/data/2.5/weather", p),
    get<OwmForecast>("/data/2.5/forecast", p),
    get<OwmAir>("/data/2.5/air_pollution", { lat, lon }).catch(() => null),
  ]);
  return normalize(cur, fc, air, units);
}

function localSearch(q: string): Place[] {
  const t = plain(q);
  return CITIES.filter((c) => plain(c.name).includes(t) || plain(c.region).includes(t)).slice(0, 5);
}

export async function search(q: string): Promise<Place[]> {
  if (!q || q.trim().length < 2) return [];
  try {
    const r = await get<OwmGeo[]>("/geo/1.0/direct", { q, limit: 5 });
    return r.map((p) => ({
      name: (p.local_names && p.local_names.es) || p.name,
      region: [p.state, country(p.country)].filter(Boolean).join(", "),
      lat: p.lat,
      lon: p.lon,
    }));
  } catch {
    return localSearch(q); // sin conexión con el proxy: cae a la lista local
  }
}

/** Ubicación aproximada por IP (función /api/geo de Vercel). null si no está disponible, p. ej. en desarrollo. */
export async function ipLocation(): Promise<{ lat: number; lon: number } | null> {
  try {
    const r = await fetch("/api/geo");
    if (!r.ok) return null;
    const j = (await r.json()) as { lat?: number; lon?: number };
    return typeof j.lat === "number" && typeof j.lon === "number" ? { lat: j.lat, lon: j.lon } : null;
  } catch {
    return null;
  }
}

export async function reverse(lat: number, lon: number): Promise<Pick<Place, "name" | "region">> {
  try {
    const r = await get<OwmGeo[]>("/geo/1.0/reverse", { lat, lon, limit: 1 });
    if (r[0])
      return {
        name: (r[0].local_names && r[0].local_names.es) || r[0].name,
        region: [r[0].state, country(r[0].country)].filter(Boolean).join(", "),
      };
  } catch {
    /* sin conexión */
  }
  return { name: "Mi ubicación", region: lat.toFixed(2) + ", " + lon.toFixed(2) };
}

// Datos de ejemplo con la misma forma que las respuestas de OWM (se procesan con normalize).
export function demo(place: Place | null, units: Units): Model {
  const metric = units !== "imperial",
    tz = -18000,
    now = Math.floor(Date.now() / 1000);
  const midnight = now - ((((now + tz) % 86400) + 86400) % 86400);
  const base = place && place.base != null ? place.base : 19,
    cold = base < 5;
  const tC = (dt: number) => {
    const h = ((((dt + tz) / 3600) % 24) + 24) % 24;
    return base + 5 * Math.sin(((h - 9) / 24) * 2 * Math.PI);
  };
  const T = (c: number) => (metric ? c : (c * 9) / 5 + 32),
    V = (ms: number) => (metric ? ms : ms * 2.237);
  const PLAN = [
    [800, 801, 501, 802],
    [803, 500, 211, 804],
    [800, 800, 801, 800],
    [804, 803, 500, 500],
    [701, 802, 801, 800],
    [802, 501, 501, 803],
    [801, 802, 800, 800],
  ];
  const idAt = (dt: number) => {
    const d = Math.floor((dt - midnight) / 86400),
      h = ((((dt + tz) / 3600) % 24) + 24) % 24;
    let id = PLAN[Math.max(0, d) % PLAN.length][h < 9 ? 0 : h < 13 ? 1 : h < 19 ? 2 : 3];
    if (cold && id >= 500 && id < 600) id = id === 500 ? 600 : 601;
    return id;
  };
  const POP = (id: number) =>
    id < 300 ? 0.85 : id < 600 ? (id === 500 ? 0.45 : 0.72) : id < 700 ? 0.6 : id === 800 ? 0 : id < 803 ? 0.08 : 0.2;
  const DESC: Record<number, string> = {
    211: "tormenta",
    500: "lluvia ligera",
    501: "lluvia moderada",
    600: "nevada ligera",
    601: "nieve",
    701: "neblina",
    800: "cielo claro",
    801: "algo de nubes",
    802: "nubes dispersas",
    803: "muy nuboso",
    804: "nubes",
  };
  const sun = (d: number) => ({ sunrise: midnight + d * 86400 + 5.75 * 3600, sunset: midnight + d * 86400 + 17.9 * 3600 });
  const w = (id: number): OwmCondition[] => [{ id, description: DESC[id] || "nubes", icon: "" }];
  const s0 = sun(0),
    id0 = idAt(now);
  const cur: OwmCurrent = {
    dt: now,
    timezone: tz,
    weather: w(id0),
    main: { temp: T(tC(now)), feels_like: T(tC(now) - 0.8), humidity: 74, pressure: 1014, grnd_level: 852 },
    visibility: id0 === 701 ? 3200 : 10000,
    clouds: { all: id0 === 800 ? 6 : id0 < 803 ? 38 : 82 },
    wind: { speed: V(3.4), deg: 62, gust: V(6.1) },
    rain: id0 >= 500 && id0 < 600 ? { "1h": 0.6 } : undefined,
    sys: { sunrise: s0.sunrise, sunset: s0.sunset },
  };
  const start = Math.ceil(now / 10800) * 10800;
  const list: OwmForecastItem[] = Array.from({ length: 40 }, (_, i) => {
    const dt = start + i * 10800,
      id = idAt(dt),
      d = Math.floor((dt - midnight) / 86400),
      s = sun(d);
    return {
      dt,
      main: { temp: T(tC(dt)) },
      weather: w(id),
      pop: POP(id),
      wind: { speed: V(2.2 + 2.6 * Math.abs(Math.sin(i * 0.7))) },
      rain: id >= 500 && id < 600 ? { "3h": id === 500 ? 0.8 : 2.6 } : id < 300 ? { "3h": 5.4 } : undefined,
      sys: { pod: dt > s.sunrise && dt < s.sunset ? "d" : "n" },
    };
  });
  const air: OwmAir = {
    list: [{ main: { aqi: 2 }, components: { pm2_5: 11.4, pm10: 19.8, o3: 46.2, no2: 8.3, so2: 1.9, co: 233.6 } }],
  };
  return normalize(cur, { list, city: { timezone: tz } }, air, units);
}

// Fase lunar calculada localmente (no requiere API).
export function moon(ts: number) {
  const syn = 29.530588853,
    ref = Date.UTC(2000, 0, 6, 18, 14) / 1000;
  let age = ((ts - ref) / 86400) % syn;
  if (age < 0) age += syn;
  const f = age / syn,
    illum = (1 - Math.cos(2 * Math.PI * f)) / 2;
  const name =
    f < 0.03 || f > 0.97
      ? "Luna nueva"
      : f < 0.22
        ? "Luna creciente"
        : f < 0.28
          ? "Cuarto creciente"
          : f < 0.47
            ? "Gibosa creciente"
            : f < 0.53
              ? "Luna llena"
              : f < 0.72
                ? "Gibosa menguante"
                : f < 0.78
                  ? "Cuarto menguante"
                  : "Luna menguante";
  return { frac: f, illum, name, toFull: ((0.5 - f + 1) % 1) * syn };
}
