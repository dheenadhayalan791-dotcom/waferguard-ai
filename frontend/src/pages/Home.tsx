import { Link } from "react-router-dom";

const FEATURES = [
  ["Wafer-map input", "Upload a grayscale PNG: outside wafer = 0, normal die = 128, defect die = 255."],
  ["Nine classes", "Normal, Center, Donut, Edge-Loc, Edge-Ring, Loc, Near-full, Random, Scratch."],
  ["Trained prototype", "A CNN trained on labeled LSWMD wafer maps classifies the defect pattern."],
  ["Validation", "The current baseline reached 66% accuracy on its held-out validation subset."],
];

export default function Home() {
  return (
    <div>
      <section className="py-12 text-center sm:py-20">
        <p className="mb-3 font-mono text-xs uppercase tracking-widest text-cyan-400">
          Semiconductor wafer-map classification
        </p>
        <h1 className="mx-auto max-w-3xl text-4xl font-bold text-white sm:text-5xl">
          Wafer Map Defect Pattern Classification
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-slate-400">
          Classify defect patterns from grayscale wafer maps using a trained CNN prototype.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/inspect" className="btn btn-primary">Start Inspection</Link>
          <Link to="/about" className="btn btn-ghost">Explore Methodology</Link>
        </div>
      </section>
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map(([title, description]) => (
          <div key={title} className="card">
            <div className="mb-3 h-1 w-8 rounded bg-cyan-400" />
            <h3 className="font-medium text-white">{title}</h3>
            <p className="mt-2 text-sm text-slate-400">{description}</p>
          </div>
        ))}
      </section>
    </div>
  );
}