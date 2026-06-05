import express from "express";
import router from "./routes";
import { pool } from "./db";

const app = express();
const PORT = Number(process.env.PORT ?? 3000);

app.use(express.json());
app.use("/api", router);

app.get("/health", async(_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", db: "connected"});
  }  catch {
    res.json({ status: "ok", db: "disconnected"})
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export default app;
