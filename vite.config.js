import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import dotenv from "dotenv";
import path from "node:path";
import { pathToFileURL } from "node:url";

function cognexaApiDevPlugin() {
  return {
    name: "cognexa-api-dev-bridge",
    configureServer(server) {
      dotenv.config({ path: ".env.local" });
      dotenv.config();

      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !req.url.startsWith("/api/")) return next();
        try {
          const urlObj = new URL(req.url, "http://localhost:5173");
          const routeName = urlObj.pathname.replace(/^\/api\//, "").split("/")[0];
          const allowed = new Set(["auth", "public", "users", "content", "submissions", "workspace"]);
          if (!allowed.has(routeName)) {
            res.statusCode = 404;
            res.end(JSON.stringify({ error: "API route not found" }));
            return;
          }

          const chunks = [];
          for await (const chunk of req) chunks.push(chunk);
          const rawBody = Buffer.concat(chunks);

          const headers = new Headers();
          for (const [k, v] of Object.entries(req.headers)) {
            if (Array.isArray(v)) headers.set(k, v.join(", "));
            else if (v !== undefined) headers.set(k, String(v));
          }

          const method = (req.method || "GET").toUpperCase();
          const webReq = new Request(urlObj.toString(), {
            method,
            headers,
            body: ["GET", "HEAD"].includes(method) ? undefined : rawBody,
          });

          const modPath = path.resolve(process.cwd(), "api", `${routeName}.js`);
          const modUrl = `${pathToFileURL(modPath).href}?t=${Date.now()}`;
          const mod = await import(modUrl);
          const handler = mod[method];

          if (typeof handler !== "function") {
            res.statusCode = 405;
            res.end(JSON.stringify({ error: `Method ${method} not allowed` }));
            return;
          }

          const webRes = await handler(webReq);
          res.statusCode = webRes.status;
          webRes.headers.forEach((value, key) => {
            if (key.toLowerCase() === "set-cookie") {
              res.setHeader("Set-Cookie", value);
            } else {
              res.setHeader(key, value);
            }
          });
          const buf = Buffer.from(await webRes.arrayBuffer());
          res.end(buf);
        } catch (err) {
          console.error("Dev API bridge error:", err);
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: "Internal dev API error" }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), cognexaApiDevPlugin()],
  base: "/",
});
