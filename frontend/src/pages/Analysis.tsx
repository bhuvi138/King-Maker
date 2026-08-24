import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import StageTracker from "../components/StageTracker";
import { pollAnalysis } from "../services/api";
import { AnalysisStatusResponse, MediaType, STAGE_ORDER } from "../types";

export default function Analysis() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation() as { state?: { mediaType?: MediaType; filename?: string } };
  const navigate = useNavigate();
  const [status, setStatus] = useState<AnalysisStatusResponse | null>(null);
  const stopRef = useRef<() => void>();

  useEffect(() => {
    if (!id) return;
    stopRef.current = pollAnalysis(id, (s) => {
      setStatus(s);
      if (s.status === "completed") {
        setTimeout(() => navigate(`/results/${id}`), 500);
      }
    });
    return () => stopRef.current?.();
  }, [id, navigate]);

  const mediaType = status?.media_type ?? location.state?.mediaType ?? "image";
  const stages = STAGE_ORDER[mediaType];
  const filename = status?.original_filename ?? location.state?.filename ?? "your file";

  return (
    <div className="max-w-2xl mx-auto px-6 py-16">
      <div className="mb-2 mono-tag text-signal-cyan">Analyzing</div>
      <h1 className="font-display text-3xl font-bold text-slate-100 mb-1 truncate">{filename}</h1>
      <p className="text-console-muted mb-10">
        Analysis ID: <span className="font-mono text-slate-400">{id}</span>
      </p>

      {status?.status === "failed" ? (
        <div className="panel p-6 border-signal-red/40">
          <p className="text-signal-red font-medium mb-1">Analysis failed</p>
          <p className="text-sm text-console-muted">{status.error_message ?? "An unexpected error occurred."}</p>
        </div>
      ) : (
        <StageTracker stages={stages} currentStage={status?.current_stage ?? stages[0]} status={status?.status ?? "queued"} />
      )}
    </div>
  );
}
