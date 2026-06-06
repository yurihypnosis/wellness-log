"use client";

import { useEffect, useState } from "react";
import type { WellnessLog, Pagination } from "@/lib/types";

const PER_PAGE = 10;

function healthColor(v: number): string {
  if (v <= 3) return "text-green-600 dark:text-green-400";
  if (v <= 6) return "text-yellow-600 dark:text-yellow-400";
  return "text-red-600 dark:text-red-400";
}

function emotionColor(v: number): string {
  if (v <= 3) return "text-blue-600 dark:text-blue-400";
  if (v <= 6) return "text-orange-600 dark:text-orange-400";
  return "text-red-600 dark:text-red-400";
}

export function LogList() {
  const [logs, setLogs] = useState<WellnessLog[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/logs?page=${page}&perPage=${PER_PAGE}`)
      .then((r) => r.json())
      .then(({ data, pagination }) => {
        setLogs(data);
        setPagination(pagination);
      })
      .finally(() => setLoading(false));
  }, [page]);

  if (loading) {
    return (
      <div className="text-center text-foreground/50 py-8">読み込み中...</div>
    );
  }

  if (logs.length === 0) {
    return (
      <div className="text-center text-foreground/50 py-8">
        まだ記録がありません
      </div>
    );
  }

  return (
    <section>
      <h2 className="text-lg font-semibold mb-4">記録一覧</h2>

      <div className="flex flex-col gap-3">
        {logs.map((log) => (
          <div
            key={log.id}
            className="rounded-xl border border-foreground/10 bg-foreground/[0.02] p-4"
          >
            <div className="flex items-center justify-between mb-2">
              <time className="text-sm font-medium text-foreground/60">
                {log.logged_at}
              </time>
              <div className="flex gap-4 text-sm">
                <span>
                  体調{" "}
                  <span className={`font-bold ${healthColor(log.health)}`}>
                    {log.health}
                  </span>
                </span>
                <span>
                  感情{" "}
                  <span className={`font-bold ${emotionColor(log.emotion)}`}>
                    {log.emotion}
                  </span>
                </span>
              </div>
            </div>
            {log.memo && (
              <p className="text-sm text-foreground/70 whitespace-pre-wrap">
                {log.memo}
              </p>
            )}
          </div>
        ))}
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between mt-6">
          <button
            onClick={() => setPage((p) => p - 1)}
            disabled={page === 1}
            className="rounded-lg border border-foreground/20 px-4 py-2 text-sm disabled:opacity-30 hover:bg-foreground/5 transition-colors"
          >
            ← 前へ
          </button>
          <span className="text-sm text-foreground/50">
            {page} / {pagination.totalPages}
          </span>
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={page === pagination.totalPages}
            className="rounded-lg border border-foreground/20 px-4 py-2 text-sm disabled:opacity-30 hover:bg-foreground/5 transition-colors"
          >
            次へ →
          </button>
        </div>
      )}
    </section>
  );
}
