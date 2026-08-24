import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { ClassificationLabel, IndicatorList, RiskBadge } from "../components/Badges";
import FrameTimeline from "../components/FrameTimeline";
import ScoreGauge from "../components/ScoreGauge";
import { getAnalysis, getFrames } from "../services/api";
import { AnalysisStatusResponse, FrameScore } from "../types";

export default function Results() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<AnalysisStatusResponse | null>(null);
  const [frames, setFrames] = useState<FrameScore[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    getAnalysis(id)
      .then(setData)
      .catch((e) => setError(e.message));
  }, [id]);

  useEffect(() => {
    if (!id || data?.media_type !== "video") return;
    getFrames(id)
      .then((r) => setFrames(r.frames))
      .catch(() => {});
  }, [id, data?.media_type]);

  if (error) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-16">
        <p className="text-signal-red">{error}</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-16">
        <p className="mono-tag text-console-muted">Loading result…</p>
      </div>
    );
  }

  const gauges = [
    { label: "Visual Analysis", value: data.visual_score },
    { label: "Temporal Analysis", value: data.temporal_score },
    { label: "Voice Analysis", value: data.audio_score },
    { label: "Audio/Video Sync", value: data.sync_score },
  ].filter((g) => g.value !== null);

  return (
    <div className="max-w-4xl mx-auto px-6 py-16">
      <div className="mono-tag text-console-muted mb-2">UnmaskAI Analysis Report</div>
      <p className="text-slate-500 text-sm mb-8 truncate">{data.original_filename}</p>

      {/* Verdict panel */}
      <div className="reticle panel p-8 mb-8">
        <div className="rt-tl" />
        <div className="rt-br" />
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <p className="mono-tag text-console-muted mb-2">Overall Result</p>
            <ClassificationLabel classification={data.classification ?? "suspicious"} />
          </div>
          <div className="text-right">
            <p className="mono-tag text-console-muted mb-2">Confidence</p>
            <p className="font-mono text-3xl text-slate-100">
              {data.overall_score !== null ? `${(data.overall_score * 100).toFixed(1)}%` : "—"}
            </p>
          </div>
        </div>
        <div className="mt-5">{data.risk_level && <RiskBadge level={data.risk_level} />}</div>
      </div>

      {/* Component scores */}
      <div className="panel p-8 mb-8">
        <p className="mono-tag text-console-muted mb-6">Component Scores</p>
        <div className="flex flex-wrap gap-8 justify-around">
          {gauges.map((g) => (
            <ScoreGauge key={g.label} label={g.label} value={g.value} />
          ))}
        </div>
      </div>

      {/* Frame evidence for video */}
      {data.media_type === "video" && frames.length > 0 && (
        <div className="panel p-8 mb-8">
          <p className="mono-tag text-console-muted mb-6">Frame-by-Frame Evidence</p>
          <FrameTimeline frames={frames} />
        </div>
      )}

      <div className="grid grid-cols-2 gap-6 mb-8">
        {/* Indicators */}
        <div className="panel p-6">
          <p className="mono-tag text-console-muted mb-4">Detected Indicators</p>
          <IndicatorList indicators={data.indicators ?? []} />
        </div>

        {/* Explainability */}
        <div className="panel p-6">
          <p className="mono-tag text-console-muted mb-4">Why This Result</p>
          <ul className="space-y-2">
            {(data.explanation ?? []).map((line, i) => (
              <li key={i} className="text-sm text-slate-300 leading-relaxed">
                {line}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Model versions */}
      {data.model_versions && (
        <div className="panel p-6 mb-8">
          <p className="mono-tag text-console-muted mb-3">Model Versions</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {Object.entries(data.model_versions).map(([k, v]) => (
              <div key={k}>
                <p className="mono-tag text-console-muted">{k}</p>
                <p className="font-mono text-xs text-slate-400 truncate">{v}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <p className="mono-tag text-console-muted leading-relaxed border-t border-console-border pt-6">
        {data.disclaimer}
      </p>
    </div>
  );
}
