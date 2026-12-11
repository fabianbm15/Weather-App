// Función de Vercel: ubicación aproximada por IP, a partir de los encabezados que agrega Vercel.
// La app la usa como respaldo cuando el navegador no logra dar la ubicación (por ejemplo, sin GPS
// o con la ubicación del sistema desactivada). No llama a ningún servicio externo.
const decode = (v: string | null) => {
  if (!v) return "";
  try {
    return decodeURIComponent(v);
  } catch {
    return v;
  }
};

export function GET(request: Request): Response {
  const h = request.headers;
  const lat = parseFloat(h.get("x-vercel-ip-latitude") || "");
  const lon = parseFloat(h.get("x-vercel-ip-longitude") || "");
  const headers = { "Cache-Control": "private, no-store" };
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return Response.json({ error: "Sin ubicación por IP." }, { status: 404, headers });
  return Response.json({ lat, lon, city: decode(h.get("x-vercel-ip-city")) }, { headers });
}
