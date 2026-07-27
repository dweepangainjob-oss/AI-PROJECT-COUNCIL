import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { config } from "dotenv";

config({ path: path.resolve(process.cwd(), "../.env") });
config({ path: path.resolve(process.cwd(), ".env") });

const app = express();
const PORT = 3000;
const API_BASE = process.env.API_BASE || "http://localhost:8000";

app.use(express.json({ limit: "10mb" }));

// Proxy all /api/* requests to the Python FastAPI backend
app.all("/api/*", async (req, res) => {
  try {
    const targetUrl = `${API_BASE}${req.originalUrl}`;
    const fetch = (await import("node-fetch")).default;
    const fetchOptions: any = {
      method: req.method,
      headers: { "Content-Type": "application/json" },
    };
    if (req.method !== "GET" && req.method !== "HEAD") {
      fetchOptions.body = JSON.stringify(req.body);
    }
    const response = await fetch(targetUrl, fetchOptions);
    const data = await response.json();
    res.status(response.status).json(data);
  } catch (error: any) {
    console.error(`Proxy error for ${req.originalUrl}:`, error.message);
    res.status(502).json({
      error: "Backend unavailable",
      detail: error.message,
      hint: "Make sure the Python FastAPI backend is running on port 8000",
    });
  }
});

// Vite dev server middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI Council v3 — Frontend on http://localhost:${PORT}`);
    console.log(`Proxying /api/* to backend at ${API_BASE}`);
  });
}

startServer();
