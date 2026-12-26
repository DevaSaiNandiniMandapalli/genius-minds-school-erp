"use client";

import { useState } from "react";

/**
 * Pure-React SVG charts — no chart library.
 * Responsive via viewBox; hover tooltips implemented in React.
 */

const BRAND = "#f97316";
const ACCENT = "#ec4899";
const GRID = "var(--line, #262634)";
const AXIS = "var(--fg-muted, #9a9aa8)";

const W = 600;
const H = 260;
const PAD = { top: 14, right: 12, bottom: 28, left: 44 };

function smoothPath(pts: Array<[number, number]>): string {
  if (pts.length === 0) return "";
  if (pts.length === 1) return `M${pts[0][0]},${pts[0][1]}`;
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const mx = (x0 + x1) / 2;
    d += ` C${mx},${y0} ${mx},${y1} ${x1},${y1}`;
  }
  return d;
}

interface Hover { px: number; py: number; label: string; value: string }

function HoverTip({ hover }: { hover: Hover | null }) {
  if (!hover) return null;
  return (
    <div
      className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-semibold text-foreground shadow-lg"
      style={{ left: `${(hover.px / W) * 100}%`, top: `${(hover.py / H) * 100}%`, marginTop: -8 }}
    >
      {hover.label && <span className="mr-1.5 text-muted">{hover.label}</span>}
      {hover.value}
    </div>
  );
}

// ---------------------------------------------------------------- Area chart
export function AttendanceTrendChart({ data }: { data: Array<{ date: string; pct: number }> }) {
  const [hover, setHover] = useState<Hover | null>(null);
  if (data.length === 0) return <p className="py-16 text-center text-sm text-muted">No attendance recorded yet.</p>;

  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (data.length === 1 ? innerW / 2 : (i / (data.length - 1)) * innerW);
  const y = (pct: number) => PAD.top + innerH - (pct / 100) * innerH;
  const pts = data.map((d, i) => [x(i), y(d.pct)] as [number, number]);
  const line = smoothPath(pts);
  const area = `${line} L${pts[pts.length - 1][0]},${PAD.top + innerH} L${pts[0][0]},${PAD.top + innerH} Z`;

  return (
    <div className="relative w-full">
      <HoverTip hover={hover} />
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Attendance trend">
        <defs>
          <linearGradient id="attGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={ACCENT} stopOpacity={0.4} />
            <stop offset="100%" stopColor={ACCENT} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        {[0, 25, 50, 75, 100].map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} stroke={GRID} strokeDasharray="3 3" />
            <text x={PAD.left - 8} y={y(t) + 4} textAnchor="end" fontSize={11} fill={AXIS}>{t}%</text>
          </g>
        ))}
        {data.map((d, i) =>
          i % 2 === 0 ? (
            <text key={i} x={x(i)} y={H - 8} textAnchor="middle" fontSize={10} fill={AXIS}>
              {d.date.slice(8) + "/" + d.date.slice(5, 7)}
            </text>
          ) : null,
        )}
        <path d={area} fill="url(#attGrad)" />
        <path d={line} fill="none" stroke={ACCENT} strokeWidth={2.5} strokeLinecap="round" />
        {pts.map(([px, py], i) => (
          <g key={i}>
            <circle cx={px} cy={py} r={hover && Math.abs(hover.px - px) < 3 ? 5 : 3} fill={ACCENT} />
            <circle
              cx={px} cy={py} r={14} fill="transparent" className="cursor-pointer"
              onMouseEnter={() => setHover({ px, py, label: data[i].date.slice(5), value: data[i].pct + "%" })}
              onMouseLeave={() => setHover(null)}
            />
          </g>
        ))}
      </svg>
    </div>
  );
}

// ----------------------------------------------------------------- Bar chart
export function BarChartPure({ data, valueFormat, alternating }: {
  data: Array<{ label: string; value: number }>;
  valueFormat?: (v: number) => string;
  alternating?: boolean;
}) {
  const [hover, setHover] = useState<Hover | null>(null);
  if (data.length === 0) return <p className="py-16 text-center text-sm text-muted">No data yet.</p>;

  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const max = Math.max(...data.map((d) => d.value), 1);
  const yTicks = 4;
  const slot = innerW / data.length;
  const barW = Math.min(slot * 0.55, 40);

  return (
    <div className="relative w-full">
      <HoverTip hover={hover} />
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Bar chart">
        {Array.from({ length: yTicks + 1 }, (_, i) => {
          const t = (max / yTicks) * i;
          const yy = PAD.top + innerH - (t / max) * innerH;
          return (
            <g key={i}>
              <line x1={PAD.left} x2={W - PAD.right} y1={yy} y2={yy} stroke={GRID} strokeDasharray="3 3" />
              <text x={PAD.left - 8} y={yy + 4} textAnchor="end" fontSize={11} fill={AXIS}>
                {t >= 1000 ? Math.round(t / 1000) + "k" : Math.round(t)}
              </text>
            </g>
          );
        })}
        {data.map((d, i) => {
          const bh = (d.value / max) * innerH;
          const bx = PAD.left + slot * i + (slot - barW) / 2;
          const by = PAD.top + innerH - bh;
          const fill = alternating ? (i % 2 === 0 ? BRAND : ACCENT) : BRAND;
          return (
            <g key={i}>
              <rect x={bx} y={by} width={barW} height={bh} rx={6} fill={fill}
                className="transition-opacity" opacity={hover && hover.px !== bx ? 0.75 : 1} />
              <text x={bx + barW / 2} y={H - 8} textAnchor="middle" fontSize={10} fill={AXIS}>{d.label}</text>
              <rect
                x={PAD.left + slot * i} y={PAD.top} width={slot} height={innerH} fill="transparent" className="cursor-pointer"
                onMouseEnter={() => setHover({ px: bx + barW / 2, py: by, label: d.label, value: valueFormat ? valueFormat(d.value) : String(d.value) })}
                onMouseLeave={() => setHover(null)}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// Convenience wrappers matching the dashboard's data shapes
export function EnrollmentChart({ data }: { data: Array<{ name: string; students: number }> }) {
  return <BarChartPure data={data.map((d) => ({ label: d.name.replace("Grade ", "G"), value: d.students }))} alternating />;
}

export function CollectionsChart({ data }: { data: Array<{ month: string; amount: number }> }) {
  return (
    <BarChartPure
      data={data.map((d) => ({ label: d.month, value: d.amount }))}
      valueFormat={(v) => "₹" + v.toLocaleString("en-IN")}
    />
  );
}