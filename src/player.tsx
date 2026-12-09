import { useCallback, useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { providerLabel, resolveUrl } from "./types.js";
import { usePlayer } from "./player-context.js";
import { reactPlayerEngine } from "./engines/react-player.js";
import type { MediaEngine } from "./engines/types.js";
import { updateMediaSession } from "./media-session.js";
import { useKeyboardShortcuts } from "./keyboard.js";
import { PlayerIcon } from "./icons.js";
import { SeekControl } from "./seek-control.js";

export interface PlayerLabels {
  play: string;
  pause: string;
  next: string;
  previous: string;
  shuffle: string;
  repeat: string;
  mute: string;
  unmute: string;
  seek: string;
  loading: string;
  error: string;
  expand: string;
  collapse: string;
  queue: string;
  empty: string;
  notSeekable: string;
  pictureInPicture: string;
  shortcutHint: string;
  more: string;
}

/**
 * Copy is a prop: the package ships no strings, so a host can localise it and
 * the component can be reused by any product.
 */
const DEFAULT_LABELS: PlayerLabels = {
  more: "More controls",
  play: "Play",
  pause: "Pause",
  next: "Next track",
  previous: "Previous track",
  shuffle: "Shuffle",
  repeat: "Repeat",
  mute: "Mute",
  unmute: "Unmute",
  seek: "Track position",
  loading: "Loading…",
  error: "This track could not be played",
  expand: "Open queue",
  collapse: "Close queue",
  queue: "Audio player",
  empty: "Nothing to play yet",
  notSeekable: "Seeking is not available for this source",
  pictureInPicture: "Picture in picture",
  shortcutHint: "Space play · ← → seek · ↑ ↓ volume · M mute",
};

export interface PlayerTheme {
  container: CSSProperties;
  button: CSSProperties;
  buttonActive: CSSProperties;
  meta: CSSProperties;
  submeta: CSSProperties;
  slider: CSSProperties;
  error: CSSProperties;
  list: CSSProperties;
}

/**
 * Styling defaults read the host's CSS custom properties when present, so a
 * design system can restyle the player with theme tokens instead of overrides.
 */
export interface PlayerProps {
  labels?: Partial<PlayerLabels>;
  theme?: Partial<PlayerTheme>;
  /** Style overrides applied last. */
  style?: CSSProperties;
  className?: string;
  /** Swap the playback engine (default: react-player). */
  engine?: MediaEngine;
  /** Enable keyboard shortcuts. */
  shortcuts?: boolean;
  /** Rendered when nothing is loaded. */
  fallback?: ReactNode;
  /** Host controls such as lyrics, placed alongside the player actions. */
  actions?: ReactNode;
}

const SEEK_STEP_SECONDS = 5;
const VOLUME_STEP = 0.1;

export default function Player({
  labels,
  theme,
  style,
  className,
  engine = reactPlayerEngine,
  shortcuts = true,
  fallback,
  actions,
}: PlayerProps) {
  const player = usePlayer();
  const text: PlayerLabels = { ...DEFAULT_LABELS, ...labels };
  const tokens = theme ?? {};
  const [pipAvailable, setPipAvailable] = useState(false);

  const {
    current,
    isPlaying,
    isBuffering,
    error,
    positionSeconds,
    durationSeconds,
    volume,
    isMuted,
    isShuffled,
    repeat,
    expanded,
    canSeek,
  } = player;

  const shortcutHandlers = useMemo(
    () => ({
      onToggle: player.toggle,
      onNext: player.next,
      onPrevious: player.previous,
      onMute: player.toggleMute,
      onVolumeUp: () => player.nudgeVolume(VOLUME_STEP),
      onVolumeDown: () => player.nudgeVolume(-VOLUME_STEP),
      onSeekForward: () => player.seek(positionSeconds + SEEK_STEP_SECONDS),
      onSeekBackward: () => player.seek(Math.max(0, positionSeconds - SEEK_STEP_SECONDS)),
    }),
    [player, positionSeconds],
  );

  useKeyboardShortcuts(shortcutHandlers, { enabled: shortcuts });

  // OS-level controls (lock screen, headset, car).
  useEffect(() => {
    updateMediaSession(current, current?.artworkUrl ?? null, isPlaying ? "playing" : "paused", {
      play: player.resume,
      pause: player.pause,
      next: player.next,
      prev: player.previous,
      stop: player.pause,
    });
  }, [current, isPlaying, player]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    setPipAvailable("pictureInPictureEnabled" in document);
  }, []);

  const openPictureInPicture = useCallback(async () => {
    try {
      const media = document.querySelector<HTMLVideoElement>("video");
      if (media && document.pictureInPictureEnabled) {
        await media.requestPictureInPicture();
      }
    } catch {
      // Not available for this source; the button simply does nothing.
    }
  }, []);

  if (!current) return <>{fallback ?? null}</>;

  const provider = providerLabel(current.source);
  const repeatLabel = repeat === "one" ? `${text.repeat} (1)` : text.repeat;
  const Engine = engine.Component;

  const video = (current.source.kind === "file" || current.source.kind === "stream") && current.source.mimeType?.startsWith("video/");
  return (
    <div className={`ep-player ${className ?? ""}`} style={{ ...tokens.container, ...style }} role="region" aria-label={text.queue}>
      <div className="ep-meta">
        {current.artworkUrl ? <img className="ep-artwork" src={current.artworkUrl} alt="" width={40} height={40} /> : null}
        <div className="ep-track"><div className="ep-title" style={tokens.meta} title={current.title}>{current.title}</div>
          <div className="ep-artist" style={tokens.submeta}>{[current.artist, provider, current.rightsNote].filter(Boolean).join(" · ")}</div></div>
      </div>
      <div className="ep-transport">
        <button type="button" onClick={player.previous} aria-label={text.previous} title={text.previous} style={tokens.button}><PlayerIcon name="previous" /></button>
        <button type="button" className="ep-play" onClick={player.toggle} aria-label={isPlaying ? text.pause : text.play} title={isPlaying ? text.pause : text.play} style={tokens.button}><PlayerIcon name={isPlaying ? "pause" : "play"} /></button>
        <button type="button" onClick={player.next} aria-label={text.next} title={text.next} style={tokens.button}><PlayerIcon name="next" /></button>
      </div>
      <SeekControl key={`seek:${current.id}`} position={positionSeconds} duration={durationSeconds} disabled={!canSeek} label={canSeek ? text.seek : text.notSeekable} onSeek={player.seek} style={tokens.slider} />
      <div className="ep-actions">
        {actions}
        <button type="button" onClick={() => player.setExpanded(!expanded)} aria-expanded={expanded} aria-label={expanded ? text.collapse : text.expand} title={text.queue} className="ep-queue-toggle" style={tokens.button}><PlayerIcon name="queue" /></button>
        <details className="ep-more" onKeyDown={event => { if (event.key === "Escape") event.currentTarget.open = false; }}>
          <summary aria-label={text.more} title={text.more}><PlayerIcon name="more" /></summary>
          <div className="ep-menu">
            <button type="button" onClick={player.toggleShuffle} aria-pressed={isShuffled} style={{ ...tokens.button, ...(isShuffled ? tokens.buttonActive : {}) }}><PlayerIcon name="shuffle" /><span>{text.shuffle}</span></button>
            <button type="button" onClick={player.cycleRepeat} aria-pressed={repeat !== "off"} style={{ ...tokens.button, ...(repeat !== "off" ? tokens.buttonActive : {}) }}><PlayerIcon name="repeat" /><span>{repeatLabel}</span></button>
            <button type="button" onClick={player.toggleMute} aria-pressed={isMuted} style={tokens.button}><PlayerIcon name={isMuted ? "muted" : "volume"} /><span>{isMuted ? text.unmute : text.mute}</span></button>
            {pipAvailable && video ? <button type="button" onClick={openPictureInPicture} style={tokens.button}><PlayerIcon name="pip" /><span>{text.pictureInPicture}</span></button> : null}
          </div>
        </details>
      </div>
      {isBuffering || error ? <p className="ep-status" role="status" style={error ? tokens.error : tokens.submeta}>{isBuffering ? text.loading : text.error}</p> : null}
      {shortcuts ? <p className="ep-shortcut">{text.shortcutHint}</p> : null}
      {expanded ? <div className="ep-queue" style={tokens.list}>
        <div className="ep-queue-heading"><strong>{text.queue}</strong><button type="button" onClick={() => player.setExpanded(false)} aria-label={text.collapse}><PlayerIcon name="close" /></button></div>
        <ol>{player.queue.map((track, index) => <li key={track.id}><button type="button" onClick={() => player.playTrack(track, player.queue)} aria-current={index === player.queueIndex ? "true" : undefined}><span>{String(index + 1).padStart(2, "0")}</span><span>{track.title}{track.artist ? <small>{track.artist}</small> : null}</span></button></li>)}</ol>
      </div> : null}
      <Engine key={`engine:${current.id}`} source={current.source} url={resolveUrl(current.source)} playing={isPlaying} volume={isMuted ? 0 : volume} muted={isMuted} positionSeconds={positionSeconds} seekToken={player.seekToken} seekTargetSeconds={player.seekTargetSeconds}
        onReady={duration => { player.setDuration(duration); player.setBuffering(false); if (player.takeResumeIntent()) player.resume(); }}
        onPosition={player.setPosition} onDuration={player.setDuration} onEnded={player.next}
        onWaiting={() => player.setBuffering(true)} onPlaying={() => player.setBuffering(false)}
        onError={() => { player.setBuffering(false); player.reportError("playback-failed"); }} />
    </div>
  );
}
