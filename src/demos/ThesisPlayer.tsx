import { useRef, useState } from 'react';
import type { Lang } from '../content/site.ts';
import { number } from '../lib/format.ts';
import { PauseIcon, PlayIcon } from './icons.tsx';
import { usePlayer } from './usePlayer.ts';

const clips = [
  { key: 'b', snr: -1.2 },
  { key: 'a', snr: -0.7 },
  { key: 'c', snr: 3 },
  { key: 'd', snr: 6.9 },
];
const versions = [
  { key: 'noisy', tone: 'tone-noise' },
  { key: 'enhanced', tone: 'tone-signal' },
  { key: 'clean', tone: 'tone-neutral' },
];
const models = [
  { name: 'SGMSE+', score: 3.84, size: 65.6, tone: 'tone-neutral' },
  { name: 'MelReGAN', score: 3.75, size: 25.2, tone: 'tone-signal' },
  { name: 'CleanUNet', score: 3.43, size: 46.1, tone: 'tone-neutral' },
  { name: 'Conv-TasNet', score: 3.33, size: 5.0, tone: 'tone-neutral' },
  { name: '', score: 2.65, size: 0, tone: 'tone-noise' },
];

const texts = {
  en: {
    clip: 'Voice level against noise', louder: 'noise louder', quieter: 'voice louder',
    names: ['Noisy', 'Cleaned', 'Original'], details: ['what the model gets', 'what the model returns', 'clean recording, for reference'],
    play: 'Play', pause: 'Pause', loading: 'Loading…', help: 'Pick a version while it plays. The position stays the same.',
    chart: 'Estimated speech quality of selected models (DNSMOS, scale 1 to 5)', mine: 'my model', parameters: (n: string) => `${n} million parameters`, input: 'Noisy input', untouched: 'before cleaning',
    failed: 'The recording did not load. Check your connection and press play again.',
    source: 'Mean over the EARS-WHAM! test set: 597 files for each model, 290 for the noisy input. The bars start at 1, the lowest possible score.',
  },
  pl: {
    clip: 'Poziom głosu względem szumu', louder: 'szum głośniejszy', quieter: 'głos głośniejszy',
    names: ['Zaszumione', 'Oczyszczone', 'Oryginał'], details: ['to dostaje model', 'to oddaje model', 'czyste nagranie, dla porównania'],
    play: 'Odtwórz', pause: 'Zatrzymaj', loading: 'Ładuję…', help: 'Wybierz wersję w trakcie odtwarzania. Miejsce w nagraniu się nie zmieni.',
    chart: 'Szacowana jakość mowy wybranych modeli (DNSMOS, skala od 1 do 5)', mine: 'mój model', parameters: (n: string) => `${n} mln parametrów`, input: 'Zaszumione nagranie', untouched: 'przed oczyszczeniem',
    failed: 'Nagranie się nie wczytało. Sprawdź połączenie i włącz odtwarzanie ponownie.',
    source: 'Średnia dla zbioru testowego EARS-WHAM!: 597 plików na model, 290 dla nagrania zaszumionego. Słupki zaczynają się od 1, najniższej możliwej oceny.',
  },
};

export default function ThesisPlayer({ lang }: { lang: Lang }) {
  const t = texts[lang];
  const [clip, setClip] = useState('b');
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
              {number(lang, snr, 1)} dB, {snr < 0 ? t.louder : t.quieter}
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
      <figure>
        <figcaption className="demo-heading">{t.chart}</figcaption>
        <ul className="bars" style={{ marginTop: '0.7rem' }}>
          {models.map(({ name, score, size, tone }) => (
            <li key={name || 'input'} className={`bar${name === 'MelReGAN' ? ' bar-strong' : ''}`}>
              <span className="bar-name">{name ? `${name}${name === 'MelReGAN' ? ` (${t.mine})` : ''}` : t.input}<small>{name ? t.parameters(number(lang, size, 1)) : t.untouched}</small></span>
              <span className="bar-track"><span className={`bar-fill ${tone}`} style={{ width: `${((score - 1) / 4) * 100}%` }} /></span>
              <span className="bar-value">{number(lang, score, 2)}</span>
            </li>
          ))}
        </ul>
        <p className="matrix-axis">{t.source}</p>
      </figure>
    </>
  );
}
