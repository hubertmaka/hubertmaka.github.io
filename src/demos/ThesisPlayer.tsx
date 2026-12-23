import { useRef, useState } from 'react';
import type { Lang } from '../content/site.ts';
import { number } from '../lib/format.ts';
import { PauseIcon, PlayIcon } from './icons.tsx';
import { usePlayer } from './usePlayer.ts';

const clips = [
  { key: 'g', snr: -0.2 },
  { key: 'f', snr: 3 },
  { key: 'e', snr: 6 },
  { key: 'd', snr: 8.1 },
  { key: 'c', snr: 14.3 },
  { key: 'b', snr: 14.4 },
];
const versions = [
  { key: 'noisy', tone: 'tone-noise' },
  { key: 'enhanced', tone: 'tone-signal' },
  { key: 'clean', tone: 'tone-neutral' },
];
const texts = {
  en: {
    clip: 'How much louder the voice is than the noise (0 dB: equally loud)',
    names: ['Noisy', 'Cleaned', 'Original'], details: ['what the model gets', 'what the model returns', 'clean recording, for reference'],
    play: 'Play', pause: 'Pause', loading: 'Loading…', help: 'Pick a version while it plays. The position stays the same.',
    failed: 'The recording did not load. Check your connection and press play again.',
  },
  pl: {
    clip: 'O ile głos jest głośniejszy od szumu (0 dB: tak samo głośny)',
    names: ['Zaszumione', 'Oczyszczone', 'Oryginał'], details: ['to dostaje model', 'to oddaje model', 'czyste nagranie, dla porównania'],
    play: 'Odtwórz', pause: 'Zatrzymaj', loading: 'Ładuję…', help: 'Wybierz wersję w trakcie odtwarzania. Miejsce w nagraniu się nie zmieni.',
    failed: 'Nagranie się nie wczytało. Sprawdź połączenie i włącz odtwarzanie ponownie.',
  },
};

export default function ThesisPlayer({ lang }: { lang: Lang }) {
  const t = texts[lang];
  const [clip, setClip] = useState('e');
  const [version, setVersion] = useState(0);
  const tracks = useRef<HTMLDivElement>(null);
  const { playing, loading, failed, play, pause, choose } = usePlayer(
    versions.map(({ key }) => `/audio/${clip}-${key}.mp3`),
    (share) => tracks.current!.style.setProperty('--position', `${share * 100}%`),
  );
  const pickClip = (key: string) => { if (key !== clip) { pause(); setVersion(0); tracks.current!.style.setProperty('--position', '0%'); setClip(key); } };
  const pickVersion = (index: number) => { setVersion(index); choose(index); if (!playing) void play(); };

  return (
    <>
      <fieldset className="choice-group">
        <legend>{t.clip}</legend>
        <div className="choices">
          {clips.map(({ key, snr }) => (
            <button key={key} type="button" className="choice" aria-pressed={clip === key} onClick={() => pickClip(key)}>
              {number(lang, snr, 1)} dB
            </button>
          ))}
        </div>
      </fieldset>
      <div className="tracks" ref={tracks}>
        {versions.map(({ key, tone }, index) => (
          <button key={key} type="button" className="track" aria-pressed={version === index} onClick={() => pickVersion(index)}>
            <span className="track-name">
              <strong><span className={`swatch ${tone}`} />{t.names[index]}</strong>
              <small>{t.details[index]}</small>
            </span>
            <span className="track-image">
              <span className={`spectrogram ${tone}`} style={{ '--mask': `url(/spectrograms/${clip}-${key}.webp)` } as React.CSSProperties} />
              {version === index && <span className="playhead" style={{ left: 'var(--position, 0%)' }} />}
            </span>
          </button>
        ))}
      </div>
      <div className="button-row">
        <button type="button" className="button button-main" aria-busy={loading} onClick={playing || loading ? pause : () => void play()}>
          {playing || loading ? <PauseIcon /> : <PlayIcon />}{loading ? t.loading : playing ? t.pause : t.play}
        </button>
        <p className="demo-text" role={failed ? 'alert' : undefined}>{failed ? t.failed : t.help}</p>
      </div>
    </>
  );
}
