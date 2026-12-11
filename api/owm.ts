// Proxy hacia OpenWeatherMap: agrega la API key del lado del servidor para que nunca llegue al navegador.
// Función de Vercel: /api/owm/<ruta>?<parámetros> (vercel.json reescribe /api/owm/:path* → /api/owm?path=:path*).
// El servidor de desarrollo de Vite (vite.config.ts) reutiliza proxyOwm. Sin imports locales: en ESM, Node exige extensión.
// Solo deja pasar las APIs del plan gratuito que usa la app.

const ALLOWED = [
  /^data\/2\.5\/(weather|forecast|air_pollution)$/,
  /^geo\/1\.0\/(direct|reverse)$/,
  /^map\/(precipitation_new|clouds_new|temp_new|wind_new)\/\d{1,2}\/\d{1,5}\/\d{1,5}\.png$/,
];

export async function proxyOwm(path: string, query: URLSearchParams, key: string | undefined): Promise<Response> {
  const clean = path.replace(/^\/+/, "");
  if (!key) return Response.json({ error: "Falta la variable de entorno OWM_KEY." }, { status: 500 });
  if (!ALLOWED.some((re) => re.test(clean))) return Response.json({ error: "Ruta no permitida." }, { status: 404 });

  const isTile = clean.startsWith("map/");
  const target = new URL(`https://${isTile ? "tile" : "api"}.openweathermap.org/${clean}`);
  query.forEach((v, k) => {
    if (k !== "path" && k !== "appid") target.searchParams.set(k, v);
  });
  target.searchParams.set("appid", key);

  const upstream = await fetch(target);
  const headers = new Headers({
    "Content-Type": upstream.headers.get("Content-Type") || (isTile ? "image/png" : "application/json"),
  });
  // Cache en el CDN: el clima cambia poco en 10 min y las teselas del mapa en 1 h.
  if (upstream.ok) headers.set("Cache-Control", `public, max-age=0, s-maxage=${isTile ? 3600 : 600}`);
  return new Response(upstream.body, { status: upstream.status, headers });
}

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  return proxyOwm(url.searchParams.get("path") || "", url.searchParams, process.env.OWM_KEY);
}
