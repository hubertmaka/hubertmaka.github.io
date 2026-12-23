import { useState } from 'react';
import type { Lang } from '../content/site.ts';
import data from '../data/gestures.json';
import thesis from '../data/gesture-networks.json';
import { percent } from '../lib/format.ts';
import { gestureNames } from '../lib/gestures.ts';

const texts = {
  en: {
    title: 'The app on my webcam', pick: 'Pick a frame', answer: 'The app’s answer', probability: 'Probability',
    alt: (name: string) => `Frame from my webcam. The app answers: ${name}.`,
    hint: 'A gesture is movement, so a single frame shows only a moment of it.',
  },
  pl: {
    title: 'Aplikacja na mojej kamerze', pick: 'Wybierz klatkę', answer: 'Odpowiedź aplikacji', probability: 'Prawdopodobieństwo',
    alt: (name: string) => `Klatka z mojej kamery. Odpowiedź aplikacji: ${name}.`,
    hint: 'Gest to ruch, więc pojedyncza klatka pokazuje tylko jego chwilę.',
  },
};
const size = { width: 810, height: 448 };

export default function GestureFrames({ lang }: { lang: Lang }) {
  const t = texts[lang];
  const [chosen, setChosen] = useState(0);
  const frames = thesis.frames.map((frame) => ({ ...frame, src: `/gestures/${frame.file}.webp`, name: gestureNames(lang)[data.labels.indexOf(frame.gesture)]! }));
  const { src, name, probability } = frames[chosen]!;

  return (
    <div className="frames">
      <h4 className="demo-heading">{t.title}</h4>
      <img className="frame" src={src} alt={t.alt(name)} {...size} loading="lazy" />
      <div className="frame-answer" aria-live="polite">
        <p><span className="visually-hidden">{t.answer}: </span><strong>{name}</strong></p>
        <p>{t.probability}: {percent(lang, probability, 1)}</p>
        <span className="bar-track" aria-hidden="true"><span className="bar-fill tone-neutral" style={{ width: `${probability * 100}%` }} /></span>
      </div>
      <div className="frame-choices" role="group" aria-label={t.pick}>
        {frames.map((frame, index) => (
          <button key={frame.file} type="button" className="frame-choice" aria-pressed={index === chosen} aria-label={frame.name} onClick={() => setChosen(index)}>
            <img src={frame.src} alt="" {...size} loading="lazy" />
          </button>
        ))}
      </div>
      <p className="matrix-axis">{t.hint}</p>
    </div>
  );
}
