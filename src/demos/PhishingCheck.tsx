import { useEffect, useMemo, useRef, useState } from 'react';
import type { Lang } from '../content/site.ts';
import featureNames from '../data/forest-features.json';
import { judge, loadForest, type Forest } from '../lib/forest.ts';
import { number, percent } from '../lib/format.ts';
import { linkFeatures } from '../lib/links.ts';

const examples = [
  { key: 'shop', link: 'https://allegro.pl/oferta/rower-gorski-29-cali' },
  { key: 'fake', link: 'http://secure-login.account-verify.com/session?id=83726' },
  { key: 'number', link: 'http://185.22.10.4/bank/login.html' },
  { key: 'mistake', link: 'https://www.agh.edu.pl' },
] as const;

const named = {
  en: { URL_LENGTH: 'Link length', HAVE_IP: 'IP address as host', LONGER_THAN_MEAN: 'Longer than average', HAVE_HTTPS: 'HTTPS', ABNORMAL_URL: 'Incomplete address', DIGITS_AMOUNT: 'Digits', LETTERS_AMOUNT: 'Letters', PATH_DEPTH: 'Path depth', DOTS_IN_NETLOC: 'Dots in the domain', NETLOC_LEN: 'Domain length', HAVE_SHORTENING_PATTERNS: 'Link shortener', HAVE_WWW_PREFIX: 'Starts with www', NUMBER_OF_WORDS_IN_NETLOC: 'Parts of the domain' },
  pl: { URL_LENGTH: 'Długość linku', HAVE_IP: 'Adres IP zamiast domeny', LONGER_THAN_MEAN: 'Dłuższy niż średnia', HAVE_HTTPS: 'HTTPS', ABNORMAL_URL: 'Niepełny adres', DIGITS_AMOUNT: 'Cyfry', LETTERS_AMOUNT: 'Litery', PATH_DEPTH: 'Głębokość ścieżki', DOTS_IN_NETLOC: 'Kropki w domenie', NETLOC_LEN: 'Długość domeny', HAVE_SHORTENING_PATTERNS: 'Skracacz linków', HAVE_WWW_PREFIX: 'Zaczyna się od www', NUMBER_OF_WORDS_IN_NETLOC: 'Części domeny' },
} satisfies Record<Lang, Record<string, string>>;
const yesNo = new Set(['HAVE_IP', 'LONGER_THAN_MEAN', 'HAVE_HTTPS', 'ABNORMAL_URL', 'HAVE_SHORTENING_PATTERNS', 'HAVE_WWW_PREFIX']);

const texts = {
  en: {
    link: 'Link to check', tryOne: 'Or try one of these', shop: 'Shop offer', fake: 'Fake login', number: 'Number instead of a name', mistake: 'One it gets wrong',
    phishing: 'Looks like phishing', fine: 'Looks fine', sure: (p: string) => `${p} chance of phishing`,
    votes: (n: number) => `${n} of 21 trees say phishing`, why: 'What moved the answer, in percentage points', up: 'towards phishing', down: 'towards fine',
    yes: 'yes', no: 'no', loading: 'Loading the model (238 KB)…', empty: 'Type a link to see what the model thinks.',
    wrong: 'This is the real address of my university, so the model is wrong here. The chart below shows which features misled it.',
    failed: 'The model did not load. Reload the page to try again.',
  },
  pl: {
    link: 'Link do sprawdzenia', tryOne: 'Albo wypróbuj jeden z tych', shop: 'Oferta w sklepie', fake: 'Fałszywe logowanie', number: 'Liczby zamiast nazwy', mistake: 'Taki, na którym się myli',
    phishing: 'Wygląda na phishing', fine: 'Wygląda w porządku', sure: (p: string) => `${p} szans na phishing`,
    votes: (n: number) => `${n} z 21 drzew wskazuje phishing`, why: 'Co przesunęło wynik, w punktach procentowych', up: 'w stronę phishingu', down: 'w stronę bezpiecznego',
    yes: 'tak', no: 'nie', loading: 'Wczytuję model (238 KB)…', empty: 'Wpisz link, żeby zobaczyć ocenę modelu.',
    wrong: 'To prawdziwy adres mojej uczelni, więc model się tu myli. Wykres poniżej pokazuje, które cechy go zmyliły.',
    failed: 'Model się nie wczytał. Odśwież stronę, żeby spróbować ponownie.',
  },
};

export default function PhishingCheck({ lang }: { lang: Lang }) {
  const t = texts[lang];
  const [link, setLink] = useState<string>(examples[1].link);
  const [forest, setForest] = useState<Forest>();
  const [failed, setFailed] = useState(false);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    loadForest('/models/forest.dat').then((loaded) => alive.current && setForest(loaded), () => alive.current && setFailed(true));
    return () => { alive.current = false; };
  }, []);

  const result = useMemo(() => {
    if (!forest || !link.trim()) return undefined;
    const features = linkFeatures(link);
    const values = featureNames.map((name) => features[name]!);
    const verdict = judge(forest, values);
    const reasons = verdict.pushes
      .map((push, index) => ({ name: featureNames[index]!, push, value: values[index]! }))
      .sort((a, b) => Math.abs(b.push) - Math.abs(a.push)).slice(0, 5);
    return { ...verdict, reasons, votes: verdict.trees.filter((tree) => tree >= 0.5).length };
  }, [forest, link]);

  const featureName = (name: string) => (named[lang] as Record<string, string>)[name] ?? (lang === 'pl' ? `Liczba znaków „${name}”` : `Count of “${name}”`);
  const widest = Math.max(0.05, ...(result?.reasons.map(({ push }) => Math.abs(push)) ?? []));
  const isPhishing = (result?.probability ?? 0) >= 0.5;

  return (
    <>
      <div className="field">
        <label htmlFor="phishing-link">{t.link}</label>
        <input id="phishing-link" type="text" inputMode="url" autoComplete="off" autoCapitalize="none" spellCheck={false} value={link} maxLength={2000} onChange={(event) => setLink(event.target.value)} />
      </div>
      <fieldset className="choice-group">
        <legend>{t.tryOne}</legend>
        <div className="choices">
          {examples.map((example) => <button key={example.key} type="button" className="choice" aria-pressed={link === example.link} onClick={() => setLink(example.link)}>{t[example.key]}</button>)}
        </div>
      </fieldset>
      {!result && <p className={forest || failed ? 'demo-text' : 'demo-text verdict-space'} role="status">{failed ? t.failed : forest ? t.empty : t.loading}</p>}
      {result && (
        <>
          <div className="verdict" role="status">
            <strong><span className={`swatch ${isPhishing ? 'tone-noise' : 'tone-signal'}`} />{isPhishing ? t.phishing : t.fine}</strong>
            <span>{t.sure(percent(lang, result.probability, 1))}</span>
          </div>
          {link === examples[3].link && <p className="demo-text">{t.wrong}</p>}
          <figure>
            <div className="votes" aria-hidden="true">
              {[...result.trees].sort((a, b) => b - a).map((tree, index) => <span key={index} className={`vote ${tree >= 0.5 ? 'tone-noise' : 'tone-signal'}`} title={percent(lang, tree)} />)}
            </div>
            <figcaption className="matrix-axis">{t.votes(result.votes)}</figcaption>
          </figure>
          <figure>
            <figcaption className="demo-heading">{t.why}</figcaption>
            <ul className="legend" style={{ margin: '0.3rem 0 0.7rem' }}>
              <li><span className="swatch tone-signal" />{t.down}</li>
              <li><span className="swatch tone-noise" />{t.up}</li>
            </ul>
            <ul className="bars">
              {result.reasons.map(({ name, push, value }) => (
                <li key={name} className="push">
                  <span>{featureName(name)}: {yesNo.has(name) ? (value ? t.yes : t.no) : number(lang, value)}</span>
                  <span className="push-track"><span className={`push-fill ${push >= 0 ? 'push-up tone-noise' : 'push-down tone-signal'}`} style={{ width: `${(Math.abs(push) / widest) * 50}%` }} /></span>
                  <span className="push-value">{push >= 0 ? '+' : '−'}{number(lang, Math.abs(push) * 100, 1)}</span>
                </li>
              ))}
            </ul>
          </figure>
        </>
      )}
    </>
  );
}
