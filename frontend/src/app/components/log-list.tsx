"use client";

import { useEffect, useState } from "react";
import type { WellnessLog } from "@/lib/types";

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
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/logs")
      .then((r) => r.json())
      .then(setLogs)
      .finally(() => setLoading(false));
  }, []);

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
    </section>
  );
}
