import { useEffect, useMemo, useState } from "react";
import { api } from "../services/api";
import type { HistoryRow } from "../types";
import { Badge, fmtDate, pct } from "../components/ui";

type SortKey = "timestamp" | "confidence" | "predicted_class" | "severity";

export default function History() {
  const [rows, setRows] = useState<HistoryRow[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [cls, setCls] = useState("All");
  const [sort, setSort] = useState<SortKey>("timestamp");
  const [asc, setAsc] = useState(false);
  useEffect(() => { api.history().then(setRows).catch((e: Error) => setErr(e.message)); }, []);

  const classes = useMemo(() => ["All", ...Array.from(new Set(rows.map((r) => r.predicted_class)))], [rows]);
  const view = useMemo(() => {
    const t = q.trim().toLowerCase();
    const f = rows.filter((r) => (cls === "All" || r.predicted_class === cls) && (!t || `${r.id} ${r.predicted_class} ${r.severity} ${r.status}`.toLowerCase().includes(t)));
    const dir = asc ? 1 : -1;
    return [...f].sort((a, b) => (a[sort] > b[sort] ? dir : a[sort] < b[sort] ? -dir : 0));
  }, [rows, q, cls, sort, asc]);

  const field = "rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-sm";
  return (
    <div className="space-y-4">
      <h1 className="h-page">Inspection History</h1>
      {err && <div role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">{err}</div>}
      <div className="flex flex-wrap gap-3">
        <input className={field} placeholder="Search ID, class, severity…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className={field} value={cls} onChange={(e) => setCls(e.target.value)}>{classes.map((c) => <option key={c}>{c}</option>)}</select>
        <select className={field} value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
          <option value="timestamp">Sort: Date</option><option value="confidence">Sort: Confidence</option>
          <option value="predicted_class">Sort: Prediction</option><option value="severity">Sort: Severity</option>
        </select>
        <button className="btn btn-ghost" onClick={() => setAsc(!asc)}>{asc ? "Ascending ↑" : "Descending ↓"}</button>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs text-slate-400"><tr><th className="pb-2">Inspection ID</th><th>Date &amp; Time</th><th>Image</th><th>Prediction</th><th>Confidence</th><th>Severity</th><th>Status</th></tr></thead>
          <tbody>
            {view.map((r) => (
              <tr key={r.id} className="border-t border-white/5">
                <td className="py-2 font-mono">{r.id}{r.sample && <span className="ml-2 text-[10px] text-amber-300">SAMPLE</span>}</td>
                <td>{fmtDate(r.timestamp)}</td>
                <td>{r.thumbnail ? <img src={r.thumbnail} alt="" className="h-10 w-10 rounded object-cover" /> : <div className="h-10 w-10 rounded border border-white/10 bg-white/5" />}</td>
                <td>{r.predicted_class}</td><td>{pct(r.confidence)}</td><td><Badge value={r.severity} /></td><td><Badge value={r.status} /></td>
              </tr>
            ))}
            {!view.length && <tr><td colSpan={7} className="py-6 text-center text-slate-500">No inspections match.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
