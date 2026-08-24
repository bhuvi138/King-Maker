interface Props {
  label: string;
  value: number | null; // 0-1
  size?: number;
}

function colorFor(value: number): string {
  if (value <= 0.3) return "#4de68a"; // signal.green
  if (value <= 0.7) return "#e6a94d"; // signal.amber
  return "#e6534d"; // signal.red
}

export default function ScoreGauge({ label, value, size = 108 }: Props) {
  const radius = size / 2 - 8;
  const circumference = 2 * Math.PI * radius;
  const pct = value ?? 0;
  const offset = circumference * (1 - pct);
  const color = value === null ? "#6b7885" : colorFor(pct);

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90 absolute inset-0">
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#232b35" strokeWidth={7} />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={7}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={value === null ? circumference : offset}
            style={{ transition: "stroke-dashoffset 0.6s ease, stroke 0.3s ease" }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-mono text-lg font-medium text-slate-100">
            {value === null ? "—" : `${(value * 100).toFixed(1)}%`}
          </span>
        </div>
      </div>
      <span className="mono-tag text-console-muted text-center leading-tight">{label}</span>
    </div>
  );
}
