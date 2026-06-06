import express from "express";
import router from "./routes";
import { pool } from "./db";

// アプリ本体（ミドルウェア + ルート）の組み立てだけを担う。
// listen() はここでは呼ばない → テストから副作用なしで import できる。
export const app = express();

app.use(express.json());
app.use("/api", router);

app.get("/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", db: "connected" });
  } catch {
    res.json({ status: "ok", db: "disconnected" });
  }
});

export default app;
