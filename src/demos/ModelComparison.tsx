import { useState } from 'react';
import type { Lang } from '../content/site.ts';
import data from '../data/models.json';
import { number, percent } from '../lib/format.ts';

type Measure = 'dnsmos' | 'squim' | 'wer' | 'size';
type Model = (typeof data.models)[number];

const INPUT = 'X_noisy', MINE = 'MelReGAN';
const measures: Measure[] = ['dnsmos', 'squim', 'wer', 'size'];
const trainedOn: Record<string, string> = {
  MelReGAN: 'EARS-WHAM!', 'SGMSE+': 'VoiceBank+DEMAND', CleanUNet: 'DNS Challenge', 'Conv-TasNet': 'Libri1Mix',
  'MetricGAN+': 'VoiceBank+DEMAND', RVAE: 'VoiceBank', CDiffuSE: 'VoiceBank+DEMAND', 'HiFi-GAN': 'LibriTTS',
};

const texts = {
  en: {
    measure: 'Measure', names: { dnsmos: 'Quality, DNSMOS', squim: 'Quality, SQUIM', wer: 'Misheard words', size: 'Size' },
    about: {
      dnsmos: 'A network trained on listeners’ ratings scores each recording from 1 to 5. Higher is better.',
      squim: 'A second, independent estimate of listeners’ ratings, from 1 to 5. Higher is better.',
      wer: `The share of words a speech recogniser gets wrong. Lower is better. It gets ${percent('en', data.cleanWer)} wrong even on the original clean recordings.`,
      size: 'Millions of parameters needed to clean a recording. Fewer is lighter.',
    },
    set: 'Recordings', test: 'Test set', blind: 'Without a clean original', gap: (ms: number) => (ms ? `Sound cut out every second: ${ms} ms` : 'Sound cut out every second: none'),
    kinds: { MelReGAN: 'my model, GAN', 'SGMSE+': 'diffusion', CleanUNet: 'U-Net with a transformer', 'Conv-TasNet': 'convolutional mask', 'MetricGAN+': 'GAN, spectral mask', RVAE: 'recurrent autoencoder', CDiffuSE: 'diffusion', 'HiFi-GAN': 'vocoder only, does not clean', X_noisy: 'before cleaning' } as Record<string, string>,
    input: 'Noisy input', best: 'best first',
    sourceTest: `Means over the EARS-WHAM! test set, ${data.files.test} files.`,
    sourceInput: (score: string) => `The noisy input without gaps was scored on ${data.files.input} of them, from two of the four speakers. On those same files MelReGAN gets ${score}.`,
    sourceWer: `Means over the ${data.files.transcripts} EARS-WHAM! test files that have a transcript.`,
    sourceBlind: `Means over ${data.files.blind} noisy recordings that have no clean original.`,
    sourceSize: 'MelReGAN counts its generator (11.3 million) and the HiFi-GAN vocoder it needs (13.9 million).',
    fair: 'The other models run with weights published by their authors and trained on other recordings, so this test favours mine.',
    table: 'All numbers in a table', columns: ['Model', 'Approach', 'Trained on', 'Parameters (millions)', 'DNSMOS', 'SQUIM', 'Misheard words', 'DNSMOS, no original', 'SQUIM, no original'],
  },
  pl: {
    measure: 'Miara', names: { dnsmos: 'Jakość, DNSMOS', squim: 'Jakość, SQUIM', wer: 'Błędne słowa', size: 'Rozmiar' },
    about: {
      dnsmos: 'Sieć nauczona na ocenach słuchaczy ocenia każde nagranie od 1 do 5. Im więcej, tym lepiej.',
      squim: 'Drugie, niezależne oszacowanie ocen słuchaczy, od 1 do 5. Im więcej, tym lepiej.',
      wer: `Jaką część słów źle rozpoznaje program do transkrypcji. Im mniej, tym lepiej. Nawet na czystych oryginałach myli ${percent('pl', data.cleanWer)}.`,
      size: 'Ile milionów parametrów potrzeba, żeby oczyścić nagranie. Im mniej, tym lżejszy model.',
    },
    set: 'Nagrania', test: 'Zbiór testowy', blind: 'Bez czystego oryginału', gap: (ms: number) => (ms ? `Co sekundę wycięte z dźwięku: ${ms} ms` : 'Co sekundę wycięte z dźwięku: nic'),
    kinds: { MelReGAN: 'mój model, GAN', 'SGMSE+': 'dyfuzja', CleanUNet: 'U-Net z transformerem', 'Conv-TasNet': 'maska splotowa', 'MetricGAN+': 'GAN, maska widmowa', RVAE: 'autoenkoder rekurencyjny', CDiffuSE: 'dyfuzja', 'HiFi-GAN': 'sam wokoder, nie oczyszcza', X_noisy: 'przed oczyszczeniem' } as Record<string, string>,
    input: 'Zaszumione nagranie', best: 'od najlepszego',
    sourceTest: `Średnie dla zbioru testowego EARS-WHAM!, ${data.files.test} plików.`,
    sourceInput: (score: string) => `Nagrania zaszumione bez przerw oceniono na ${data.files.input} z nich, od dwóch z czterech mówców. Na tych samych plikach MelReGAN ma ${score}.`,
    sourceWer: `Średnie dla ${data.files.transcripts} plików testowych EARS-WHAM!, które mają transkrypcję.`,
    sourceBlind: `Średnie dla ${data.files.blind} zaszumionych nagrań, które nie mają czystego oryginału.`,
    sourceSize: 'W MelReGAN liczę generator (11,3 mln) i wokoder HiFi-GAN, bez którego nie działa (13,9 mln).',
    fair: 'Pozostałe modele działają na wagach opublikowanych przez autorów i uczonych na innych nagraniach, więc ten test sprzyja mojemu.',
    table: 'Wszystkie liczby w tabeli', columns: ['Model', 'Podejście', 'Uczony na', 'Parametry (mln)', 'DNSMOS', 'SQUIM', 'Błędne słowa', 'DNSMOS, bez oryginału', 'SQUIM, bez oryginału'],
  },
};

export default function ModelComparison({ lang }: { lang: Lang }) {
  const t = texts[lang];
  const [measure, setMeasure] = useState<Measure>('dnsmos');
  const [gap, setGap] = useState(0);
  const [blind, setBlind] = useState(false);
  const pickMeasure = (key: Measure) => { setMeasure(key); if (key === 'wer' || key === 'size') setBlind(false); };
  const noGaps = blind || measure === 'size'; // these results exist only for whole recordings
  const shownGap = noGaps ? 0 : gap;

  const lowerWins = measure === 'wer' || measure === 'size';
  const valueOf = (model: Model) => (measure === 'size' ? model.size : measure === 'wer' ? model.wer[shownGap]! : blind ? model.blind[measure] : model[measure][shownGap]!);
  const rows = data.models.flatMap((model) => { const value = valueOf(model); return value === null ? [] : [{ model, value }]; })
    .sort((a, b) => (lowerWins ? a.value - b.value : b.value - a.value));
  const share = (value: number) => (measure === 'wer' ? value : measure === 'size' ? value / 70 : (value - 1) / 4);
  const show = (value: number) => (measure === 'wer' ? percent(lang, value) : number(lang, value, measure === 'size' ? 1 : 2));
  const nameOf = (model: Model) => (model.name === INPUT ? t.input : model.name);
  const source = measure === 'size' ? t.sourceSize : measure === 'wer' ? t.sourceWer : blind ? t.sourceBlind : gap ? t.sourceTest : `${t.sourceTest} ${t.sourceInput(number(lang, data.models.find(({ name }) => name === MINE)!.paired[measure], 2))}`;
  let place = 0;

  return (
    <div className="compare-layout">
      <div className="compare-controls">
        <fieldset className="choice-group">
          <legend>{t.measure}</legend>
          <div className="choices">{measures.map((key) => <button key={key} type="button" className="choice" aria-pressed={measure === key} onClick={() => pickMeasure(key)}>{t.names[key]}</button>)}</div>
        </fieldset>
        <fieldset className="choice-group">
          <legend>{t.set}</legend>
          <div className="choices">
            <button type="button" className="choice" aria-pressed={!blind} onClick={() => setBlind(false)}>{t.test}</button>
            <button type="button" className="choice" aria-pressed={blind} disabled={measure === 'wer' || measure === 'size'} onClick={() => setBlind(true)}>{t.blind}</button>
          </div>
        </fieldset>
        <p className="compare-about">{t.about[measure]}</p>
        <div className="slider">
          <label htmlFor="gap">{t.gap(data.gaps[shownGap]!)}</label>
          <input id="gap" type="range" min={0} max={data.gaps.length - 1} step={1} value={shownGap} disabled={noGaps} aria-valuetext={`${data.gaps[shownGap]} ms`} onChange={(event) => setGap(Number(event.target.value))} />
          <div className="slider-marks" aria-hidden="true">{data.gaps.map((ms) => <span key={ms}>{ms}</span>)}</div>
        </div>
      </div>
      <ol className="ranking" role="list" aria-label={`${t.names[measure]}, ${t.best}`}>
        {rows.map(({ model, value }) => {
          const input = model.name === INPUT, mine = model.name === MINE;
          return (
            <li key={model.name} className={`rank${mine ? ' rank-mine' : ''}`} title={`${nameOf(model)}: ${show(value)}`}>
              <span className="rank-place">{input ? '' : ++place}</span>
              <span className="rank-name">{nameOf(model)}<small>{t.kinds[model.name]}</small></span>
              <span className="bar-track"><span className={`bar-fill ${input ? 'tone-noise' : mine ? 'tone-signal' : 'tone-neutral'}`} style={{ width: `${share(value) * 100}%` }} /></span>
              <span className="rank-value">{show(value)}</span>
            </li>
          );
        })}
      </ol>
      <p className="compare-source">{source} {measure !== 'size' && !blind && t.fair}</p>
      <details className="numbers">
        <summary>{t.table}</summary>
        <div className="numbers-scroll" role="region" aria-label={t.table} tabIndex={0}>
          <table>
            <thead><tr>{t.columns.map((column, index) => <th key={column} scope="col" className={index > 2 ? 'number' : undefined}>{column}</th>)}</tr></thead>
            <tbody>
              {data.models.map((model) => (
                <tr key={model.name} className={model.name === MINE ? 'mine' : undefined}>
                  <th scope="row">{nameOf(model)}</th><td>{t.kinds[model.name]}</td><td>{trainedOn[model.name] ?? '–'}</td>
                  <td className="number">{model.size === null ? '–' : number(lang, model.size, 1)}</td>
                  <td className="number">{number(lang, model.dnsmos[0]!, 2)}</td><td className="number">{number(lang, model.squim[0]!, 2)}</td><td className="number">{percent(lang, model.wer[0]!)}</td>
                  <td className="number">{number(lang, model.blind.dnsmos, 2)}</td><td className="number">{number(lang, model.blind.squim, 2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
