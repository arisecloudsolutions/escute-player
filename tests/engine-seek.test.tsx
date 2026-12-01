import { describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { reactPlayerEngine } from '../src/engines/react-player';
import type { MediaEngineProps } from '../src/engines/types';
const media = vi.hoisted(() => ({ currentTime: 0 }));
vi.mock('react-player', async () => {
  const React = await import('react');
  return { default: React.forwardRef(function Mock(_, ref) {
    React.useImperativeHandle(ref, () => media);
    return null;
  }) };
});
describe('engine seek', () => {
  it('applies explicit requests, including repeated targets, without seeking on progress', () => {
    const props: MediaEngineProps = {
      source: { kind: 'file', url: 'https://example.com/a.mp3' }, url: 'https://example.com/a.mp3',
      playing: true, volume: 1, muted: false, positionSeconds: 0, seekToken: 0, seekTargetSeconds: 0,
      onReady: vi.fn(), onPosition: vi.fn(), onDuration: vi.fn(), onEnded: vi.fn(),
      onWaiting: vi.fn(), onPlaying: vi.fn(), onError: vi.fn(),
    };
    const Engine = reactPlayerEngine.Component;
    const view = render(<Engine {...props} />);
    view.rerender(<Engine {...props} seekToken={1} seekTargetSeconds={42} />);
    expect(media.currentTime).toBe(42);
    media.currentTime = 43;
    view.rerender(<Engine {...props} seekToken={1} seekTargetSeconds={42} positionSeconds={43} />);
    expect(media.currentTime).toBe(43);
    view.rerender(<Engine {...props} seekToken={2} seekTargetSeconds={42} positionSeconds={43} />);
    expect(media.currentTime).toBe(42);
    view.unmount();
  });
});
