import { DragEvent, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import type { Prediction } from "../types";
import { Flow } from "../components/ui";

const STEPS = ["Wafer map input", "Resize map", "Normalize die values", "9-class CNN", "Result"];
const MAX_MB = 10;

export default function Inspect({ onResult }: { onResult: (p: Prediction) => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(-1);
  const [drag, setDrag] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const nav = useNavigate();

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  useEffect(() => {
    if (!busy) return;
    const timer = setInterval(() => setStep((current) => Math.min(current + 1, STEPS.length - 1)), 350);
    return () => clearInterval(timer);
  }, [busy]);

  const pick = (file?: File) => {
    if (!file) return;
    if (file.type !== "image/png") return setError("Upload a grayscale wafer-map PNG.");
    if (file.size > MAX_MB * 1024 * 1024) return setError(`File too large. Maximum size is ${MAX_MB} MB.`);
    setError(null);
    setFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const remove = () => {
    setFile(null);
    setPreview(null);
    setError(null);
    setStep(-1);
    if (input.current) input.current.value = "";
  };

  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    setDrag(false);
    pick(event.dataTransfer.files[0]);
  };

  const analyze = async () => {
    if (!file) return;
    setBusy(true);
    setError(null);
    setStep(0);
    try {
      const result = await api.predict(file);
      onResult(result);
      nav("/result");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Analysis failed.");
      setStep(-1);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="h-page">Wafer Map Inspection</h1>
      <p className="text-slate-400">
        Upload a grayscale PNG wafer map: outside wafer = 0, normal die = 128, defect die = 255.
      </p>
      {!preview ? (
        <div
          onDragOver={(event) => { event.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={onDrop}
          className={`card flex min-h-[260px] flex-col items-center justify-center border-2 border-dashed text-center ${drag ? "border-cyan-400 bg-cyan-400/10" : "border-white/20"}`}
        >
          <p className="text-lg text-white">Drag &amp; drop a grayscale wafer-map PNG here</p>
          <p className="mt-1 text-sm text-slate-400">PNG only, up to {MAX_MB} MB</p>
          <button className="btn btn-primary mt-5" onClick={() => input.current?.click()}>
            Browse PNG
          </button>
        </div>
      ) : (
        <div className="card flex flex-col items-center gap-4">
          <img src={preview} alt="Wafer-map preview" className="max-h-80 rounded-lg border border-white/10" />
          <p className="text-sm text-slate-400">{file?.name} · {((file?.size ?? 0) / 1024).toFixed(0)} KB</p>
          <div className="flex gap-3">
            <button className="btn btn-primary" onClick={analyze} disabled={busy}>
              {busy ? "Analyzing…" : "Analyze Map"}
            </button>
            <button className="btn btn-ghost" onClick={remove} disabled={busy}>Remove Map</button>
          </div>
        </div>
      )}
      <input
        ref={input}
        type="file"
        accept=".png,image/png"
        className="hidden"
        onChange={(event) => pick(event.target.files?.[0])}
      />
      {error && <div role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">{error}</div>}
      <div className="card">
        <h2 className="mb-3 text-sm font-medium text-white">Model pipeline</h2>
        <Flow steps={STEPS} active={step} />
      </div>
    </div>
  );
}