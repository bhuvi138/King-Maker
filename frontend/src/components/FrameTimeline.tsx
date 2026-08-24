import { useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { FrameScore } from "../types";

interface Props {
  frames: FrameScore[];
}

export default function FrameTimeline({ frames }: Props) {
  const [selected, setSelected] = useState<FrameScore | null>(null);

  const data = frames.map((f) => ({
    ...f,
    pct: Math.round(f.fake_probability * 1000) / 10,
  }));

  return (
    <div>
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={data} onClick={(e: any) => e?.activePayload && setSelected(e.activePayload[0].payload)}>
          <defs>
            <linearGradient id="frameFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4dd8e6" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#4dd8e6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#232b35" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="timestamp_seconds"
            stroke="#6b7885"
            tick={{ fontSize: 11, fontFamily: "IBM Plex Mono" }}
            tickFormatter={(v) => `${v}s`}
          />
          <YAxis
            domain={[0, 100]}
            stroke="#6b7885"
            tick={{ fontSize: 11, fontFamily: "IBM Plex Mono" }}
            tickFormatter={(v) => `${v}%`}
            width={40}
          />
          <Tooltip
            contentStyle={{ background: "#161c24", border: "1px solid #232b35", borderRadius: 6, fontSize: 12 }}
            labelFormatter={(v) => `t = ${v}s`}
            formatter={(value: any) => [`${value}%`, "Fake probability"]}
          />
          <Area type="monotone" dataKey="pct" stroke="#4dd8e6" strokeWidth={2} fill="url(#frameFill)" />
        </AreaChart>
      </ResponsiveContainer>

      <div className="flex flex-wrap gap-2 mt-4">
        {frames.map((f) => (
          <button
            key={f.frame_number}
            onClick={() => setSelected(f)}
            className={`mono-tag px-2.5 py-1.5 rounded border transition-colors ${
              selected?.frame_number === f.frame_number
                ? "border-signal-cyan text-signal-cyan bg-signal-cyan/10"
                : "border-console-border text-console-muted hover:border-slate-500"
            }`}
          >
            F{f.frame_number.toString().padStart(2, "0")}
          </button>
        ))}
      </div>

      {selected && (
        <div className="panel p-4 mt-4">
          <p className="mono-tag text-console-muted mb-1">
            Frame {selected.frame_number} · t={selected.timestamp_seconds}s
          </p>
          <p className="text-slate-200">
            Fake probability:{" "}
            <span
              className={
                selected.fake_probability >= 0.7
                  ? "text-signal-red"
                  : selected.fake_probability >= 0.3
                  ? "text-signal-amber"
                  : "text-signal-green"
              }
            >
              {(selected.fake_probability * 100).toFixed(1)}%
            </span>
          </p>
        </div>
      )}
    </div>
  );
}
