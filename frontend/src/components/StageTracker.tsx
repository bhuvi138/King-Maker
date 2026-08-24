import { STAGE_LABELS } from "../types";

interface Props {
  stages: string[];
  currentStage: string | null;
  status: "queued" | "processing" | "completed" | "failed";
}

export default function StageTracker({ stages, currentStage, status }: Props) {
  const currentIndex = currentStage ? stages.indexOf(currentStage) : -1;

  return (
    <div className="panel p-6">
      <ol className="space-y-0">
        {stages.map((stage, i) => {
          const isDone = status === "completed" || i < currentIndex;
          const isActive = status === "processing" && i === currentIndex;
          const isFailed = status === "failed" && i === currentIndex;

          return (
            <li key={stage} className="flex items-start gap-4">
              <div className="flex flex-col items-center">
                <div
                  className={`w-3 h-3 rounded-full border-2 flex-shrink-0 mt-1 transition-colors ${
                    isFailed
                      ? "border-signal-red bg-signal-red"
                      : isDone
                      ? "border-signal-green bg-signal-green"
                      : isActive
                      ? "border-signal-cyan bg-signal-cyan animate-pulse"
                      : "border-console-border bg-transparent"
                  }`}
                />
                {i < stages.length - 1 && (
                  <div
                    className={`w-px flex-1 min-h-[28px] ${
                      isDone ? "bg-signal-green/40" : "bg-console-border"
                    }`}
                  />
                )}
              </div>
              <div className="pb-7">
                <p
                  className={`text-sm font-medium ${
                    isFailed
                      ? "text-signal-red"
                      : isActive
                      ? "text-signal-cyan"
                      : isDone
                      ? "text-slate-200"
                      : "text-console-muted"
                  }`}
                >
                  {STAGE_LABELS[stage] ?? stage}
                </p>
                {isActive && <p className="mono-tag text-console-muted mt-0.5">Running…</p>}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
