// Convierte el modelo del clima en los textos, colores y geometrías que pinta la página.
import { API_BASE, LABEL, cap, moon, type Kind, type Model, type Place } from "./weatherData";
import { moonIcon, weatherIcon } from "./weatherIcons";

export const SKY: Record<Kind, [string, string]> = {
  clear: ["linear-gradient(180deg,#1767d2 0%,#3d8ff0 45%,#86c4ff 100%)", "linear-gradient(180deg,#060b22 0%,#14204a 50%,#2a3b72 100%)"],
  partly: ["linear-gradient(180deg,#2a6fc9 0%,#5f9be0 50%,#a7cdf2 100%)", "linear-gradient(180deg,#0b1229 0%,#1c2a52 55%,#34456f 100%)"],
  clouds: ["linear-gradient(180deg,#4f6884 0%,#7890a9 55%,#a3b4c6 100%)", "linear-gradient(180deg,#141a24 0%,#252e3c 55%,#3a4556 100%)"],
  drizzle: ["linear-gradient(180deg,#43586e 0%,#6a8197 55%,#8ea2b4 100%)", "linear-gradient(180deg,#10161f 0%,#1f2a37 55%,#33404f 100%)"],
  rain: ["linear-gradient(180deg,#334659 0%,#536a7f 55%,#7489a0 100%)", "linear-gradient(180deg,#0b1018 0%,#18222e 55%,#283544 100%)"],
  storm: ["linear-gradient(180deg,#1d1f2e 0%,#36344b 55%,#55506c 100%)", "linear-gradient(180deg,#08080f 0%,#18172a 55%,#2b2944 100%)"],
  snow: ["linear-gradient(180deg,#56708f 0%,#7f99b6 55%,#a9bfd5 100%)", "linear-gradient(180deg,#1b2440 0%,#33416a 55%,#52628f 100%)"],
  fog: ["linear-gradient(180deg,#5f6b78 0%,#808b96 55%,#a2abb4 100%)", "linear-gradient(180deg,#1d2228 0%,#2f353c 55%,#454c54 100%)"],
};

const STOPS: [number, [number, number, number]][] = [
  [-5, [157, 184, 255]],
  [5, [124, 202, 255]],
  [14, [127, 224, 196]],
  [20, [255, 224, 122]],
  [26, [255, 177, 92]],
  [32, [255, 122, 89]],
];

export const AQ = [
  { label: "Buena", color: "#4cd97b", note: "Aire limpio, ideal para actividades al aire libre." },
  { label: "Aceptable", color: "#b7e34a", note: "Calidad aceptable; las personas muy sensibles podrían notar molestias." },
  { label: "Moderada", color: "#ffd23f", note: "Si eres sensible, reduce el esfuerzo prolongado al aire libre." },
  { label: "Mala", color: "#ff8a3d", note: "Evita el ejercicio intenso al aire libre." },
  { label: "Muy mala", color: "#e8475f", note: "Reduce al mínimo el tiempo al aire libre." },
];

export const LAYERS = [
  { id: "precipitation_new", name: "Lluvia", legend: "linear-gradient(90deg,rgba(120,180,255,.35),#4f8cff,#8a4fff,#ff4fd8)", lo: "0 mm", hi: "140 mm" },
  { id: "clouds_new", name: "Nubes", legend: "linear-gradient(90deg,rgba(255,255,255,.12),#fff)", lo: "0 %", hi: "100 %" },
  { id: "temp_new", name: "Temperatura", legend: "linear-gradient(90deg,#8a2be2,#3b82f6,#22d3ee,#facc15,#f97316,#dc2626)", lo: "-40 °C", hi: "40 °C" },
  { id: "wind_new", name: "Viento", legend: "linear-gradient(90deg,rgba(255,255,255,.12),#c4b5fd,#7c3aed)", lo: "0 m/s", hi: "100 m/s" },
] as const;
export type LayerId = (typeof LAYERS)[number]["id"];

export type QuickIcon = "umbrella" | "wind" | "droplet" | "leaf";

export interface HourView {
  key: number;
  time: string;
  icon: string;
  alt: string;
  temp: string | number;
  ty: number;
  pop: number;
  popOp: number;
  wind: string;
  now: boolean;
}
export interface DayView {
  key: string;
  name: string;
  date: string;
  pop: string;
  icon: string;
  alt: string;
  lo: string | number;
  hi: string | number;
  left: string;
  width: string;
  grad: string;
  showNow: boolean;
  nowLeft: string;
}
export interface Tile {
  key: string;
  dx: number;
  dy: number;
  src: string;
}

export interface View {
  temp: string | number;
  condition: string;
  hi: string | number;
  lo: string | number;
  feels: string | number;
  dateLine: string;
  summaryTitle: string;
  summaryText: string;
  quick: { icon: QuickIcon; label: string; value: string }[];
  hours: HourView[];
  lineD: string;
  areaD: string;
  dotsD: string;
  days: DayView[];
  windV: string | number;
  windRot: number;
  windNote: string;
  humV: string;
  humPct: string;
  humNote: string;
  feelsV: string;
  feelsNote: string;
  sunrise: string;
  sunset: string;
  dayLen: string;
  sunNote: string;
  sunDash: string;
  sunX: number;
  sunY: number;
  sunOp: number;
  pV: string | number;
  pDash: string;
  pNote: string;
  aqiV: string | number;
  aqiLabel: string;
  aqiNote: string;
  aqiLeft: string;
  aqiColor: string;
  comps: { k: string; v: string }[];
  visV: string;
  visNote: string;
  cloudV: string;
  cloudPct: string;
  cloudNote: string;
  rainV: string;
  rainNote: string;
  moonIcon: string;
  moonName: string;
  moonIll: string;
  moonNext: string;
  tiles: Tile[];
  overlays: Tile[];
}

const EMPTY: View = {
  temp: "—", condition: "—", hi: "—", lo: "—", feels: "—", dateLine: "",
  summaryTitle: "Cargando el clima…", summaryText: "", quick: [],
  hours: [], lineD: "", areaD: "", dotsD: "", days: [],
  windV: "—", windRot: 0, windNote: "", humV: "—", humPct: "0%", humNote: "", feelsV: "—", feelsNote: "",
  sunrise: "—", sunset: "—", dayLen: "—", sunNote: "", sunDash: "0 100", sunX: 20, sunY: 110, sunOp: 0.35,
  pV: "—", pDash: "0 100", pNote: "", aqiV: "—", aqiLabel: "Sin datos", aqiNote: "", aqiLeft: "10%", aqiColor: "#4cd97b", comps: [],
  visV: "—", visNote: "", cloudV: "—", cloudPct: "0%", cloudNote: "", rainV: "—", rainNote: "",
  moonIcon: "", moonName: "—", moonIll: "", moonNext: "",
  tiles: [], overlays: [],
};

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const r = (v: number | null | undefined) => (v == null || isNaN(v) ? "—" : Math.round(v));
const dur = (sec: number) => {
  const mins = Math.max(0, Math.round(sec / 60));
  return Math.floor(mins / 60) + " h " + (mins % 60) + " min";
};

export function buildView(m: Model | null, place: Place | null, metric: boolean, layerId: LayerId): View {
  if (!m || !place) return EMPTY;
  const v: View = { ...EMPTY };
  const tz = m.tz;
  const T = (ts: number, o?: Intl.DateTimeFormatOptions) =>
    new Date((ts + tz) * 1000).toLocaleTimeString("es-CO", { timeZone: "UTC", ...(o || { hour: "numeric", minute: "2-digit" }) });
  const toC = (t: number) => (metric ? t : ((t - 32) * 5) / 9);
  const wu = metric ? "km/h" : "mph";
  const tc = (t: number) => {
    const c = toC(t),
      i = STOPS.findIndex((x) => c <= x[0]);
    if (i === 0) return "rgb(" + STOPS[0][1] + ")";
    if (i < 0) return "rgb(" + STOPS[STOPS.length - 1][1] + ")";
    const a = STOPS[i - 1],
      b = STOPS[i],
      f = (c - a[0]) / (b[0] - a[0]);
    return "rgb(" + a[1].map((x, j) => Math.round(x + (b[1][j] - x) * f)) + ")";
  };

  const n = m.now,
    today = m.daily[0] || { min: n.temp, max: n.temp, pop: 0 };
  v.condition = n.desc;
  v.temp = r(n.temp);
  v.hi = r(today.max);
  v.lo = r(today.min);
  v.feels = r(n.feels);
  v.dateLine =
    cap(new Date((n.dt + tz) * 1000).toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })) +
    " · " +
    T(n.dt);

  // Resumen
  const next = m.hourly.slice(0, 8).find((h) => h.pop >= 40);
  const maxWind = Math.max(...m.hourly.slice(0, 8).map((h) => h.wind || 0));
  v.summaryTitle = v.condition + " en " + place.name;
  v.summaryText = [
    next
      ? (next.pop >= 70 ? "Lluvia muy probable" : "Posibles lluvias") + " hacia las " + T(next.dt, { hour: "numeric" }) + " (" + next.pop + " %)."
      : "Sin lluvias importantes en las próximas 24 horas.",
    "Máxima de " + r(today.max) + "° y mínima de " + r(today.min) + "°.",
    maxWind >= (metric ? 30 : 19) ? "Viento de hasta " + r(maxWind) + " " + wu + "." : "",
  ]
    .filter(Boolean)
    .join(" ");
  const aq = m.air;
  v.quick = [
    { icon: "umbrella", label: "Lluvia hoy", value: today.pop + " %" },
    { icon: "wind", label: "Viento", value: r(n.wind) + " " + wu },
    { icon: "droplet", label: "Humedad", value: r(n.humidity) + " %" },
    { icon: "leaf", label: "Aire", value: aq ? AQ[clamp(aq.aqi, 1, 5) - 1].label : "—" },
  ];

  // Por horas (columna de 76 px, curva suavizada)
  const hs = [
    { dt: n.dt, temp: n.temp, pop: m.hourly[0] ? m.hourly[0].pop : 0, kind: n.kind, night: n.night, wind: n.wind, desc: v.condition, now: true },
    ...m.hourly.slice(0, 15).map((h) => ({ ...h, now: false })),
  ];
  const temps = hs.map((h) => h.temp),
    mx = Math.max(...temps),
    mn = Math.min(...temps),
    sp = mx - mn || 1;
  const pts = hs.map((h, i): [number, number] => [i * 76 + 38, 30 + ((mx - h.temp) / sp) * 40]);
  v.lineD = pts.reduce((d, p, i, a) => {
    if (!i) return "M" + p[0] + " " + p[1].toFixed(1);
    const p0 = a[i - 2] || a[i - 1],
      p1 = a[i - 1],
      p3 = a[i + 1] || p;
    const c1 = [p1[0] + (p[0] - p0[0]) / 6, p1[1] + (p[1] - p0[1]) / 6],
      c2 = [p[0] - (p3[0] - p1[0]) / 6, p[1] - (p3[1] - p1[1]) / 6];
    return d + " C" + c1[0].toFixed(1) + " " + c1[1].toFixed(1) + " " + c2[0].toFixed(1) + " " + c2[1].toFixed(1) + " " + p[0] + " " + p[1].toFixed(1);
  }, "");
  v.areaD = v.lineD + " L" + pts[pts.length - 1][0] + " 80 L" + pts[0][0] + " 80 Z";
  v.dotsD = pts.map((p) => "M" + (p[0] - 3.5) + " " + p[1].toFixed(1) + " a3.5 3.5 0 1 0 7 0 a3.5 3.5 0 1 0 -7 0").join(" ");
  v.hours = hs.map((h, i) => ({
    key: h.dt,
    time: h.now ? "Ahora" : T(h.dt, { hour: "numeric" }),
    icon: weatherIcon(h.kind, h.night),
    alt: h.desc || LABEL[h.kind],
    temp: r(h.temp),
    ty: Math.round(pts[i][1] - 28),
    pop: h.pop,
    popOp: h.pop >= 20 ? 1 : 0.6,
    wind: r(h.wind) + " " + wu,
    now: h.now,
  }));

  // Próximos días
  const gMin = Math.min(...m.daily.map((d) => d.min)),
    gMax = Math.max(...m.daily.map((d) => d.max)),
    gs = gMax - gMin || 1;
  v.days = m.daily.map((d, i) => {
    const dt = new Date(d.date + "T12:00:00Z");
    return {
      key: d.date,
      name: i === 0 ? "Hoy" : i === 1 ? "Mañana" : cap(dt.toLocaleDateString("es-CO", { weekday: "long", timeZone: "UTC" })),
      date: dt.toLocaleDateString("es-CO", { day: "numeric", month: "short", timeZone: "UTC" }).replace(".", ""),
      pop: d.pop >= 10 ? d.pop + "%" : "",
      icon: weatherIcon(i === 0 ? n.kind : d.kind, false),
      alt: LABEL[d.kind],
      lo: r(d.min),
      hi: r(d.max),
      left: (((d.min - gMin) / gs) * 100).toFixed(1) + "%",
      width: Math.max(6, ((d.max - d.min) / gs) * 100).toFixed(1) + "%",
      grad: "linear-gradient(90deg," + tc(d.min) + "," + tc(d.max) + ")",
      showNow: i === 0,
      nowLeft: clamp(((n.temp - d.min) / (d.max - d.min || 1)) * 100, 0, 100).toFixed(1) + "%",
    };
  });

  // Viento
  const dirs = ["norte", "noreste", "este", "sureste", "sur", "suroeste", "oeste", "noroeste"];
  const kmh = (metric ? n.wind : (n.wind || 0) * 1.609) || 0;
  const bf = kmh < 2 ? "Calma" : kmh < 12 ? "Brisa ligera" : kmh < 29 ? "Brisa moderada" : kmh < 50 ? "Viento fuerte" : "Viento muy fuerte";
  v.windV = r(n.wind);
  v.windRot = Math.round((n.deg + 180) % 360);
  v.windNote = bf + ", viene del " + dirs[Math.round(n.deg / 45) % 8] + (n.gust ? ". Ráfagas de " + r(n.gust) + " " + wu + "." : ".");

  // Humedad y sensación
  v.humV = r(n.humidity) + "%";
  v.humPct = clamp(n.humidity, 0, 100) + "%";
  v.humNote = "Punto de rocío de " + r(n.dew) + "°.";
  const diff = toC(n.feels) - toC(n.temp);
  v.feelsV = r(n.feels) + "°";
  v.feelsNote = diff <= -2 ? "El viento hace que se sienta más fresco." : diff >= 2 ? "La humedad hace que se sienta más cálido." : "Similar a la temperatura real.";

  // Sol
  const p = clamp((n.dt - n.sunrise) / (n.sunset - n.sunrise), 0, 1),
    up = n.dt >= n.sunrise && n.dt <= n.sunset;
  v.sunrise = T(n.sunrise);
  v.sunset = T(n.sunset);
  v.dayLen = dur(n.sunset - n.sunrise);
  v.sunDash = (p * 100).toFixed(1) + " 100";
  v.sunX = +(150 - 130 * Math.cos(Math.PI * p)).toFixed(1);
  v.sunY = +(110 - 90 * Math.sin(Math.PI * p)).toFixed(1);
  v.sunOp = up ? 1 : 0.35;
  v.sunNote = up ? "Quedan " + dur(n.sunset - n.dt) + " de luz." : n.dt > n.sunset ? "El sol ya se ocultó." : "Aún no amanece.";

  // Presión
  const pv = clamp((n.pressure - 970) / 80, 0, 1);
  v.pV = r(n.pressure);
  v.pDash = (pv * 100).toFixed(1) + " 100";
  v.pNote = (n.pressure < 1000 ? "Baja" : n.pressure > 1022 ? "Alta" : "Normal") + " al nivel del mar" + (n.grnd ? ". " + r(n.grnd) + " hPa en el suelo." : ".");

  // Aire
  if (aq) {
    const lv = clamp(aq.aqi, 1, 5),
      a = AQ[lv - 1],
      c = aq.c || {},
      f = (x: number | undefined) => (x == null ? "—" : (+x).toFixed(1));
    v.aqiV = lv;
    v.aqiLabel = a.label;
    v.aqiNote = a.note;
    v.aqiColor = a.color;
    v.aqiLeft = ((lv - 0.5) / 5) * 100 + "%";
    v.comps = (
      [
        ["PM2.5", c.pm2_5],
        ["PM10", c.pm10],
        ["O₃", c.o3],
        ["NO₂", c.no2],
        ["SO₂", c.so2],
        ["CO", c.co],
      ] as const
    ).map((x) => ({ k: x[0], v: f(x[1]) + " µg/m³" }));
  }

  // Visibilidad, nubes, lluvia
  const vis = n.visibility;
  v.visV = vis == null ? "—" : metric ? (vis / 1000).toFixed(vis < 10000 ? 1 : 0) + " km" : (vis / 1609).toFixed(1) + " mi";
  v.visNote =
    vis == null ? "" : vis >= 10000 ? "Excelente, cielo limpio." : vis >= 5000 ? "Buena visibilidad." : vis >= 2000 ? "Visibilidad moderada." : "Baja visibilidad, maneja con cuidado.";
  v.cloudV = r(n.clouds) + "%";
  v.cloudPct = clamp(n.clouds, 0, 100) + "%";
  v.cloudNote = n.clouds < 20 ? "Cielo mayormente despejado." : n.clouds < 60 ? "Nubes dispersas." : "Cielo cubierto.";
  const rain24 = m.hourly.slice(0, 8).reduce((a, h) => a + (h.rain || 0), 0);
  v.rainV = rain24.toFixed(1) + " mm";
  v.rainNote = n.rain1h ? n.rain1h.toFixed(1) + " mm en la última hora." : "Sin lluvia en la última hora.";

  // Luna
  const mp = moon(n.dt);
  v.moonIcon = moonIcon(mp.frac);
  v.moonName = mp.name;
  v.moonIll = Math.round(mp.illum * 100) + "% iluminada";
  v.moonNext = mp.toFull < 1 ? "Luna llena hoy." : "Luna llena en " + Math.round(mp.toFull) + " días.";

  // Mapa: teselas 3x5 alrededor del punto (CARTO + capa de OpenWeather Maps 1.0 servida por el proxy)
  const z = 7,
    N = 1 << z,
    la = (place.lat * Math.PI) / 180;
  const xt = ((place.lon + 180) / 360) * N,
    yt = ((1 - Math.log(Math.tan(la) + 1 / Math.cos(la)) / Math.PI) / 2) * N;
  const fx = Math.floor(xt),
    fy = Math.floor(yt);
  v.tiles = [];
  v.overlays = [];
  for (let j = -1; j <= 1; j++)
    for (let i = -2; i <= 2; i++) {
      const x = (((fx + i) % N) + N) % N,
        y = fy + j;
      if (y < 0 || y >= N) continue;
      const dx = Math.round((fx + i - xt) * 256),
        dy = Math.round((y - yt) * 256),
        key = i + "," + j;
      v.tiles.push({ key, dx, dy, src: "https://basemaps.cartocdn.com/dark_all/" + z + "/" + x + "/" + y + ".png" });
      v.overlays.push({ key, dx, dy, src: API_BASE + "/map/" + layerId + "/" + z + "/" + x + "/" + y + ".png" });
    }
  return v;
}
