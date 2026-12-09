import { useEffect, useRef } from "react";
import ReactPlayer from "react-player";
import type { MediaEngine, MediaEngineProps } from "./types.js";
import { trackCapabilities } from "../types.js";

/**
 * Default engine, backed by `react-player` v3 (MIT).
 *
 * Handles progressive files, HLS and the common embeds (YouTube, SoundCloud,
 * Vimeo, Spotify). Consumers needing something else supply their own engine.
 */
export const reactPlayerEngine: MediaEngine = {
  seekable: (track) => trackCapabilities(track).seekable,

  Component: function ReactPlayerEngine({
    url,
    seekToken = 0,
    seekTargetSeconds = 0,
    playing,
    volume,
    muted,
    onReady,
    onPosition,
    onDuration,
    onEnded,
    onWaiting,
    onPlaying,
    onError,
  }: MediaEngineProps) {
    const mediaRef = useRef<HTMLVideoElement>(null);
    const applied = useRef(0);
    const applySeek = () => {
      if (!mediaRef.current || applied.current === seekToken) return;
      // ReactPlayer v3 exposes an HTMLMediaElement-compatible ref (no seekTo).
      if (mediaRef.current.readyState === 0) return;
      try {
        mediaRef.current.currentTime = seekTargetSeconds;
        applied.current = seekToken;
      } catch {
        // A request made during source loading must remain pending for ready/metadata.
      }
    };
    useEffect(applySeek, [seekToken, seekTargetSeconds]);
    if (!url) return null;

    return (
      <ReactPlayer
        ref={mediaRef}
        src={url}
        playing={playing}
        volume={volume}
        muted={muted}
        onLoadedMetadata={applySeek}
        onReady={() => {
          applySeek();
          const media = mediaRef.current;
          onReady(media && Number.isFinite(media.duration) ? media.duration : null);
        }}
        onTimeUpdate={(event) => onPosition(event.currentTarget.currentTime)}
        onDurationChange={(event) => {
          const duration = event.currentTarget.duration;
          onDuration(Number.isFinite(duration) ? duration : null);
        }}
        onEnded={onEnded}
        onWaiting={onWaiting}
        onPlaying={onPlaying}
        onError={onError}
        style={{ display: "none" }}
      />
    );
  },
};
