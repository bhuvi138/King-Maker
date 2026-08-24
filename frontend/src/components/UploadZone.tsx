import { useCallback, useRef, useState } from "react";
import { detectMediaType } from "../services/api";

interface Props {
  onFileSelected: (file: File) => void;
  error?: string | null;
}

const ACCEPT = ".jpg,.jpeg,.png,.webp,.mp4,.mov,.avi,.mkv,.wav,.mp3,.m4a";

export default function UploadZone({ onFileSelected, error }: Props) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (!files || files.length === 0) return;
      const file = files[0];
      if (!detectMediaType(file)) {
        onFileSelected(file); // let parent surface the "unsupported format" error
        return;
      }
      onFileSelected(file);
    },
    [onFileSelected]
  );

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={`reticle panel cursor-pointer transition-all duration-200 px-8 py-16 flex flex-col items-center justify-center text-center ${
          dragging ? "border-signal-cyan/70 bg-console-panel2 shadow-glow" : "hover:border-signal-cyan/30"
        }`}
      >
        <div className="rt-tl" />
        <div className="rt-br" />
        <svg
          width="40"
          height="40"
          viewBox="0 0 24 24"
          fill="none"
          className="mb-4 text-signal-cyan"
        >
          <path
            d="M12 16V4M12 4L7 9M12 4l5 5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
        <p className="font-display text-slate-200 text-base mb-1">
          Drag &amp; drop media, or <span className="text-signal-cyan">browse files</span>
        </p>
        <p className="mono-tag text-console-muted">JPG · PNG · WEBP · MP4 · MOV · AVI · MKV · WAV · MP3 · M4A</p>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>
      {error && <p className="mt-3 text-sm text-signal-red">{error}</p>}
    </div>
  );
}
