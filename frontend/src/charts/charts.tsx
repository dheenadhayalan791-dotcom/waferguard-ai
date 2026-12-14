import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from "recharts";

export const COLORS = ["#22d3ee", "#f87171", "#fb923c", "#facc15", "#a78bfa", "#34d399"];
const tip = { contentStyle: { background: "#0f172a", border: "1px solid rgba(255,255,255,.1)", borderRadius: 8 } };
const axis = { stroke: "#64748b", fontSize: 12 };

export function ProbChart({ data }: { data: Record<string, number> }) {
  const rows = Object.entries(data).map(([name, v]) => ({ name, value: +(v * 100).toFixed(1) }));
  return (
    <ResponsiveContainer width="100%" height={Math.max(220, rows.length * 42)}>
      <BarChart data={rows} layout="vertical" margin={{ left: 10, right: 20 }}>
        <XAxis type="number" domain={[0, 100]} unit="%" {...axis} />
        <YAxis type="category" dataKey="name" width={140} {...axis} />
        <Tooltip {...tip} formatter={(v: number) => `${v}%`} />
        <Bar dataKey="value" radius={4}>{rows.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function DistChart({ data }: { data: { name: string; value: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={2}>
          {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
        </Pie>
        <Tooltip {...tip} /><Legend wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function SimpleBar({ data, unit = "", domain }: { data: { name: string; value: number }[]; unit?: string; domain?: [number, number] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data}>
        <XAxis dataKey="name" {...axis} /><YAxis unit={unit} domain={domain} {...axis} />
        <Tooltip {...tip} formatter={(v: number) => `${v}${unit}`} />
        <Bar dataKey="value" radius={[4, 4, 0, 0]}>{data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
