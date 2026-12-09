import { useRef, useState, type CSSProperties } from "react";
import { formatDuration } from "./types.js";
export function SeekControl({ position, duration, disabled, label, onSeek, style }: {
  position: number; duration: number | null; disabled: boolean; label: string;
  onSeek: (seconds: number) => void; style?: CSSProperties;
}) {
  const pointer = useRef(false);
  const [draft, setDraft] = useState<number | null>(null);
  const max = Math.max(0, duration ?? 0);
  const value = Math.max(0, Math.min(draft ?? position, max));
  const commit = (seconds: number) => { pointer.current = false; setDraft(null); onSeek(seconds); };
  return <div className="ep-timeline">
    <span className="ep-time">{formatDuration(value)}</span>
    <input type="range" min={0} max={max || 1} step={1} value={value}
      disabled={disabled || !max} aria-label={label} title={label}
      aria-valuetext={`${formatDuration(value)} / ${formatDuration(duration)}`}
      style={{ ...style, "--ep-progress": `${max ? value / max * 100 : 0}%` } as CSSProperties}
      onPointerDown={() => { pointer.current = true; setDraft(value); }}
      onChange={event => { const next = Number(event.target.value); if (pointer.current) setDraft(next); else onSeek(next); }}
      onPointerUp={event => { if (pointer.current) commit(Number(event.currentTarget.value)); }}
      onPointerCancel={() => { pointer.current = false; setDraft(null); }}
      onBlur={event => { if (pointer.current) commit(Number(event.currentTarget.value)); }} />
    <span className="ep-time">{formatDuration(duration)}</span>
  </div>;
}
