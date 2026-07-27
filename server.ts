import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { config } from "dotenv";

config({ path: path.resolve(process.cwd(), ".env") });

const app = express();
const PORT = 3000;
const API_BASE = process.env.API_BASE || "http://localhost:8000";

app.use(express.json({ limit: "10mb" }));

app.all("/api/*", async (req, res) => {
  const targetUrl = `${API_BASE}${req.originalUrl}`;
  const fetch = (await import("node-fetch")).default;
  const timeoutMs = Number(process.env.API_TIMEOUT_MS || 300000);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const fetchOptions: any = {
      method: req.method,
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
    };

    if (req.method !== "GET" && req.method !== "HEAD") {
      fetchOptions.body = JSON.stringify(req.body);
    }

    const response = await fetch(targetUrl, fetchOptions);
    const contentType = response.headers.get("content-type") || "";
    const data = contentType.includes("application/json")
      ? await response.json()
      : await response.text();

    res.status(response.status).json(data);
  } catch (error: any) {
    if (error?.name === "AbortError") {
      return res.status(504).json({
        error: "Backend timeout",
        detail: "The API request exceeded the frontend timeout. Check the Ollama backend and try again.",
      });
    }

    res.status(502).json({
      error: "Backend unavailable",
      detail: error.message,
      hint: "Start the Python FastAPI backend on port 8000 using run_fullstack.bat",
    });
  } finally {
    clearTimeout(timeoutId);
  }
});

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
    console.log(`AI Council v3 — http://localhost:${PORT}`);
    console.log(`Proxying /api/* to ${API_BASE}`);
  });
}

startServer();
