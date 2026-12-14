import { useEffect, useState } from "react";
import { api } from "../services/api";
import type { Performance as Perf } from "../types";
import { SimpleBar } from "../charts/charts";

export default function Performance() {
  const [p, setP] = useState<Perf | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => { api.performance().then(setP).catch((e: Error) => setErr(e.message)); }, []);
  return (
    <div className="space-y-4">
      <h1 className="h-page">Model Performance</h1>
      {err && <div role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">{err}</div>}
      {p && (
        <div className="card">
          <span className="rounded-full border border-cyan-400/40 px-3 py-1 text-xs text-cyan-300">{p.label}</span>
          <div className="mt-4"><SimpleBar unit="%" domain={[70, 100]} data={p.results.map((r) => ({ name: r.model, value: r.accuracy }))} /></div>
          <div className="mt-4 grid gap-3 sm:grid-cols-4">{p.results.map((r) => <div key={r.model} className="rounded-lg border border-white/10 p-3"><p className="text-xs text-slate-400">{r.model}</p><p className="text-xl font-semibold text-white">{r.accuracy}%</p></div>)}</div>
          <p className="mt-4 text-sm text-slate-400">{p.note}</p>
        </div>
      )}
    </div>
  );
}
