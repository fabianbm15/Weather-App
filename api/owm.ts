// Función de Vercel: /api/owm/<ruta de OpenWeatherMap>?<parámetros>
// vercel.json reescribe /api/owm/:path* → /api/owm?path=:path*
import { proxyOwm } from "./_owm";

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  return proxyOwm(url.searchParams.get("path") || "", url.searchParams, process.env.OWM_KEY);
}
