import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { connectDB } from "./config/db.js";
import decksRouter from "./routes/decks.js";
import cardsRouter from "./routes/cards.js";
import statsRouter from "./routes/stats.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ──────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ── API Routes ─────────────────────────────────────────────────────────
app.use("/api/decks", decksRouter);
app.use("/api/cards", cardsRouter);
app.use("/api/stats", statsRouter);

// ── Health check ───────────────────────────────────────────────────────
app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    message: "StudySpace API is running",
    timestamp: new Date().toISOString(),
  });
});

// ── Serve frontend static files (production) ───────────────────────────
const distPath = path.resolve(__dirname, "..", ".output", "public");
app.use(express.static(distPath));

// SPA fallback — serve index.html for all non-API routes
app.get("*", (_req, res) => {
  res.sendFile(path.join(distPath, "index.html"));
});

// ── Start ──────────────────────────────────────────────────────────────
async function start() {
  await connectDB();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 StudySpace API server running on http://localhost:${PORT}`);
    console.log(`📚 API docs: http://localhost:${PORT}/api/health`);
  });
}

start();
