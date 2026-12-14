import { ReactNode } from "react";

const TONE: Record<string, string> = {
  High: "bg-red-500/15 text-red-300 border-red-500/30",
  Medium: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  Low: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  None: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  "Defect Detected": "bg-red-500/15 text-red-300 border-red-500/30",
  "No Defect": "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
};

export const Badge = ({ value }: { value: string }) => (
  <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium ${TONE[value] ?? "border-white/15"}`}>{value}</span>
);

export const Stat = ({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) => (
  <div className="card">
    <p className="text-xs uppercase tracking-wider text-slate-400">{label}</p>
    <p className="mt-2 text-3xl font-semibold text-white">{value}</p>
    {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
  </div>
);

export const Flow = ({ steps, active = -1 }: { steps: string[]; active?: number }) => (
  <ol className="flex flex-wrap items-center gap-2 text-sm">
    {steps.map((s, i) => (
      <li key={s} className="flex items-center gap-2">
        <span className={`rounded-lg border px-3 py-1.5 transition ${i <= active ? "border-cyan-400/60 bg-cyan-400/15 text-cyan-200" : "border-white/10 bg-white/5 text-slate-300"}`}>{s}</span>
        {i < steps.length - 1 && <span className="text-cyan-500/60">→</span>}
      </li>
    ))}
  </ol>
);

export const DemoBanner = () => (
  <div className="border-b border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-center text-xs text-amber-200">
    DEMO MODE – Connect a trained CNN model for real predictions.
  </div>
);

export const fmtDate = (iso: string) => new Date(iso).toLocaleString();
export const pct = (v: number) => `${(v * 100).toFixed(1)}%`;
