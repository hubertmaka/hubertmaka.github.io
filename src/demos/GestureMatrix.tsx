import { useState } from 'react';
import type { Lang } from '../content/site.ts';
import thesis from '../data/gesture-networks.json';
import data from '../data/gestures.json';
import { number, percent } from '../lib/format.ts';
import { gestureNames } from '../lib/gestures.ts';

const texts = {
  en: {
    pick: 'Show the model this gesture', answers: 'What the model answered', right: 'correct', wrong: 'mistaken for another gesture',
    axis: 'Rows: the real gesture. Columns: the model’s answer. Click a row.', matrix: 'Confusion matrix of 27 gestures',
    rest: 'Other answers', hardest: 'Show the hardest gesture',
    columns: ['Network', 'Jester test set', 'My own clips', 'One clip on a laptop CPU'], details: 'Answers of the 3D network',
  },
  pl: {
    pick: 'Pokaż modelowi ten gest', answers: 'Co odpowiedział model', right: 'poprawnie', wrong: 'pomylony z innym gestem',
    axis: 'Wiersze: prawdziwy gest. Kolumny: odpowiedź modelu. Kliknij wiersz.', matrix: 'Macierz pomyłek dla 27 gestów',
    rest: 'Inne odpowiedzi', hardest: 'Pokaż najtrudniejszy gest',
    columns: ['Sieć', 'Zbiór testowy Jester', 'Moje nagrania', 'Jedno nagranie na CPU laptopa'], details: 'Odpowiedzi sieci 3D',
  },
};

const size = data.matrix.length;
const hardest = data.matrix.reduce((worst, row, index) => (row[index]! < data.matrix[worst]![worst]! ? index : worst), 0);

export default function GestureMatrix({ lang }: { lang: Lang }) {
  const t = texts[lang];
  const [row, setRow] = useState(0);
  const names = gestureNames(lang);
  const answers = data.matrix[row]!.map((share, index) => ({ share, index })).filter(({ share }) => share > 0).sort((a, b) => b.share - a.share);
  const top = answers.slice(0, 5);
  const rest = 1 - top.reduce((sum, { share }) => sum + share, 0);

  return (
    <>
    <table className="networks">
      <thead><tr>{t.columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
      <tbody>
        {thesis.networks.map(({ name, test, own, cpuSeconds }) => (
          <tr key={name}><th scope="row">{name}</th><td>{percent(lang, test, 1)}</td><td>{percent(lang, own, 1)}</td><td>{number(lang, cpuSeconds, 1)} s</td></tr>
        ))}
      </tbody>
    </table>
    <h4 className="demo-heading" style={{ margin: 0 }}>{t.details}</h4>
    <div className="matrix-layout">
      <figure>
        <svg className="matrix" viewBox={`0 0 ${size} ${size}`} role="img" aria-label={t.matrix}
          onClick={(event) => { const box = event.currentTarget.getBoundingClientRect(); setRow(Math.min(size - 1, Math.max(0, Math.floor(((event.clientY - box.top) / box.height) * size)))); }}>
          {data.matrix.flatMap((line, y) => line.map((share, x) => share > 0 && (
            <rect key={`${x}-${y}`} x={x + 0.05} y={y + 0.05} width={0.9} height={0.9} fill={x === y ? 'var(--signal)' : 'var(--noise)'} opacity={x === y ? share : Math.min(1, 0.22 + share * 4.2)}>
              <title>{`${names[y]}: ${percent(lang, share)} ${names[x]}`}</title>
            </rect>
          )))}
          <rect className="matrix-row" x={0.07} y={row + 0.0} width={size - 0.14} height={1} />
        </svg>
        <figcaption className="matrix-axis">{t.axis}</figcaption>
      </figure>
      <div style={{ display: 'grid', gap: '1.1rem' }}>
        <div className="field">
          <label htmlFor="gesture">{t.pick}</label>
          <select id="gesture" value={row} onChange={(event) => setRow(Number(event.target.value))}>{names.map((name, index) => <option key={name} value={index}>{name}</option>)}</select>
        </div>
        <button type="button" className="button" style={{ justifySelf: 'start' }} onClick={() => setRow(hardest)}>{t.hardest}</button>
        <div aria-live="polite">
          <h4 className="demo-heading" style={{ margin: '0 0 0.5rem' }}>{t.answers}</h4>
          <ul className="bars bars-narrow">
            {top.map(({ share, index }) => (
              <li key={index} className={`bar${index === row ? ' bar-strong' : ''}`}>
                <span className="bar-name">{names[index]}</span>
                <span className="bar-track"><span className={`bar-fill ${index === row ? 'tone-signal' : 'tone-noise'}`} style={{ width: `${share * 100}%` }} /></span>
                <span className="bar-value">{percent(lang, share)}</span>
              </li>
            ))}
            {rest >= 0.015 && <li className="bar"><span className="bar-name">{t.rest}</span><span className="bar-track"><span className="bar-fill tone-neutral" style={{ width: `${rest * 100}%` }} /></span><span className="bar-value">{percent(lang, rest)}</span></li>}
          </ul>
        </div>
        <ul className="legend">
          <li><span className="swatch tone-signal" />{t.right}</li>
          <li><span className="swatch tone-noise" />{t.wrong}</li>
        </ul>
      </div>
    </div>
    </>
  );
}
