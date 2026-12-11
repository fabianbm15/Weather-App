import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { proxyOwm } from "./api/owm.ts";

// En desarrollo, sirve /api/owm/* con la misma lógica que la función de Vercel.
function owmDevProxy(key: string | undefined): Plugin {
  return {
    name: "owm-dev-proxy",
    configureServer(server) {
      server.middlewares.use("/api/owm", async (req, res) => {
        try {
          const url = new URL(req.url || "/", "http://localhost");
          const r = await proxyOwm(url.pathname, url.searchParams, key);
          res.statusCode = r.status;
          r.headers.forEach((v, k) => res.setHeader(k, v));
          res.end(Buffer.from(await r.arrayBuffer()));
        } catch (e) {
          res.statusCode = 502;
          res.end(JSON.stringify({ error: String(e) }));
        }
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return { plugins: [react(), owmDevProxy(env.OWM_KEY)] };
});
