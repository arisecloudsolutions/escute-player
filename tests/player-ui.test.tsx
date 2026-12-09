import { cleanup, fireEvent, render, screen, act } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PlayerProvider, usePlayer } from '../src/player-context';
import Player from '../src/player';
import type { MediaEngineProps } from '../src/engines/types';
import type { Track } from '../src/types';
const tracks:Track[]=[{id:'a',title:'First',durationSeconds:100,source:{kind:'file',url:'https://example.com/a.mp3'}},{id:'b',title:'Second',durationSeconds:80,source:{kind:'file',url:'https://example.com/b.mp3'}}];
function Engine(_:MediaEngineProps){return null;}
function Harness(){const p=usePlayer();return <><button onClick={()=>p.playTrack(tracks[0]!,tracks)}>Load first</button><button onClick={()=>p.playTrack(tracks[1]!,tracks)}>Load second</button><Player engine={{Component:Engine,seekable:()=>true}} actions={<button>Lyrics</button>} /></>;}
afterEach(cleanup);
describe('player reconciliation',()=>{
 it('keeps exactly one timeline and host action across progress and source changes',()=>{
  const error=vi.spyOn(console,'error');render(<PlayerProvider><Harness /></PlayerProvider>);
  fireEvent.click(screen.getByRole('button',{name:'Load first'}));
  expect(screen.getAllByRole('slider')).toHaveLength(1);expect(screen.getAllByRole('button',{name:'Lyrics'})).toHaveLength(1);
  act(()=>fireEvent.change(screen.getByRole('slider'),{target:{value:50}}));
  fireEvent.click(screen.getByRole('button',{name:'Load second'}));
  expect(screen.getAllByRole('slider')).toHaveLength(1);expect(screen.getAllByRole('button',{name:'Lyrics'})).toHaveLength(1);
  expect((screen.getByRole('slider') as HTMLInputElement).value).toBe('0');
  expect(error.mock.calls.filter(c=>String(c[0]).includes('same key'))).toHaveLength(0);error.mockRestore();
 });
});
