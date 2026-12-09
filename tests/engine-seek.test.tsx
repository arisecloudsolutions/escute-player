import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import { reactPlayerEngine } from '../src/engines/react-player';
import type { MediaEngineProps } from '../src/engines/types';
const state = vi.hoisted(() => ({ media: { currentTime: 0, readyState: 1, duration: 120 }, callbacks: {} as Record<string, () => void> }));
vi.mock('react-player', async () => {
  const React = await import('react');
  return { default: React.forwardRef(function Mock(props: Record<string, () => void>, ref) {
    state.callbacks = props;
    React.useImperativeHandle(ref, () => state.media);
    return null;
  }) };
});
const props: MediaEngineProps = {
  source: { kind: 'file', url: 'https://example.com/a.mp3' }, url: 'https://example.com/a.mp3',
  playing: true, volume: 1, muted: false, positionSeconds: 0, seekToken: 0, seekTargetSeconds: 0,
  onReady: vi.fn(), onPosition: vi.fn(), onDuration: vi.fn(), onEnded: vi.fn(),
  onWaiting: vi.fn(), onPlaying: vi.fn(), onError: vi.fn(),
};
describe('engine seek', () => {
  afterEach(cleanup);
  beforeEach(() => { state.media.currentTime = 0; state.media.readyState = 1; });
  it('applies repeated requests without seeking on ordinary progress', () => {
    const Engine = reactPlayerEngine.Component;
    const view = render(<Engine {...props} />);
    view.rerender(<Engine {...props} seekToken={1} seekTargetSeconds={42} />);
    expect(state.media.currentTime).toBe(42);
    state.media.currentTime = 43;
    view.rerender(<Engine {...props} seekToken={1} seekTargetSeconds={42} positionSeconds={43} />);
    expect(state.media.currentTime).toBe(43);
    view.rerender(<Engine {...props} seekToken={2} seekTargetSeconds={42} positionSeconds={43} />);
    expect(state.media.currentTime).toBe(42);
  });
  it('keeps a seek pending while metadata is unavailable and retries when ready', () => {
    state.media.readyState = 0;
    const Engine = reactPlayerEngine.Component;
    const view = render(<Engine {...props} />);
    view.rerender(<Engine {...props} seekToken={1} seekTargetSeconds={72} playing={false} />);
    expect(state.media.currentTime).toBe(0);
    state.media.readyState = 1;
    act(() => state.callbacks.onReady?.());
    expect(state.media.currentTime).toBe(72);
  });
  it('applies an outstanding seek when the engine mounts late', () => {
    const Engine = reactPlayerEngine.Component;
    render(<Engine {...props} seekToken={3} seekTargetSeconds={55} />);
    expect(state.media.currentTime).toBe(55);
  });
});
