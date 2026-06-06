import { Router, Request, Response } from "express";
import { pool } from "./db";
import { createLogSchema, updateLogSchema } from "./schema";

const router = Router();

/**
 * 非同期ハンドラの「想定外の例外」を一箇所で捕捉するラッパー。
 * - 各ルートは正常系だけに集中でき、try-catch の重複が消える（書き忘れも起きない）。
 * - 例外はサーバーログに全文を残し、クライアントには詳細を漏らさず 500 を返す。
 * - 既に何か送信済みなら二重送信しない（headersSent ガード）。
 * 意図的な 4xx（404/409 など）は throw ではなく res で返すので、ここでは触れない。
 */
const handle =
  (fn: (req: Request, res: Response) => Promise<unknown>) =>
  async (req: Request, res: Response): Promise<void> => {
    try {
      await fn(req, res);
    } catch (err) {
      console.error(`[${req.method} ${req.originalUrl}]`, err);
      if (!res.headersSent) {
        res.status(500).json({ error: "Internal Server Error" });
      }
    }
  };

// 一覧取得
router.get("/logs", handle(async (req: Request, res: Response) => {
  const { from, to } = req.query;
  const conditions: string[] = [];
  const values: unknown[] = [];

  const pageN    = Math.floor(Number(req.query.page));
  const perPageN = Math.floor(Number(req.query.perPage));

  const page    = pageN    >= 1 ? pageN    : 1;
  const perPage = perPageN >= 1 ? Math.min(100, perPageN) : 100;
  const offset  = (page - 1) * perPage;

  const param = (v: unknown) => `$${values.push(v)}`;

  if(from) conditions.push(`logged_at >= ${param(from)}`);
  if(to) conditions.push(`logged_at <= ${param(to)}`);

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const sql = `SELECT *, COUNT(*) OVER() AS total_count FROM wellness_logs ${where} ORDER BY logged_at DESC LIMIT ${param(perPage)} OFFSET ${param(offset)}`
  
  const { rows } = await pool.query(sql, values)
  const total = rows.length > 0 ? Number(rows[0].total_count) : 0;
  const totalPages = Math.ceil(total / perPage)

  const data = rows.map(({total_count, ...item}) => item);

  res.json({
    data,
    pagination: {
      page,
      perPage,
      total,
      totalPages,
    }
  })
}));
// 1件取得
router.get("/logs/:id", handle(async (req: Request, res: Response) => {
  const { rows } = await pool.query(
    "SELECT * FROM wellness_logs WHERE id = $1",
    [req.params.id]
  );
  if (rows.length === 0) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(rows[0]);
}));

// 作成
router.post("/logs", handle(async (req: Request, res: Response) => {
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
}));

// 更新
router.put("/logs/:id", handle(async (req: Request, res: Response) => {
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
}));

// 削除
router.delete("/logs/:id", handle(async (req: Request, res: Response) => {
  const { rows } = await pool.query(
    "DELETE FROM wellness_logs WHERE id = $1 RETURNING *",
    [req.params.id]
  );
  if (rows.length === 0) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(rows[0]);
}));

export default router;
