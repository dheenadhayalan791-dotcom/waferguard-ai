import { useEffect, useState } from "react";
import { Link, NavLink, Route, Routes } from "react-router-dom";
import { api } from "./services/api";
import type { Health, Prediction } from "./types";
import { DemoBanner } from "./components/ui";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Inspect from "./pages/Inspect";
import Result from "./pages/Result";
import History from "./pages/History";
import Performance from "./pages/Performance";
import About from "./pages/About";

const NAV = [["/dashboard", "Dashboard"], ["/inspect", "Inspection"], ["/result", "Result"], ["/history", "History"], ["/performance", "Model Performance"], ["/about", "Methodology"]];

export default function App() {
  const [open, setOpen] = useState(false);
  const [health, setHealth] = useState<Health | null>(null);
  const [result, setResultState] = useState<Prediction | null>(() => {
    try { return JSON.parse(localStorage.getItem("wg:last") ?? "null"); } catch { return null; }
  });
  const setResult = (p: Prediction) => {
    setResultState(p);
    try { localStorage.setItem("wg:last", JSON.stringify(p)); } catch { /* storage full */ }
  };
  useEffect(() => { api.health().then(setHealth).catch(() => setHealth(null)); }, []);

  return (
    <div className="min-h-screen circuit">
      {health?.demo_mode && <DemoBanner />}
      <header className="sticky top-0 z-20 border-b border-white/10 bg-slate-950/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="font-semibold text-white">Wafer<span className="text-cyan-400">Guard</span> AI</Link>
          <button className="rounded border border-white/15 px-3 py-1 text-sm md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
          <nav className="hidden items-center gap-5 text-sm md:flex">
            {NAV.map(([to, label]) => (
              <NavLink key={to} to={to} className={({ isActive }) => (isActive ? "text-cyan-300" : "text-slate-400 hover:text-white")}>{label}</NavLink>
            ))}
          </nav>
        </div>
        {open && (
          <nav className="flex flex-col gap-3 border-t border-white/10 px-4 py-3 text-sm md:hidden" onClick={() => setOpen(false)}>
            {NAV.map(([to, label]) => <NavLink key={to} to={to} className="text-slate-300">{label}</NavLink>)}
          </nav>
        )}
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/inspect" element={<Inspect onResult={setResult} />} />
          <Route path="/result" element={<Result result={result} />} />
          <Route path="/history" element={<History />} />
          <Route path="/performance" element={<Performance />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<p className="text-slate-400">Page not found. <Link className="text-cyan-300" to="/">Go home</Link></p>} />
        </Routes>
      </main>
    </div>
  );
}
