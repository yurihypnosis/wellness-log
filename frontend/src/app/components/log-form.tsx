"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const LEVEL_LABELS: Record<number, string> = {
  0: "最高",
  1: "良い",
  2: "やや良い",
  3: "普通+",
  4: "普通",
  5: "普通-",
  6: "やや悪い",
  7: "悪い",
  8: "かなり悪い",
  9: "とても悪い",
  10: "最悪",
};

export function LogForm() {
  const router = useRouter();
  const [health, setHealth] = useState(5);
  const [emotion, setEmotion] = useState(5);
  const [memo, setMemo] = useState("");
  const [loggedAt, setLoggedAt] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          logged_at: loggedAt,
          health,
          emotion,
          memo: memo || null,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error?.toString() ?? "保存に失敗しました");
      }
      setMemo("");
      setHealth(5);
      setEmotion(5);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "保存に失敗しました");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-foreground/10 bg-foreground/[0.02] p-6 flex flex-col gap-5"
    >
      <h2 className="text-lg font-semibold">記録する</h2>

      {error && (
        <p className="text-sm text-red-500 bg-red-50 dark:bg-red-900/20 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      <div>
        <label className="block text-sm font-medium mb-1" htmlFor="loggedAt">
          日付
        </label>
        <input
          id="loggedAt"
          type="date"
          value={loggedAt}
          onChange={(e) => setLoggedAt(e.target.value)}
          className="rounded-lg border border-foreground/20 bg-background px-3 py-2 text-sm w-full"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">
          体調指数: <span className="font-mono">{health}</span>{" "}
          <span className="text-foreground/50">({LEVEL_LABELS[health]})</span>
        </label>
        <input
          type="range"
          min={0}
          max={10}
          value={health}
          onChange={(e) => setHealth(Number(e.target.value))}
          className="w-full accent-blue-500"
        />
        <div className="flex justify-between text-xs text-foreground/40 mt-1">
          <span>0 最高</span>
          <span>10 最悪</span>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">
          感情指数: <span className="font-mono">{emotion}</span>{" "}
          <span className="text-foreground/50">({LEVEL_LABELS[emotion]})</span>
        </label>
        <input
          type="range"
          min={0}
          max={10}
          value={emotion}
          onChange={(e) => setEmotion(Number(e.target.value))}
          className="w-full accent-purple-500"
        />
        <div className="flex justify-between text-xs text-foreground/40 mt-1">
          <span>0 最高</span>
          <span>10 最悪</span>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1" htmlFor="memo">
          メモ
        </label>
        <textarea
          id="memo"
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          placeholder="今日の体調や気分について..."
          rows={3}
          maxLength={2000}
          className="rounded-lg border border-foreground/20 bg-background px-3 py-2 text-sm w-full resize-y"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
      >
        {submitting ? "保存中..." : "記録する"}
      </button>
    </form>
  );
}
