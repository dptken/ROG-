import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("minesweeper.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS leaderboard (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL,
    score INTEGER NOT NULL,
    difficulty TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/leaderboard", (req, res) => {
    const { difficulty } = req.query;
    const stmt = db.prepare("SELECT username, score, difficulty, created_at FROM leaderboard WHERE difficulty = ? ORDER BY score ASC LIMIT 10");
    const scores = stmt.all(difficulty || 'Beginner');
    res.json(scores);
  });

  app.post("/api/leaderboard", (req, res) => {
    const { username, score, difficulty } = req.body;
    if (!username || score === undefined || !difficulty) {
      return res.status(400).json({ error: "Missing fields" });
    }
    const stmt = db.prepare("INSERT INTO leaderboard (username, score, difficulty) VALUES (?, ?, ?)");
    stmt.run(username, score, difficulty);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
