import { useState } from "react";
import { useNavigate } from "react-router-dom";
import UploadZone from "../components/UploadZone";
import { detectMediaType, submitAnalysis } from "../services/api";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleFile = (f: File) => {
    setError(null);
    const type = detectMediaType(f);
    if (!type) {
      setError("Unsupported file format. Please upload a JPG, PNG, WEBP, MP4, MOV, AVI, MKV, WAV, MP3, or M4A file.");
      setFile(null);
      return;
    }
    setFile(f);
  };

  const startAnalysis = async () => {
    if (!file) return;
    const type = detectMediaType(file);
    if (!type) return;
    setSubmitting(true);
    setError(null);
    try {
      const created = await submitAnalysis(file, type);
      navigate(`/analysis/${created.analysis_id}`, { state: { mediaType: type, filename: file.name } });
    } catch (e: any) {
      setError(e.message ?? "Something went wrong submitting your file.");
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-16">
      <div className="mb-3 flex items-center gap-2">
        <span className="mono-tag text-signal-cyan">Forensic Media Analysis</span>
        <span className="w-1 h-1 rounded-full bg-console-muted" />
        <span className="mono-tag text-console-muted">v0.1 · phase 1</span>
      </div>
      <h1 className="font-display text-5xl font-bold tracking-tight text-slate-100 leading-[1.1] mb-5">
        Is it real, or was it made?
      </h1>
      <p className="text-slate-400 text-lg leading-relaxed max-w-2xl mb-10">
        UnmaskAI examines images, video, and audio for the signal traces AI generation and manipulation
        tend to leave behind — facial boundary artifacts, temporal flicker, synthetic voice
        characteristics, and audio/video desync — and returns a probability, not a verdict.
      </p>

      <UploadZone onFileSelected={handleFile} error={error} />

      {file && !error && (
        <div className="panel p-4 mt-5 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <span className="mono-tag px-2 py-1 rounded border border-console-border text-signal-cyan flex-shrink-0">
              {detectMediaType(file)?.toUpperCase()}
            </span>
            <span className="text-slate-300 text-sm truncate">{file.name}</span>
            <span className="mono-tag text-console-muted flex-shrink-0">
              {(file.size / (1024 * 1024)).toFixed(2)} MB
            </span>
          </div>
          <button
            onClick={startAnalysis}
            disabled={submitting}
            className="mono-tag flex-shrink-0 ml-4 px-5 py-2.5 rounded bg-signal-cyan text-console-bg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {submitting ? "Starting…" : "Start Analysis"}
          </button>
        </div>
      )}

      <div className="grid grid-cols-3 gap-4 mt-16">
        {[
          { label: "Visual & Facial", desc: "Face detection, blending seams, lighting & texture consistency" },
          { label: "Temporal", desc: "Frame-to-frame flicker and expression continuity across video" },
          { label: "Voice & Sync", desc: "Synthetic speech traits and audio/video timing alignment" },
        ].map((c) => (
          <div key={c.label} className="panel p-5">
            <p className="mono-tag text-signal-cyan mb-2">{c.label}</p>
            <p className="text-sm text-console-muted leading-relaxed">{c.desc}</p>
          </div>
        ))}
      </div>

      <p className="mono-tag text-console-muted mt-12 leading-relaxed">
        Detection is probabilistic and can produce false positives and false negatives. Results are not
        proof of manipulation.
      </p>
    </div>
  );
}
