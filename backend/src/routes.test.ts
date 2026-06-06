import { describe, it, expect, beforeEach, vi, type Mock } from "vitest";
import request from "supertest";

// DB をモックして「実DB不要・高速・決定的」なヘルメティックテストにする。
// vi.mock はファイル先頭へ巻き上げられるため、app の import より下に書いても適用される。
vi.mock("./db", () => ({
  pool: { query: vi.fn() },
}));

import app from "./app";
import { pool } from "./db";

// pg の query 型は多重オーバーロードで複雑なので、テストでは Mock として扱う。
const query = pool.query as unknown as Mock;

// API が返す1行の代表サンプル（テストの意図を読みやすくする共通データ）。
const sampleLog = {
  id: 1,
  logged_at: "2026-06-04T15:00:00.000Z",
  health: 6,
  emotion: 4,
  memo: "少し頭痛あり",
  created_at: "2026-06-05T01:30:31.584Z",
  updated_at: "2026-06-05T01:30:31.584Z",
};

beforeEach(() => {
  query.mockReset();
});

describe("GET /api/logs", () => {
  it("200 を返し、{ data, pagination } 形式で返す", async () => {
    // pg の COUNT(*) OVER() は bigint として文字列で返る。
    const rowWithCount = { ...sampleLog, total_count: "1" };
    query.mockResolvedValueOnce({ rows: [rowWithCount] });

    const res = await request(app).get("/api/logs");

    expect(res.status).toBe(200);
    // data から total_count が除去されていること。
    expect(res.body.data).toEqual([sampleLog]);
    expect(res.body.pagination).toEqual({
      page: 1,
      perPage: 100,
      total: 1,
      totalPages: 1,
    });
  });

  it("perPage に負の数が来てもデフォルト 100 で DB に渡す（500 を防ぐ）", async () => {
    query.mockResolvedValueOnce({ rows: [] });

    const res = await request(app).get("/api/logs?perPage=-5");

    const [, values] = query.mock.calls[0];
    // LIMIT=100（デフォルト）, OFFSET=0 で渡っていること。
    expect(values).toEqual([100, 0]);
    expect(res.status).toBe(200);
  });

  it("page/perPage から正しい LIMIT/OFFSET をパラメータで渡す（インジェクション安全）", async () => {
    query.mockResolvedValueOnce({ rows: [] });

    await request(app).get("/api/logs?page=2&perPage=5");

    const [sql, values] = query.mock.calls[0];
    // 値を文字列連結せず必ず $N で渡していること（生埋め込み = 脆弱性の回帰を防ぐ）。
    expect(sql).toMatch(/LIMIT \$\d+ OFFSET \$\d+/);
    // perPage=5, offset=(2-1)*5=5
    expect(values).toEqual([5, 5]);
  });

  it("from/to を WHERE 条件としてパラメータ化する", async () => {
    query.mockResolvedValueOnce({ rows: [] });

    await request(app).get("/api/logs?from=2026-01-01&to=2026-12-31");

    const [sql, values] = query.mock.calls[0];
    expect(sql).toContain("WHERE");
    expect(values).toEqual(["2026-01-01", "2026-12-31", 100, 0]);
  });
});

describe("GET /api/logs/:id", () => {
  it("存在すれば 200 で1件返す", async () => {
    query.mockResolvedValueOnce({ rows: [sampleLog] });

    const res = await request(app).get("/api/logs/1");

    expect(res.status).toBe(200);
    expect(res.body).toEqual(sampleLog);
  });

  it("存在しなければ 404 を返す", async () => {
    query.mockResolvedValueOnce({ rows: [] });

    const res = await request(app).get("/api/logs/999");

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Not found" });
  });

  it("DB が落ちたら 500 を返し、内部エラーの詳細は漏らさない（handle() の検証）", async () => {
    // サーバー側ログのノイズを抑えつつ、「ちゃんとログに残すこと」も検証する。
    const errorLog = vi.spyOn(console, "error").mockImplementation(() => {});
    query.mockRejectedValueOnce(new Error("connection terminated unexpectedly"));

    const res = await request(app).get("/api/logs/abc");

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: "Internal Server Error" });
    // スタックトレースや生エラー文がクライアントに漏れていないこと。
    expect(JSON.stringify(res.body)).not.toContain("connection terminated");
    // 例外はクライアントに隠すが、サーバー側には必ず記録する。
    expect(errorLog).toHaveBeenCalled();

    errorLog.mockRestore();
  });
});

describe("POST /api/logs", () => {
  it("正常な入力なら 201 で作成した行を返す", async () => {
    query
      .mockResolvedValueOnce({ rows: [] }) // 重複チェック: 既存なし
      .mockResolvedValueOnce({ rows: [sampleLog] }); // INSERT 結果

    const res = await request(app)
      .post("/api/logs")
      .send({ health: 6, emotion: 4, memo: "ok" });

    expect(res.status).toBe(201);
    expect(res.body).toEqual(sampleLog);
  });

  it("バリデーション違反（health > 10）なら 400 を返し、DB には触れない", async () => {
    const res = await request(app)
      .post("/api/logs")
      .send({ health: 11, emotion: 4 });

    expect(res.status).toBe(400);
    expect(query).not.toHaveBeenCalled(); // 無効な入力で DB を叩かない
  });

  it("同じ日付に既存があれば 409 を返す", async () => {
    query.mockResolvedValueOnce({ rows: [sampleLog] }); // 重複チェック: 既存あり

    const res = await request(app)
      .post("/api/logs")
      .send({ logged_at: "2026-06-04", health: 6, emotion: 4 });

    expect(res.status).toBe(409);
    expect(res.body).toEqual({ error: "この日付には既に記録があります" });
  });
});

describe("PUT /api/logs/:id", () => {
  it("更新できれば 200 で更新後の行を返す", async () => {
    query.mockResolvedValueOnce({ rows: [{ ...sampleLog, health: 8 }] });

    const res = await request(app).put("/api/logs/1").send({ health: 8 });

    expect(res.status).toBe(200);
    expect(res.body.health).toBe(8);
  });

  it("更新フィールドが空なら 400 を返し、DB には触れない", async () => {
    const res = await request(app).put("/api/logs/1").send({});

    expect(res.status).toBe(400);
    expect(query).not.toHaveBeenCalled();
  });

  it("更新対象が無ければ 404 を返す", async () => {
    query.mockResolvedValueOnce({ rows: [] });

    const res = await request(app).put("/api/logs/999").send({ health: 8 });

    expect(res.status).toBe(404);
  });
});

describe("DELETE /api/logs/:id", () => {
  it("削除できれば 200 で削除した行を返す", async () => {
    query.mockResolvedValueOnce({ rows: [sampleLog] });

    const res = await request(app).delete("/api/logs/1");

    expect(res.status).toBe(200);
    expect(res.body).toEqual(sampleLog);
  });

  it("削除対象が無ければ 404 を返す", async () => {
    query.mockResolvedValueOnce({ rows: [] });

    const res = await request(app).delete("/api/logs/999");

    expect(res.status).toBe(404);
  });
});

