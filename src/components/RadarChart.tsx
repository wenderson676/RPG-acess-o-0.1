import { useState } from "react";
import type { Attributes } from "@/store/game-store";
import { ATTR_LIST, type AttrId } from "@/data/attributes";

interface Props {
  values: Attributes;
  size?: number;
  onSelect?: (id: AttrId) => void;
  selected?: AttrId | null;
}

const TAU = Math.PI * 2;

export function RadarChart({ values, size = 280, onSelect, selected }: Props) {
  const [hover, setHover] = useState<AttrId | null>(null);
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 28;
  const n = ATTR_LIST.length;

  const point = (i: number, frac: number) => {
    const a = -Math.PI / 2 + (i * TAU) / n;
    return [cx + Math.cos(a) * r * frac, cy + Math.sin(a) * r * frac] as const;
  };

  const ringPath = (frac: number) =>
    ATTR_LIST.map((_, i) => {
      const [x, y] = point(i, frac);
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(" ") + " Z";

  const dataPath =
    ATTR_LIST.map((a, i) => {
      const v = Math.max(0.04, values[a.id] / 100);
      const [x, y] = point(i, v);
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(" ") + " Z";

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      width="100%"
      className="select-none"
      role="img"
      aria-label="Mapa de atributos do personagem"
    >
      <defs>
        <radialGradient id="radar-fill" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.55" />
          <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.15" />
        </radialGradient>
      </defs>

      {[0.25, 0.5, 0.75, 1].map((f) => (
        <path key={f} d={ringPath(f)} fill="none" stroke="var(--border)" strokeWidth={1} opacity={0.6} />
      ))}
      {ATTR_LIST.map((_, i) => {
        const [x, y] = point(i, 1);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="var(--border)" strokeWidth={1} opacity={0.5} />;
      })}

      <path d={dataPath} fill="url(#radar-fill)" stroke="var(--primary)" strokeWidth={2} className="transition-all" />

      {ATTR_LIST.map((a, i) => {
        const v = Math.max(0.04, values[a.id] / 100);
        const [px, py] = point(i, v);
        const [lx, ly] = point(i, 1.18);
        const isOn = hover === a.id || selected === a.id;
        return (
          <g key={a.id} className="cursor-pointer" onMouseEnter={() => setHover(a.id)} onMouseLeave={() => setHover(null)} onClick={() => onSelect?.(a.id)}>
            {/* hit target */}
            <circle cx={lx} cy={ly} r={20} fill="transparent" />
            <circle
              cx={px} cy={py} r={isOn ? 7 : 4}
              fill={`var(--${a.colorVar})`}
              className="transition-all"
              style={{ filter: isOn ? `drop-shadow(0 0 8px var(--${a.colorVar}))` : undefined }}
            />
            <text
              x={lx} y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={10}
              fontWeight={700}
              fill={isOn ? `var(--${a.colorVar})` : "var(--muted-foreground)"}
              style={{ textTransform: "uppercase", letterSpacing: 0.5 }}
            >
              {a.icon} {a.short}
            </text>
            <text
              x={lx} y={ly + 12}
              textAnchor="middle" fontSize={9}
              fill="var(--muted-foreground)" opacity={isOn ? 1 : 0.7}
            >
              {Math.round(values[a.id])}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
