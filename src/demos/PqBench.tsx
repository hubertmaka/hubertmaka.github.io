import { useState } from 'react';
import type { Lang } from '../content/site.ts';
import data from '../data/pq.json';
import { hex, number } from '../lib/format.ts';

type Kind = 'kem' | 'sig';
type Measure = 'bytes' | 'time';

const texts = {
  en: {
    job: 'What to compare', kem: 'Key exchange', sig: 'Signatures', measure: 'Measure', bytes: 'Bytes sent', time: 'Time',
    bytesKem: 'Public key and ciphertext, in bytes', bytesSig: 'Public key and signature, in bytes',
    timeKem: 'New key, encryption and decryption of a shared secret, in milliseconds', timeSig: 'New key, signing 1 KB and checking it, in milliseconds',
    log: 'Logarithmic scale: each grid step is ten times more.', stacked: 'Full colour: public key. Lighter: ciphertext or signature.',
    pq: 'Post-quantum', classic: 'Classical',
    live: 'Try a post-quantum key exchange', run: 'Run ML-KEM-768 here', again: 'Run again', running: 'Running…',
    liveText: 'Your browser plays both sides: one makes a key, the other locks a secret with it, and both must end up with the same 32 bytes.',
    same: 'Both sides have the same secret', first: 'First side', second: 'Second side', took: (ms: string) => `All three steps took ${ms} ms in JavaScript.`,
    failed: 'The browser could not run it. Reload the page and try again.',
  },
  pl: {
    job: 'Co porównać', kem: 'Wymiana kluczy', sig: 'Podpisy', measure: 'Miara', bytes: 'Wysłane bajty', time: 'Czas',
    bytesKem: 'Klucz publiczny i szyfrogram, w bajtach', bytesSig: 'Klucz publiczny i podpis, w bajtach',
    timeKem: 'Nowy klucz, zaszyfrowanie i odszyfrowanie wspólnego sekretu, w milisekundach', timeSig: 'Nowy klucz, podpisanie 1 KB i sprawdzenie, w milisekundach',
    log: 'Skala logarytmiczna: każda linia siatki to dziesięć razy więcej.', stacked: 'Pełny kolor: klucz publiczny. Jaśniejszy: szyfrogram lub podpis.',
    pq: 'Postkwantowe', classic: 'Klasyczne',
    live: 'Wypróbuj postkwantową wymianę kluczy', run: 'Uruchom tu ML-KEM-768', again: 'Uruchom ponownie', running: 'Działa…',
    liveText: 'Przeglądarka gra obie strony: jedna tworzy klucz, druga zamyka nim sekret, a na końcu obie muszą mieć te same 32 bajty.',
    same: 'Obie strony mają ten sam sekret', first: 'Pierwsza strona', second: 'Druga strona', took: (ms: string) => `Wszystkie trzy kroki zajęły ${ms} ms w JavaScripcie.`,
    failed: 'Przeglądarka nie mogła tego uruchomić. Odśwież stronę i spróbuj ponownie.',
  },
};

const LOG_FROM = -2, LOG_TO = 3; // 0.01 ms to 1000 ms
const logShare = (ms: number) => Math.min(1, Math.max(0.01, (Math.log10(ms) - LOG_FROM) / (LOG_TO - LOG_FROM))) * 100;

interface Exchange { first: string; second: string; ms: number }

export default function PqBench({ lang }: { lang: Lang }) {
  const t = texts[lang];
  const [kind, setKind] = useState<Kind>('kem');
  const [measure, setMeasure] = useState<Measure>('bytes');
  const [exchange, setExchange] = useState<Exchange | 'running' | 'failed'>();

  const rows = data.results.filter((row) => row.kind === kind)
    .map((row) => ({ ...row, bytes: row.publicKey + row.payload, time: row.ms.reduce((sum, ms) => sum + ms, 0) }))
    .sort((a, b) => a[measure] - b[measure]);
  const longest = Math.max(...rows.map((row) => row.bytes));

  async function run() {
    setExchange('running');
    try {
      const { ml_kem768 } = await import('@noble/post-quantum/ml-kem.js');
      const start = performance.now();
      const { publicKey, secretKey } = ml_kem768.keygen();
      const { cipherText, sharedSecret } = ml_kem768.encapsulate(publicKey);
      const opened = ml_kem768.decapsulate(cipherText, secretKey);
      const ms = performance.now() - start;
      const result = { first: hex(opened), second: hex(sharedSecret), ms };
      setExchange(result.first === result.second ? result : 'failed');
    } catch { setExchange('failed'); }
  }

  return (
    <>
      <div className="two-columns">
        <fieldset className="choice-group">
          <legend>{t.job}</legend>
          <div className="choices">{(['kem', 'sig'] as const).map((key) => <button key={key} type="button" className="choice" aria-pressed={kind === key} onClick={() => setKind(key)}>{t[key]}</button>)}</div>
        </fieldset>
        <fieldset className="choice-group">
          <legend>{t.measure}</legend>
          <div className="choices">{(['bytes', 'time'] as const).map((key) => <button key={key} type="button" className="choice" aria-pressed={measure === key} onClick={() => setMeasure(key)}>{t[key]}</button>)}</div>
        </fieldset>
      </div>
      <figure>
        <figcaption className="demo-heading">{measure === 'bytes' ? (kind === 'kem' ? t.bytesKem : t.bytesSig) : kind === 'kem' ? t.timeKem : t.timeSig}</figcaption>
        <ul className="legend" style={{ margin: '0.4rem 0 0.8rem' }}>
          <li><span className="swatch tone-signal" />{t.pq}</li>
          <li><span className="swatch tone-neutral" />{t.classic}</li>
        </ul>
        <ul className="bars">
          {rows.map((row) => {
            const tone = row.pq ? 'tone-signal' : 'tone-neutral';
            return (
              <li key={row.name} className="bar">
                <span className="bar-name">{row.name}</span>
                {measure === 'bytes' ? (
                  <span className="bar-track">
                    <span className={`bar-fill ${tone}`} style={{ width: `${(row.publicKey / longest) * 100}%` }} />
                    <span className={`bar-fill ${tone}`} style={{ width: `${(row.payload / longest) * 100}%` }} />
                  </span>
                ) : (
                  <span className="bar-track bar-log"><span className={`bar-fill ${tone}`} style={{ width: `${logShare(row.time)}%` }} /></span>
                )}
                <span className="bar-value">{measure === 'bytes' ? number(lang, row.bytes) : number(lang, row.time, row.time < 1 ? 2 : row.time < 10 ? 1 : 0)}</span>
              </li>
            );
          })}
        </ul>
        <p className="matrix-axis">{measure === 'bytes' ? t.stacked : t.log}</p>
      </figure>
      <div style={{ display: 'grid', gap: '0.8rem' }}>
        <h4 className="demo-heading" style={{ margin: 0 }}>{t.live}</h4>
        <p className="demo-text">{t.liveText}</p>
        <div className="button-row"><button type="button" className="button button-main" disabled={exchange === 'running'} onClick={run}>{exchange === 'running' ? t.running : typeof exchange === 'object' ? t.again : t.run}</button></div>
        <div role="status">
          {exchange === 'failed' && <p className="demo-text">{t.failed}</p>}
          {typeof exchange === 'object' && (
            <div className="status tone-signal">
              <strong>{t.same}</strong>
              <p>{t.first}: <code>{exchange.first.slice(0, 24)}…</code><br />{t.second}: <code>{exchange.second.slice(0, 24)}…</code></p>
              <p>{t.took(number(lang, exchange.ms, 1))}</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
