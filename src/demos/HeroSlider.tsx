import { useEffect, useRef, useState } from 'react';
import type { Lang } from '../content/site.ts';
import { PauseIcon, PlayIcon } from './icons.tsx';
import { usePlayer } from './usePlayer.ts';

const texts = {
  en: {
    line: 'Line between the noisy and the cleaned recording',
    play: 'Play recording', pause: 'Pause', loading: 'Loading…',
    help: 'Drag the line, then press play. Left of it you hear the raw recording, right of it the same voice cleaned by the model from my master’s thesis.',
    noisy: 'Noisy recording', clean: 'Cleaned by the model',
    value: (share: number) => `${share}% noisy`,
    failed: 'The recording did not load. Check your connection and press play again.',
  },
  pl: {
    line: 'Granica między zaszumionym a oczyszczonym nagraniem',
    play: 'Odtwórz nagranie', pause: 'Zatrzymaj', loading: 'Ładuję…',
    help: 'Przesuń linię i włącz odtwarzanie. Po lewej słychać surowe nagranie, po prawej ten sam głos oczyszczony przez model z mojej pracy magisterskiej.',
    noisy: 'Zaszumione nagranie', clean: 'Oczyszczone przez model',
    value: (share: number) => `${share}% zaszumione`,
    failed: 'Nagranie się nie wczytało. Sprawdź połączenie i włącz odtwarzanie ponownie.',
  },
};

const REST = 46;

export default function HeroSlider({ lang }: { lang: Lang }) {
  const t = texts[lang];
  const [split, setSplit] = useState(REST);
  const splitNow = useRef(REST);
  const touched = useRef(false);
  const playhead = useRef<HTMLDivElement>(null);
  const move = (value: number) => { splitNow.current = value; setSplit(value); };

  const { playing, loading, failed, play, pause, choose } = usePlayer(['/audio/a-noisy.mp3', '/audio/a-enhanced.mp3'], (share) => {
    playhead.current!.style.left = `${share * 100}%`;
    choose(share * 100 < splitNow.current ? 0 : 1);
  });

  // The only automatic motion on the page: the line sweeps once and uncovers the clean half.
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const start = performance.now() + 350;
    let id = requestAnimationFrame(function sweep(now) {
      if (touched.current) return;
      const progress = Math.min(1, Math.max(0, (now - start) / 1500));
      move(100 - (100 - REST) * (1 - (1 - progress) ** 4));
      if (progress < 1) id = requestAnimationFrame(sweep);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <div>
      <div className="split">
        <div className="spectrogram tone-noise" style={{ '--mask': 'url(/spectrograms/a-noisy.webp)', clipPath: `inset(0 ${100 - split}% 0 0)` } as React.CSSProperties} />
        <div className="spectrogram tone-signal" style={{ '--mask': 'url(/spectrograms/a-enhanced.webp)', clipPath: `inset(0 0 0 ${split}%)` } as React.CSSProperties} />
        <div className="playhead" ref={playhead} hidden={!playing} />
        <input
          className="split-range" type="range" min={0} max={100} step={1} value={Math.round(split)}
          aria-label={t.line} aria-valuetext={t.value(Math.round(split))}
          onPointerDown={() => { touched.current = true; }}
          onChange={(event) => { touched.current = true; move(Number(event.target.value)); }}
        />
        <div className="split-line" style={{ left: `${split}%` }}>
          <span className="split-grip">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8.5 7 4 12l4.5 5M15.5 7 20 12l-4.5 5" /></svg>
          </span>
        </div>
      </div>
      <div className="split-controls">
        <button className="button button-main" type="button" aria-busy={loading} onClick={playing || loading ? pause : () => void play()}>
          {playing || loading ? <PauseIcon /> : <PlayIcon />}{loading ? t.loading : playing ? t.pause : t.play}
        </button>
        <ul className="legend">
          <li><span className="swatch tone-noise" />{t.noisy}</li>
          <li><span className="swatch tone-signal" />{t.clean}</li>
        </ul>
        <p role={failed ? 'alert' : undefined}>{failed ? t.failed : t.help}</p>
      </div>
    </div>
  );
}
