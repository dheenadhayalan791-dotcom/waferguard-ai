import type { Health, HistoryRow, Performance, Prediction } from "../types";

const BASE: string = import.meta.env.VITE_API_URL ?? "";

async function parse<T>(r: Response): Promise<T> {
  if (!r.ok) {
    let msg = `Request failed (${r.status})`;
    try { const b = await r.json(); if (typeof b.detail === "string") msg = b.detail; } catch { /* ignore */ }
    throw new Error(msg);
  }
  return r.json() as Promise<T>;
}

async function get<T>(path: string): Promise<T> {
  try { return parse<T>(await fetch(`${BASE}${path}`)); }
  catch (e) { throw e instanceof TypeError ? new Error("Cannot reach the backend. Is it running on port 8000?") : e; }
}

export const api = {
  health: () => get<Health>("/api/health"),
  history: () => get<HistoryRow[]>("/api/history"),
  performance: () => get<Performance>("/api/model-performance"),
  async predict(file: File): Promise<Prediction> {
    const fd = new FormData();
    fd.append("file", file);
    try { return parse<Prediction>(await fetch(`${BASE}/api/predict`, { method: "POST", body: fd })); }
    catch (e) { throw e instanceof TypeError ? new Error("Cannot reach the backend. Is it running on port 8000?") : e; }
  },
};
