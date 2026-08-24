export type MediaType = "image" | "video" | "audio";

export type AnalysisStatus = "queued" | "processing" | "completed" | "failed";

export type Classification = "likely_real" | "suspicious" | "likely_deepfake";

export type RiskLevel = "LOW" | "MEDIUM" | "HIGH";

export interface AnalysisCreatedResponse {
  analysis_id: string;
  status: string;
  media_type: MediaType;
}

export interface FrameScore {
  frame_number: number;
  timestamp_seconds: number;
  fake_probability: number;
  thumbnail_url?: string | null;
}

export interface AnalysisStatusResponse {
  analysis_id: string;
  status: AnalysisStatus;
  current_stage: string | null;
  media_type: MediaType;
  original_filename: string;

  visual_score: number | null;
  temporal_score: number | null;
  audio_score: number | null;
  sync_score: number | null;
  overall_score: number | null;
  classification: Classification | null;
  risk_level: RiskLevel | null;

  indicators: string[] | null;
  explanation: string[] | null;
  model_versions: Record<string, string> | null;
  error_message: string | null;

  created_at: string;
  completed_at: string | null;
  disclaimer: string;
}

export interface FramesResponse {
  analysis_id: string;
  frames: FrameScore[];
}

export interface HealthResponse {
  status: string;
  models: Record<string, any>;
}

export const STAGE_LABELS: Record<string, string> = {
  uploading: "Uploading",
  extracting_media: "Extracting media",
  detecting_faces: "Detecting faces",
  analyzing_visual_artifacts: "Analyzing visual artifacts",
  analyzing_audio: "Analyzing audio",
  checking_synchronization: "Checking synchronization",
  generating_result: "Generating final result",
};

export const STAGE_ORDER: Record<MediaType, string[]> = {
  image: ["uploading", "extracting_media", "detecting_faces", "analyzing_visual_artifacts", "generating_result"],
  audio: ["uploading", "extracting_media", "analyzing_audio", "generating_result"],
  video: [
    "uploading",
    "extracting_media",
    "detecting_faces",
    "analyzing_visual_artifacts",
    "analyzing_audio",
    "checking_synchronization",
    "generating_result",
  ],
};
