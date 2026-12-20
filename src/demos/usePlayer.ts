import { useCallback, useEffect, useRef, useState } from 'react';
import { SyncPlayer } from '../lib/player.ts';

/** Connects SyncPlayer to React. `onFrame` gets the position as a share of the length, 0 to 1. */
export function usePlayer(urls: string[], onFrame: (share: number, player: SyncPlayer) => void) {
  const key = urls.join('|');
  const player = useRef<SyncPlayer>(undefined);
  const frame = useRef(onFrame);
  frame.current = onFrame;
  const [status, setStatus] = useState<'idle' | 'loading' | 'playing'>('idle');
  const playing = status === 'playing';
  const [failed, setFailed] = useState(false);

  // Made on first use, so a click that comes right after the page wakes up is not lost.
  const open = useCallback(() => {
    if (player.current) return player.current;
    const current = new SyncPlayer(key.split('|'));
    current.onEnd = () => { setStatus('idle'); frame.current(0, current); };
    current.onInterrupt = () => setStatus('idle');
    return (player.current = current);
  }, [key]);

  useEffect(() => () => {
    player.current?.close();
    player.current = undefined;
    setStatus('idle');
    setFailed(false);
  }, [key]);

  useEffect(() => {
    if (!playing) return;
    let id = requestAnimationFrame(function tick() {
      const current = player.current;
      if (current?.playing && current.duration) frame.current(current.position / current.duration, current);
      id = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
  }, [playing]);

  const play = useCallback(async () => {
    const current = open();
    try {
      setFailed(false);
      setStatus('loading');
      await current.play();
      if (player.current === current) setStatus(current.playing ? 'playing' : 'idle');
    } catch {
      // A closed player also ends up here: the visitor picked another recording while this one was loading.
      if (player.current === current) { setStatus('idle'); setFailed(true); }
    }
  }, [open]);
  const pause = useCallback(() => { player.current?.pause(); setStatus('idle'); }, []);
  const choose = useCallback((index: number) => open().choose(index), [open]);
  return { playing, loading: status === 'loading', failed, play, pause, choose };
}
