import { cleanup, render, fireEvent, screen } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { SeekControl } from '../src/seek-control';
describe('seek control', () => {
  afterEach(cleanup);
  it('keeps the pointer preview independent of time updates and commits the released target', () => {
    const seek=vi.fn();
    const props={position:10,duration:200,disabled:false,label:'Position',onSeek:seek};
    const view=render(<SeekControl {...props} />);const input=screen.getByRole('slider') as HTMLInputElement;
    fireEvent.pointerDown(input);fireEvent.change(input,{target:{value:'120'}});
    view.rerender(<SeekControl {...props} position={11} />);
    expect(input.value).toBe('120');expect(seek).not.toHaveBeenCalled();
    fireEvent.pointerUp(input);expect(seek).toHaveBeenLastCalledWith(120);
  });
  it('commits keyboard/accessibility changes and cancels an interrupted gesture', () => {
    const seek=vi.fn();render(<SeekControl position={20} duration={100} disabled={false} label="Position" onSeek={seek} />);
    const input=screen.getByRole('slider') as HTMLInputElement;
    fireEvent.change(input,{target:{value:'40'}});expect(seek).toHaveBeenLastCalledWith(40);
    seek.mockClear();fireEvent.pointerDown(input);fireEvent.change(input,{target:{value:'80'}});fireEvent.pointerCancel(input);
    expect(seek).not.toHaveBeenCalled();expect(input.value).toBe('20');
  });
});
