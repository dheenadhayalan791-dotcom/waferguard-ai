import { Link } from "react-router-dom";
import type { Prediction } from "../types";
import { Badge, fmtDate, pct } from "../components/ui";
import { ProbChart } from "../charts/charts";

function downloadReport(r: Prediction) {
  const rows = Object.entries(r.probabilities).map(([k, v]) => `<tr><td>${k}</td><td>${pct(v)}</td></tr>`).join("");
  const html = `<!doctype html><meta charset="utf-8"><title>Inspection ${r.id}</title>
<style>body{font-family:system-ui;max-width:760px;margin:2rem auto;padding:0 1rem}td,th{border:1px solid #ccc;padding:6px 10px;text-align:left}table{border-collapse:collapse}img{max-width:300px;margin-right:12px}</style>
<h1>WaferGuard AI – Inspection Report</h1>
${r.demo_mode ? "<p><b>DEMO MODE:</b> placeholder output, not produced by a trained model.</p>" : ""}
<p>ID: ${r.id}<br>Date: ${fmtDate(r.timestamp)}<br>Model: ${r.model_name}</p>
<h2>${r.predicted_class} (${pct(r.confidence)})</h2><p>Status: ${r.status} · Severity: ${r.severity}</p><p>${r.summary}</p>
<img src="${r.original_image}" alt="original"><img src="${r.processed_image}" alt="processed">
<h3>Class probabilities</h3><table><tr><th>Class</th><th>Probability</th></tr>${rows}</table>`;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([html], { type: "text/html" }));
  a.download = `inspection-${r.id}.html`;
  a.click();
  URL.revokeObjectURL(a.href);
}

export default function Result({ result: r }: { result: Prediction | null }) {
  if (!r) return (
    <div className="card text-center">
      <p className="text-slate-300">No analysis yet.</p>
      <Link to="/inspect" className="btn btn-primary mt-4">Start Inspection</Link>
    </div>
  );
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="h-page">Analysis Result</h1>
        <div className="flex gap-2">
          <button className="btn btn-primary" onClick={() => downloadReport(r)}>Generate Inspection Report</button>
          <Link to="/inspect" className="btn btn-ghost">New Inspection</Link>
        </div>
      </div>
      {r.demo_mode && <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200">DEMO MODE – this result is placeholder output and does not reflect a trained model.</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card"><p className="text-xs text-slate-400">PREDICTION</p><p className="mt-2 text-xl font-semibold uppercase text-white">{r.predicted_class}</p></div>
        <div className="card"><p className="text-xs text-slate-400">CONFIDENCE</p><p className="mt-2 text-xl font-semibold text-white">{pct(r.confidence)}</p></div>
        <div className="card"><p className="text-xs text-slate-400">STATUS</p><div className="mt-2"><Badge value={r.status} /></div></div>
        <div className="card"><p className="text-xs text-slate-400">SEVERITY</p><div className="mt-2"><Badge value={r.severity} /></div></div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <figure className="card"><img src={r.original_image} alt="Original wafer" className="mx-auto max-h-72 rounded" /><figcaption className="mt-2 text-center text-xs text-slate-400">Original Image</figcaption></figure>
        <figure className="card"><img src={r.processed_image} alt="Processed wafer" className="mx-auto max-h-72 rounded" /><figcaption className="mt-2 text-center text-xs text-slate-400">Processed Image</figcaption></figure>
      </div>
      <div className="card"><h2 className="mb-2 font-medium text-white">Analysis Summary</h2><p className="text-slate-300">{r.summary}</p>
        <p className="mt-3 font-mono text-xs text-slate-500">{r.id} · {fmtDate(r.timestamp)} · {r.model_name}</p></div>
      <div className="card"><h2 className="mb-2 font-medium text-white">Class probabilities</h2><ProbChart data={r.probabilities} /></div>
    </div>
  );
}
