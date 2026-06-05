import { LogList } from "./components/log-list";
import { LogForm } from "./components/log-form";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-foreground/10 px-6 py-4">
        <h1 className="text-2xl font-bold tracking-tight">Wellness Log</h1>
        <p className="text-sm text-foreground/60 mt-1">
          体調と感情を毎日記録
        </p>
      </header>
      <main className="mx-auto max-w-2xl px-4 py-8 flex flex-col gap-8">
        <LogForm />
        <LogList />
      </main>
    </div>
  );
}
