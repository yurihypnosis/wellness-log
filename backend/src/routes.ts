import { Router, Request, Response } from "express";
import { pool } from "./db";
import { createLogSchema, updateLogSchema } from "./schema";
import { off } from "process";

const router = Router();

// 一覧取得
router.get("/logs", async (req: Request, res: Response) => {
  const { from, to, page: rawPage, perPage: rawPerPage } = req.query;
  const conditions: string[] = [];
  const pagenation: string[] = [];
  const values: unknown[] = [];

  if (from) {
    conditions.push(`logged_at >= $${conditions.length + 1}`);
    values.push(from);
  }
  if (to) {
    conditions.push(`logged_at <= $${conditions.length + 1}`);
    values.push(to);
  }

  const page = Math.max(1, Math.floor(Number(req.query.page))) || 1;
  const perPage = Math.min(100, Math.floor(Number(req.query.perPage))) || 100;
  const offset = (page - 1) * perPage;

  const param = (v: unknown) => `$${values.push(v)}`;

  if(from) conditions.push(`logged_at >= ${param(from)}`);
  if(to) conditions.push(`logged_at <= ${param(to)}`);

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const sql = `SELECT * FROM wellness_logs ${where} ORDER BY logged_at DESC LIMIT ${param(perPage)} OFFSET ${param(offset)}`

  const { rows } = await pool.query(sql, values)
  res.json(rows);
});
// 1件取得
router.get("/logs/:id", async (req: Request, res: Response) => {
  const { rows } = await pool.query(
    "SELECT * FROM wellness_logs WHERE id = $1",
    [req.params.id]
  );
  if (rows.length === 0) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(rows[0]);
});

// 作成
router.post("/logs", async (req: Request, res: Response) => {
  const parsed = createLogSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const { logged_at, health, emotion, memo } = parsed.data;
  
  const { rows: existing }= await pool.query(`SELECT * from wellness_logs where logged_at = COALESCE($1::date, CURRENT_DATE) limit 1`, [logged_at ?? null]);
  if(existing.length > 0){
    res.status(409).json({error: "この日付には既に記録があります"})
  }else{
    const { rows } = await pool.query(
      `INSERT INTO wellness_logs (logged_at, health, emotion, memo)
       VALUES (COALESCE($1::date, CURRENT_DATE), $2, $3, $4)
       RETURNING *`,
      [logged_at ?? null, health, emotion, memo ?? null]
    );
    res.status(201).json(rows[0]);
  }



  
});

// 更新
router.put("/logs/:id", async (req: Request, res: Response) => {
  const parsed = updateLogSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const fields: string[] = [];
  const values: unknown[] = [];
  let i = 1;
  for (const [key, value] of Object.entries(parsed.data)) {
    fields.push(`${key} = $${i}`);
    values.push(value);
    i++;
  }
  if (fields.length === 0) {
    res.status(400).json({ error: "No fields to update" });
    return;
  }
  fields.push(`updated_at = NOW()`);
  values.push(req.params.id);
  const { rows } = await pool.query(
    `UPDATE wellness_logs SET ${fields.join(", ")} WHERE id = $${i} RETURNING *`,
    values
  );
  if (rows.length === 0) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(rows[0]);
});

// 削除
router.delete("/logs/:id", async (req: Request, res: Response) => {
  const { rows } = await pool.query(
    "DELETE FROM wellness_logs WHERE id = $1 RETURNING *",
    [req.params.id]
  );
  if (rows.length === 0) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(rows[0]);
  return 
});

export default router;
