import type { SVGProps } from "react";
const paths = {
  play: "m9 5 11 7-11 7V5Z", pause: "M8 5v14M16 5v14",
  previous: "M5 5v14m14-14L8 12l11 7V5Z", next: "M19 5v14M5 5l11 7-11 7V5Z",
  shuffle: "M3 7h3c4 0 8 10 12 10h3m-4-4 4 4-4 4M3 17h3c1.5 0 3-1.5 4.5-3.5M14 9.5C15.5 8 16.5 7 18 7h3m-4-4 4 4-4 4",
  repeat: "m17 2 4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4m14-1v2a3 3 0 0 1-3 3H3",
  volume: "M11 5 6 9H3v6h3l5 4V5Zm4 3a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14",
  muted: "M11 5 6 9H3v6h3l5 4V5Zm5 4 5 6m0-6-5 6",
  queue: "M4 6h16M4 11h16M4 16h10m3-1 4 3-4 3v-6Z",
  more: "M5 12h.01M12 12h.01M19 12h.01",
  close: "m6 6 12 12M6 18 18 6", pip: "M3 4h18v16H3V4Zm10 8h6v6h-6v-6Z",
  lyrics: "M5 4h14v16H5V4Zm3 5h8m-8 4h8m-8 4h5",
  captions: "M3 5h18v14H3V5Zm7 5a2 2 0 1 0 0 4m7-4a2 2 0 1 0 0 4",
} as const;
export type PlayerIconName = keyof typeof paths;
export function PlayerIcon({ name, ...props }: SVGProps<SVGSVGElement> & { name: PlayerIconName }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...props}><path d={paths[name]} /></svg>;
}
