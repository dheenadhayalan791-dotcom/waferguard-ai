import { useEffect, useState } from "react";
import { api } from "../services/api";
import type { HistoryRow, Performance } from "../types";
import { Badge, Stat, fmtDate, pct } from "../components/ui";
import { DistChart, SimpleBar } from "../charts/charts";

export default function Dashboard() {
  const [rows, setRows] = useState<HistoryRow[]>([]);
  const [perf, setPerf] = useState<Performance | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    Promise.all([api.history(), api.performance()]).then(([h, p]) => { setRows(h); setPerf(p); }).catch((e: Error) => setErr(e.message));
  }, []);

  const defects = rows.filter((r) => r.status !== "No Defect");
  const avg = rows.length ? rows.reduce((s, r) => s + r.confidence, 0) / rows.length : 0;
  const count = (keys: string[], f: (r: HistoryRow) => string) => keys.map((k) => ({ name: k, value: rows.filter((r) => f(r) === k).length }));
  const classes = Array.from(new Set(rows.map((r) => r.predicted_class)));

  return (
    <div className="space-y-6">
      <h1 className="h-page">Dashboard</h1>
      {err && <div role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">{err}</div>}
      {rows.some((r) => r.sample) && <p className="text-xs text-amber-300">Includes sample/demo data for illustration. Your own inspections are added as you run them.</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Total Inspections" value={rows.length} />
        <Stat label="Defects Detected" value={defects.length} />
        <Stat label="Normal Wafers" value={rows.length - defects.length} />
        <Stat label="Average Confidence" value={pct(avg)} />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card"><h2 className="mb-2 text-sm font-medium text-white">Defect distribution</h2><DistChart data={count(classes, (r) => r.predicted_class)} /></div>
        <div className="card"><h2 className="mb-2 text-sm font-medium text-white">Inspections by severity</h2><SimpleBar data={count(["None", "Low", "Medium", "High"], (r) => r.severity)} /></div>
        <div className="card"><h2 className="mb-1 text-sm font-medium text-white">Model performance</h2><p className="mb-2 text-xs text-slate-500">{perf?.label}</p>
          <SimpleBar unit="%" domain={[70, 100]} data={(perf?.results ?? []).map((r) => ({ name: r.model, value: r.accuracy }))} /></div>
      </div>
      <div className="card overflow-x-auto"><h2 className="mb-3 text-sm font-medium text-white">Recent inspections</h2>
        <table className="w-full text-left text-sm"><thead className="text-xs text-slate-400"><tr><th className="pb-2">ID</th><th>Date</th><th>Prediction</th><th>Confidence</th><th>Status</th></tr></thead>
          <tbody>{rows.slice(0, 5).map((r) => (<tr key={r.id} className="border-t border-white/5"><td className="py-2 font-mono">{r.id}</td><td>{fmtDate(r.timestamp)}</td><td>{r.predicted_class}</td><td>{pct(r.confidence)}</td><td><Badge value={r.status} /></td></tr>))}</tbody></table></div>
    </div>
  );
}
