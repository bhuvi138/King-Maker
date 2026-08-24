import {
  AnalysisCreatedResponse,
  AnalysisStatusResponse,
  FramesResponse,
  MediaType,
} from "../types";

const BASE = "/api";

export function detectMediaType(file: File): MediaType | null {
  const ext = file.name.split(".").pop()?.toLowerCase();
  if (!ext) return null;
  if (["jpg", "jpeg", "png", "webp"].includes(ext)) return "image";
  if (["mp4", "mov", "avi", "mkv"].includes(ext)) return "video";
  if (["wav", "mp3", "m4a"].includes(ext)) return "audio";
  return null;
}

export async function submitAnalysis(file: File, mediaType: MediaType): Promise<AnalysisCreatedResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${BASE}/analyze/${mediaType}`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const detail = await safeErrorDetail(res);
    throw new Error(detail);
  }
  return res.json();
}

export async function getAnalysis(analysisId: string): Promise<AnalysisStatusResponse> {
  const res = await fetch(`${BASE}/analysis/${analysisId}`);
  if (!res.ok) {
    const detail = await safeErrorDetail(res);
    throw new Error(detail);
  }
  return res.json();
}

export async function getFrames(analysisId: string): Promise<FramesResponse> {
  const res = await fetch(`${BASE}/analysis/${analysisId}/frames`);
  if (!res.ok) {
    const detail = await safeErrorDetail(res);
    throw new Error(detail);
  }
  return res.json();
}

async function safeErrorDetail(res: Response): Promise<string> {
  try {
    const body = await res.json();
    return body.detail || `Request failed (${res.status})`;
  } catch {
    return `Request failed (${res.status})`;
  }
}

/** Polls an in-progress analysis until it reaches a terminal status. */
export function pollAnalysis(
  analysisId: string,
  onUpdate: (status: AnalysisStatusResponse) => void,
  intervalMs = 1000
): () => void {
  let cancelled = false;

  const tick = async () => {
    if (cancelled) return;
    try {
      const status = await getAnalysis(analysisId);
      if (cancelled) return;
      onUpdate(status);
      if (status.status === "completed" || status.status === "failed") {
        return;
      }
      setTimeout(tick, intervalMs);
    } catch (err) {
      if (!cancelled) setTimeout(tick, intervalMs * 2);
    }
  };

  tick();
  return () => {
    cancelled = true;
  };
}
