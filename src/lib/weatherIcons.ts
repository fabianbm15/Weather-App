// Íconos 3D del clima en SVG (gradientes, brillos y sombras) servidos como data URI.
import type { Kind } from "./weatherData";

const DEFS =
  "<defs>" +
  '<radialGradient id="sun" cx="36%" cy="32%" r="72%"><stop offset="0" stop-color="#FFF8C8"/><stop offset=".42" stop-color="#FFD24D"/><stop offset="1" stop-color="#FF8A1E"/></radialGradient>' +
  '<radialGradient id="sunGlow"><stop offset=".5" stop-color="#FFC94A" stop-opacity=".5"/><stop offset="1" stop-color="#FFC94A" stop-opacity="0"/></radialGradient>' +
  '<radialGradient id="moon" cx="38%" cy="32%" r="78%"><stop offset="0" stop-color="#FFFEF4"/><stop offset=".6" stop-color="#EEE4C2"/><stop offset="1" stop-color="#BBA977"/></radialGradient>' +
  '<radialGradient id="moonGlow"><stop offset=".45" stop-color="#E4ECFF" stop-opacity=".38"/><stop offset="1" stop-color="#E4ECFF" stop-opacity="0"/></radialGradient>' +
  '<linearGradient id="cl" gradientUnits="userSpaceOnUse" x1="0" y1="8" x2="0" y2="72"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#EDF2F9"/><stop offset="1" stop-color="#BFCCDF"/></linearGradient>' +
  '<linearGradient id="cm" gradientUnits="userSpaceOnUse" x1="0" y1="8" x2="0" y2="72"><stop offset="0" stop-color="#EEF2F8"/><stop offset="1" stop-color="#A7B5C9"/></linearGradient>' +
  '<linearGradient id="cd" gradientUnits="userSpaceOnUse" x1="0" y1="8" x2="0" y2="72"><stop offset="0" stop-color="#C9D2DE"/><stop offset=".55" stop-color="#8D9BB0"/><stop offset="1" stop-color="#5A677D"/></linearGradient>' +
  '<linearGradient id="drop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B4E6FF"/><stop offset="1" stop-color="#2F84FF"/></linearGradient>' +
  '<linearGradient id="bolt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF486"/><stop offset="1" stop-color="#FFAE00"/></linearGradient>' +
  '<filter id="sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="7" stdDeviation="7" flood-color="#0A1830" flood-opacity=".3"/></filter>' +
  '<filter id="bl"><feGaussianBlur stdDeviation="3"/></filter>' +
  "</defs>";

const CSS =
  "<style>" +
  ".fall{animation:fall 1.3s cubic-bezier(.5,0,1,1) infinite}@keyframes fall{0%{transform:translateY(-8px);opacity:0}15%{opacity:1}100%{transform:translateY(30px);opacity:0}}" +
  ".drift{animation:drift 3.2s ease-in-out infinite}@keyframes drift{0%{transform:translate(0,-6px);opacity:0}20%{opacity:1}100%{transform:translate(6px,26px) rotate(120deg);opacity:0}}" +
  ".flick{animation:flick 2.8s steps(1) infinite}@keyframes flick{0%,100%{opacity:1}46%{opacity:.25}50%{opacity:1}54%{opacity:.4}58%{opacity:1}}" +
  ".pulse{animation:pulse 3.4s ease-in-out infinite}@keyframes pulse{50%{opacity:.55}}" +
  ".tw{animation:tw 2.4s ease-in-out infinite}@keyframes tw{50%{opacity:.25}}" +
  ".slide{animation:slide 5s ease-in-out infinite alternate}@keyframes slide{to{transform:translateX(12px)}}" +
  "@media (prefers-reduced-motion:reduce){*{animation:none!important}}" +
  "</style>";

type CloudFill = "cl" | "cm" | "cd";

const cloud = (x: number, y: number, s: number, fill: CloudFill) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g filter="url(#sh)"><g fill="url(#${fill})">` +
  '<circle cx="30" cy="50" r="20"/><circle cx="58" cy="36" r="28"/><circle cx="90" cy="46" r="24"/><rect x="30" y="44" width="60" height="26"/>' +
  `</g></g><ellipse cx="50" cy="24" rx="17" ry="7" fill="#fff" opacity="${fill === "cd" ? 0.35 : 0.75}" filter="url(#bl)"/></g>`;

const sun = (cx: number, cy: number, R: number) =>
  `<circle class="pulse" cx="${cx}" cy="${cy}" r="${R * 1.75}" fill="url(#sunGlow)"/>` +
  `<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#sun)" filter="url(#sh)"/>` +
  `<ellipse cx="${cx - R * 0.3}" cy="${cy - R * 0.38}" rx="${R * 0.42}" ry="${R * 0.24}" fill="#fff" opacity=".55" filter="url(#bl)"/>`;

const moonOrb = (cx: number, cy: number, R: number) =>
  `<circle cx="${cx}" cy="${cy}" r="${R * 1.8}" fill="url(#moonGlow)"/>` +
  `<mask id="mm"><rect width="200" height="200" fill="#fff"/><circle cx="${cx + R * 0.5}" cy="${cy - R * 0.32}" r="${R * 0.86}" fill="#000"/></mask>` +
  `<g mask="url(#mm)"><circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#moon)"/>` +
  `<circle cx="${cx - R * 0.42}" cy="${cy + R * 0.18}" r="${R * 0.13}" fill="#C9B888" opacity=".55"/>` +
  `<circle cx="${cx - R * 0.12}" cy="${cy + R * 0.55}" r="${R * 0.09}" fill="#C9B888" opacity=".5"/>` +
  `<circle cx="${cx - R * 0.62}" cy="${cy - R * 0.25}" r="${R * 0.07}" fill="#C9B888" opacity=".5"/></g>`;

const star = (x: number, y: number, s: number, d: number) =>
  `<path class="tw" style="animation-delay:${d}s" transform="translate(${x} ${y}) scale(${s})" d="M0 -6C.6 -1.2 1.2 -.6 6 0C1.2 .6 .6 1.2 0 6C-.6 1.2 -1.2 .6 -6 0C-1.2 -.6 -.6 -1.2 0 -6Z" fill="#FFF6D6"/>`;

const drop = (x: number, y: number, d: number, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g class="fall" style="animation-delay:${d}s">` +
  '<path d="M0 -10C3 -5 7 -1 7 4A7 7 0 0 1 -7 4C-7 -1 -3 -5 0 -10Z" fill="url(#drop)"/>' +
  '<ellipse cx="-2.4" cy="2" rx="1.6" ry="2.8" fill="#fff" opacity=".7"/></g></g>';

const flake = (x: number, y: number, d: number, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#sh)"><g class="drift" style="animation-delay:${d}s">` +
  '<path d="M0 -8V8M-6.9 -4 6.9 4M-6.9 4 6.9 -4" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle r="2.6" fill="#fff"/></g></g>';

const bolt = (x: number, y: number, s: number) =>
  `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#sh)"><path class="flick" d="M12 0L-4 26H8L0 50L22 18H10L18 0Z" fill="url(#bolt)" stroke="#FFF7C0" stroke-width="1.2" stroke-linejoin="round"/></g>`;

const fog = (y: number, x: number, w: number, o: number, d: number) =>
  `<g class="slide" style="animation-delay:${d}s"><rect x="${x}" y="${y}" width="${w}" height="9" rx="4.5" fill="#fff" opacity="${o}"/></g>`;

function body(kind: Kind, night: boolean): string {
  const orb = (cx: number, cy: number, R: number) => (night ? moonOrb(cx, cy, R) : sun(cx, cy, R));
  switch (kind) {
    case "clear":
      return night
        ? moonOrb(104, 98, 54) + star(44, 52, 1.1, 0) + star(160, 160, 0.8, 0.8) + star(56, 150, 0.7, 1.5)
        : sun(100, 100, 54);
    case "partly":
      return orb(80, 76, 40) + cloud(52, 86, 1.15, "cl");
    case "clouds":
      return cloud(14, 44, 0.95, "cm") + cloud(48, 80, 1.2, "cl");
    case "drizzle":
      return cloud(28, 38, 1.3, "cl") + drop(72, 152, 0, 0.9) + drop(104, 160, 0.45, 0.9) + drop(136, 150, 0.85, 0.9);
    case "rain":
      return cloud(28, 34, 1.3, "cd") + drop(62, 150, 0) + drop(88, 162, 0.3) + drop(114, 148, 0.6) + drop(140, 160, 0.9);
    case "storm":
      return cloud(28, 30, 1.3, "cd") + bolt(90, 112, 1.25) + drop(60, 150, 0.2, 0.85) + drop(146, 152, 0.7, 0.85);
    case "snow":
      return cloud(28, 34, 1.3, "cl") + flake(64, 152, 0) + flake(100, 164, 0.9) + flake(136, 150, 1.8) + flake(84, 184, 2.4, 0.7);
    case "fog":
      return cloud(30, 30, 1.25, "cm") + fog(128, 34, 132, 0.9, 0) + fog(148, 52, 112, 0.75, 1.2) + fog(168, 40, 96, 0.6, 2.4);
    default:
      return sun(100, 100, 54);
  }
}

const enc = (s: string) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
const cache: Record<string, string> = {};

/** Ícono del clima. `animated` agrega animaciones CSS (lluvia que cae, rayo, etc.). */
export function weatherIcon(kind: Kind, night: boolean, animated = false): string {
  const k = kind + (night ? "n" : "d") + (animated ? "a" : "");
  if (!cache[k])
    cache[k] = enc(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">' + DEFS + (animated ? CSS : "") + body(kind, night) + "</svg>",
    );
  return cache[k];
}

/** Ícono de la fase lunar; `f` es la fracción del ciclo (0 = nueva, 0.5 = llena). */
export function moonIcon(f: number): string {
  const r = 40,
    c = 50,
    waxing = f < 0.5,
    rx = Math.abs(Math.cos(f * 2 * Math.PI)) * r;
  const outer = waxing ? 1 : 0,
    term = waxing ? (f < 0.25 ? 0 : 1) : f < 0.75 ? 0 : 1;
  const lit = `M${c} ${c - r}A${r} ${r} 0 0 ${outer} ${c} ${c + r}A${rx.toFixed(2)} ${r} 0 0 ${term} ${c} ${c - r}Z`;
  return enc(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs>' +
      '<radialGradient id="m" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#FFFEF4"/><stop offset=".65" stop-color="#ECE2BE"/><stop offset="1" stop-color="#BFAE7C"/></radialGradient>' +
      '<radialGradient id="g"><stop offset=".6" stop-color="#E4ECFF" stop-opacity=".35"/><stop offset="1" stop-color="#E4ECFF" stop-opacity="0"/></radialGradient></defs>' +
      `<circle cx="50" cy="50" r="50" fill="url(#g)"/><circle cx="50" cy="50" r="40" fill="#2B3557" opacity=".85"/><path d="${lit}" fill="url(#m)"/></svg>`,
  );
}
