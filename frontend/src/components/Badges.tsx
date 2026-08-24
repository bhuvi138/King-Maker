import { RiskLevel } from "../types";

export function IndicatorList({ indicators }: { indicators: string[] }) {
  if (indicators.length === 0) {
    return <p className="text-sm text-console-muted">No manipulation indicators were detected.</p>;
  }
  return (
    <ul className="space-y-2">
      {indicators.map((ind, i) => (
        <li key={i} className="flex items-start gap-2.5 text-sm text-slate-300">
          <span className="text-signal-amber mt-0.5">✓</span>
          <span>{ind}</span>
        </li>
      ))}
    </ul>
  );
}

const RISK_STYLES: Record<RiskLevel, string> = {
  LOW: "text-signal-green border-signal-green/40 bg-signal-green/10",
  MEDIUM: "text-signal-amber border-signal-amber/40 bg-signal-amber/10",
  HIGH: "text-signal-red border-signal-red/40 bg-signal-red/10",
};

export function RiskBadge({ level }: { level: RiskLevel }) {
  return (
    <span className={`mono-tag px-3 py-1 rounded-full border ${RISK_STYLES[level]}`}>
      Risk: {level}
    </span>
  );
}

const CLASSIFICATION_LABELS: Record<string, string> = {
  likely_real: "REAL",
  suspicious: "SUSPICIOUS",
  likely_deepfake: "DEEPFAKE",
};

const CLASSIFICATION_COLORS: Record<string, string> = {
  likely_real: "text-signal-green",
  suspicious: "text-signal-amber",
  likely_deepfake: "text-signal-red",
};

export function ClassificationLabel({ classification }: { classification: string }) {
  return (
    <span className={`font-display text-4xl font-bold tracking-tight ${CLASSIFICATION_COLORS[classification] ?? "text-slate-200"}`}>
      {CLASSIFICATION_LABELS[classification] ?? classification.toUpperCase()}
    </span>
  );
}
