// Cielo animado para un <canvas> de fondo: sol con rayos, estrellas y estrellas fugaces,
// nubes volumétricas con parallax, lluvia con salpicaduras, nieve, niebla y rayos.
import type { Kind } from "./weatherData";

export interface SceneState {
  kind: Kind;
  night: boolean;
}
export interface Scene {
  set(s: Partial<SceneState>): void;
  destroy(): void;
}

type Pt = [number, number];
interface Star { x: number; y: number; r: number; p: number; s: number }
interface Cloud { x: number; y: number; z: number; s: number; v: number }
interface Drop { x: number; y: number; z: number; v: number; l: number }
interface Flake { x: number; y: number; z: number; p: number }
interface Fog { x: number; y: number; w: number; v: number; a: number }
interface Splash { x: number; y: number; r: number; a: number }
interface Bolt { pts: Pt[]; branches: Pt[][]; life: number }
interface Shoot { x: number; y: number; life: number }

const TAU = Math.PI * 2;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const CLOUDS: Record<Kind, number> = { clear: 0, partly: 4, clouds: 9, drizzle: 8, rain: 9, storm: 9, snow: 7, fog: 5 };
const RAIN: Partial<Record<Kind, number>> = { drizzle: 70, rain: 200, storm: 260 };

function sprite(rgb: string): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 520;
  c.height = 260;
  const g = c.getContext("2d");
  if (!g) return c;
  (
    [
      [130, 170, 70],
      [200, 130, 90],
      [290, 118, 100],
      [370, 150, 78],
      [240, 180, 84],
      [160, 190, 60],
      [330, 185, 66],
    ] as const
  ).forEach(([x, y, r]) => {
    const gr = g.createRadialGradient(x - r * 0.2, y - r * 0.35, r * 0.05, x, y, r);
    gr.addColorStop(0, `rgba(${rgb},.95)`);
    gr.addColorStop(0.55, `rgba(${rgb},.7)`);
    gr.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = gr;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
  });
  return c;
}

export function mountScene(canvas: HTMLCanvasElement): Scene {
  const c2d = canvas.getContext("2d");
  if (!c2d) return { set: () => undefined, destroy: () => undefined };
  const ctx: CanvasRenderingContext2D = c2d;
  const reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const SPR = {
    white: sprite("255,255,255"),
    light: sprite("226,233,242"),
    gray: sprite("176,188,204"),
    dark: sprite("96,104,124"),
    night: sprite("64,74,98"),
  };
  let st: SceneState = { kind: "clear", night: false };
  let W = 1,
    H = 1,
    dpr = 1,
    raf = 0,
    last = performance.now(),
    t = 0;
  let stars: Star[] = [],
    clouds: Cloud[] = [],
    drops: Drop[] = [],
    flakes: Flake[] = [],
    fogs: Fog[] = [],
    splashes: Splash[] = [];
  let bolt: Bolt | null = null,
    flash = 0,
    nextBolt = 2.5,
    shoot: Shoot | null = null,
    nextShoot = 5;

  const newDrop = (any: boolean): Drop => {
    const z = rnd(0.3, 1);
    return { x: rnd(-W * 0.1, W * 1.2), y: any ? rnd(-H, H) : rnd(-80, -10), z, v: (650 + Math.random() * 500) * z, l: (12 + Math.random() * 16) * z };
  };
  function seed() {
    stars = Array.from({ length: Math.round((W * H) / 9000) }, () => ({ x: rnd(0, W), y: rnd(0, H * 0.7), r: rnd(0.4, 1.5), p: rnd(0, TAU), s: rnd(0.6, 1.8) }));
    const k = Math.min(1.4, Math.max(0.6, W / 1100));
    clouds = Array.from({ length: 10 }, (_, i) => ({ x: rnd(-300, W), y: rnd(-50, H * 0.42), z: ((i * 7) % 10) / 9, s: rnd(0.55, 1.25) * k, v: rnd(5, 16) }));
    drops = Array.from({ length: 260 }, () => newDrop(true));
    flakes = Array.from({ length: 170 }, () => ({ x: rnd(0, W), y: rnd(0, H), z: rnd(0.3, 1), p: rnd(0, TAU) }));
    fogs = Array.from({ length: 7 }, (_, i) => ({ x: rnd(-W * 0.3, W), y: H * (0.18 + i * 0.12), w: rnd(W * 0.5, W * 1.1), v: rnd(6, 18) * (i % 2 ? 1 : -1), a: rnd(0.12, 0.22) }));
  }
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = Math.max(1, r.width);
    H = Math.max(1, r.height);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    seed();
  }
  function makeBolt(): Bolt {
    const pts: Pt[] = [];
    let x = rnd(W * 0.15, W * 0.85),
      y = 0;
    const end = rnd(H * 0.45, H * 0.75);
    pts.push([x, y]);
    while (y < end) {
      y += rnd(14, 34);
      x += rnd(-26, 26);
      pts.push([x, y]);
    }
    const branches: Pt[][] = [];
    for (let i = 0; i < 3; i++) {
      let [bx, by] = pts[Math.floor(rnd(2, Math.max(3, pts.length - 2)))];
      const b: Pt[] = [[bx, by]],
        dir = Math.random() < 0.5 ? -1 : 1;
      for (let j = 0; j < 5; j++) {
        by += rnd(12, 26);
        bx += dir * rnd(6, 24);
        b.push([bx, by]);
      }
      branches.push(b);
    }
    return { pts, branches, life: 1 };
  }
  const line = (pts: Pt[]) => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
  };

  function frame(now: number) {
    let dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (reduce) dt *= 0.15;
    t += dt;
    const k = st.kind,
      night = st.night;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const lx = W * 0.82,
      ly = H * 0.1,
      R = Math.max(W, H) * 0.55;

    // Luz del sol / luna
    if (!night && (k === "clear" || k === "partly")) {
      ctx.globalCompositeOperation = "lighter";
      const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, R * (1 + 0.04 * Math.sin(t * 0.8)));
      g.addColorStop(0, "rgba(255,244,214,.55)");
      g.addColorStop(0.25, "rgba(255,226,160,.18)");
      g.addColorStop(1, "rgba(255,220,150,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(t * 0.03);
      for (let i = 0; i < 9; i++) {
        ctx.rotate(TAU / 9);
        const a = (k === "clear" ? 0.07 : 0.04) * (0.6 + 0.4 * Math.sin(t * 0.6 + i));
        const lg = ctx.createLinearGradient(0, 0, R * 1.1, 0);
        lg.addColorStop(0, `rgba(255,240,200,${a})`);
        lg.addColorStop(1, "rgba(255,240,200,0)");
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(R * 1.1, -R * 0.07);
        ctx.lineTo(R * 1.1, R * 0.07);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      ctx.globalCompositeOperation = "source-over";
    } else if (!night) {
      const g = ctx.createRadialGradient(W * 0.5, -H * 0.2, 0, W * 0.5, -H * 0.2, H);
      g.addColorStop(0, "rgba(255,255,255,.18)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
    if (night) {
      const sa = k === "clear" ? 1 : k === "partly" ? 0.75 : k === "clouds" || k === "fog" ? 0.25 : 0;
      if (sa) {
        ctx.fillStyle = "#fff";
        stars.forEach((s) => {
          ctx.globalAlpha = sa * (0.35 + 0.65 * Math.abs(Math.sin(t * s.s + s.p)));
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, TAU);
          ctx.fill();
        });
        ctx.globalAlpha = 1;
      }
      if (k === "clear") {
        nextShoot -= dt;
        if (nextShoot <= 0 && !shoot) {
          shoot = { x: rnd(W * 0.3, W * 0.95), y: rnd(0, H * 0.3), life: 1 };
          nextShoot = rnd(6, 12);
        }
        if (shoot) {
          const p = 1 - shoot.life,
            x = shoot.x - p * 260,
            y = shoot.y + p * 120;
          const lg = ctx.createLinearGradient(x, y, x + 90, y - 42);
          lg.addColorStop(0, `rgba(255,255,255,${shoot.life})`);
          lg.addColorStop(1, "rgba(255,255,255,0)");
          ctx.strokeStyle = lg;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + 90, y - 42);
          ctx.stroke();
          shoot.life -= dt * 1.4;
          if (shoot.life <= 0) shoot = null;
        }
      }
      const mg = ctx.createRadialGradient(lx, ly, 0, lx, ly, R * 0.6);
      mg.addColorStop(0, "rgba(200,215,255,.22)");
      mg.addColorStop(1, "rgba(200,215,255,0)");
      ctx.fillStyle = mg;
      ctx.fillRect(0, 0, W, H);
    }

    // Nubes
    const n = CLOUDS[k] || 0;
    for (let i = 0; i < n; i++) {
      const c = clouds[i];
      const sw = 520 * c.s;
      c.x += c.v * (0.4 + c.z) * dt;
      if (c.x > W + 40) c.x = -sw - rnd(0, 200);
      const tone: keyof typeof SPR = night
        ? "night"
        : k === "storm"
          ? "dark"
          : k === "rain"
            ? i % 2
              ? "gray"
              : "dark"
            : k === "drizzle"
              ? i % 2
                ? "light"
                : "gray"
              : k === "clouds"
                ? i % 3
                  ? "white"
                  : "light"
                : "white";
      ctx.globalAlpha = (k === "fog" ? 0.45 : k === "partly" ? 0.8 : 0.92) * (0.6 + 0.4 * c.z);
      ctx.drawImage(SPR[tone], c.x, c.y, sw, 260 * c.s);
    }
    ctx.globalAlpha = 1;

    // Niebla
    if (k === "fog")
      fogs.forEach((f) => {
        f.x += f.v * dt;
        if (f.x > W) f.x = -f.w;
        if (f.x < -f.w) f.x = W;
        ctx.save();
        ctx.translate(f.x + f.w / 2, f.y);
        ctx.scale(1, 0.22);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, f.w / 2);
        g.addColorStop(0, `rgba(235,240,245,${f.a * 2})`);
        g.addColorStop(1, "rgba(235,240,245,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, f.w / 2, 0, TAU);
        ctx.fill();
        ctx.restore();
      });

    // Lluvia
    const nr = RAIN[k] || 0;
    if (nr) {
      ctx.lineCap = "round";
      for (let i = 0; i < nr; i++) {
        const d = drops[i];
        d.y += d.v * dt;
        d.x -= d.v * dt * 0.14;
        if (d.y > H) {
          if (d.z > 0.75 && Math.random() < 0.35) splashes.push({ x: d.x, y: H - rnd(2, 30), r: 0, a: 0.5 });
          Object.assign(d, newDrop(false));
        }
        ctx.strokeStyle = `rgba(210,228,255,${(0.18 + 0.45 * d.z) * (k === "drizzle" ? 0.7 : 1)})`;
        ctx.lineWidth = (k === "drizzle" ? 0.7 : 1) * (0.6 + 1.2 * d.z);
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x + d.l * 0.14, d.y - d.l);
        ctx.stroke();
      }
      splashes = splashes.filter((s) => (s.a -= dt * 1.6) > 0);
      splashes.forEach((s) => {
        s.r += dt * 40;
        ctx.strokeStyle = `rgba(220,235,255,${s.a})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(s.x, s.y, s.r, s.r * 0.3, 0, 0, TAU);
        ctx.stroke();
      });
    }

    // Nieve
    if (k === "snow")
      flakes.forEach((f) => {
        f.y += (18 + 42 * f.z) * dt;
        f.x += Math.sin(t * 0.8 + f.p) * 14 * f.z * dt;
        if (f.y > H + 6) {
          f.y = -6;
          f.x = rnd(0, W);
        }
        const r = (1 + 2.8 * f.z) * 2,
          g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, r);
        g.addColorStop(0, `rgba(255,255,255,${0.5 + 0.5 * f.z})`);
        g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(f.x, f.y, r, 0, TAU);
        ctx.fill();
      });

    // Tormenta
    if (k === "storm") {
      nextBolt -= dt;
      if (nextBolt <= 0) {
        bolt = makeBolt();
        flash = 1;
        nextBolt = rnd(2.5, 6);
      }
      if (flash > 0) {
        ctx.fillStyle = `rgba(220,215,255,${flash * 0.28})`;
        ctx.fillRect(0, 0, W, H);
        flash -= dt * 2.4;
      }
      if (bolt) {
        ctx.save();
        ctx.shadowColor = "rgba(190,200,255,.9)";
        ctx.shadowBlur = 18;
        ctx.lineJoin = "round";
        ctx.strokeStyle = `rgba(255,255,255,${bolt.life * (Math.random() < 0.2 ? 0.4 : 1)})`;
        ctx.lineWidth = 2.4;
        line(bolt.pts);
        ctx.lineWidth = 1.2;
        bolt.branches.forEach(line);
        ctx.restore();
        bolt.life -= dt * 2.2;
        if (bolt.life <= 0) bolt = null;
      }
    }
    raf = requestAnimationFrame(frame);
  }

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();
  raf = requestAnimationFrame(frame);
  return {
    set(s) {
      st = { ...st, ...s };
    },
    destroy() {
      cancelAnimationFrame(raf);
      ro.disconnect();
    },
  };
}
