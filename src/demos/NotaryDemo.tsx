import { useEffect, useState } from 'react';
import type { Lang } from '../content/site.ts';
import { hex, time } from '../lib/format.ts';

interface Entry { hash: string; registry: string; at: Date; revoked: boolean }

const texts = {
  en: {
    document: 'Document', registry: 'Land registry number', hash: 'SHA-256 fingerprint of this document',
    sample: 'Deed of sale\nFlat no. 14, 8 Lipowa Street, Kraków\nArea: 54.20 m²\nPrice: PLN 780,000',
    register: 'Register document', revoke: 'Revoke it', file: 'Use a file instead', text: 'Back to text', reset: 'Start again',
    none: 'Not registered yet', noneText: 'Register the document, then change one character in it.',
    valid: 'Original', validText: (registry: string, at: string) => `The fingerprint matches the entry for ${registry}, registered at ${at}.`,
    changed: 'Altered', changedText: 'No entry has this fingerprint. Marked characters differ from the registered one.',
    failed: 'This browser cannot compute the fingerprint. Open the page over HTTPS in a current browser.',
    revoked: 'Revoked', revokedText: 'The document is unchanged, but the notary has withdrawn it.',
    fileName: (name: string) => `File: ${name}. It stays on your device.`,
  },
  pl: {
    document: 'Dokument', registry: 'Numer księgi wieczystej', hash: 'Odcisk SHA-256 tego dokumentu',
    sample: 'Umowa sprzedaży\nMieszkanie nr 14, ul. Lipowa 8, Kraków\nPowierzchnia: 54,20 m²\nCena: 780 000 zł',
    register: 'Zarejestruj dokument', revoke: 'Unieważnij', file: 'Użyj pliku', text: 'Wróć do tekstu', reset: 'Zacznij od nowa',
    none: 'Jeszcze niezarejestrowany', noneText: 'Zarejestruj dokument, a potem zmień w nim jeden znak.',
    valid: 'Oryginał', validText: (registry: string, at: string) => `Odcisk zgadza się z wpisem dla ${registry} z godziny ${at}.`,
    changed: 'Zmieniony', changedText: 'Żaden wpis nie ma takiego odcisku. Zaznaczone znaki różnią się od zarejestrowanych.',
    failed: 'Ta przeglądarka nie może policzyć skrótu. Otwórz stronę przez HTTPS w aktualnej przeglądarce.',
    revoked: 'Unieważniony', revokedText: 'Dokument się nie zmienił, ale notariusz go wycofał.',
    fileName: (name: string) => `Plik: ${name}. Zostaje na Twoim urządzeniu.`,
  },
};

export default function NotaryDemo({ lang }: { lang: Lang }) {
  const t = texts[lang];
  const [text, setText] = useState(t.sample);
  const [registry, setRegistry] = useState('KR1P/00012345/6');
  const [file, setFile] = useState<{ name: string; bytes: ArrayBuffer }>();
  const [hash, setHash] = useState('');
  const [entry, setEntry] = useState<Entry>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    (async () => {
      const digest = await crypto.subtle.digest('SHA-256', file ? file.bytes : new TextEncoder().encode(text));
      if (current) { setHash(hex(new Uint8Array(digest))); setFailed(false); }
    })().catch(() => { if (current) { setHash(''); setFailed(true); } });
    return () => { current = false; };
  }, [text, file]);

  const state = !entry ? 'none' : entry.hash !== hash ? 'changed' : entry.revoked ? 'revoked' : 'valid';
  const tone = { none: 'tone-neutral', changed: 'tone-noise', revoked: 'tone-noise', valid: 'tone-signal' }[state];
  const detail = state === 'valid' ? t.validText(entry!.registry, time(lang, entry!.at)) : t[`${state}Text` as 'noneText' | 'changedText' | 'revokedText'];
  const reset = () => { setEntry(undefined); setText(t.sample); setFile(undefined); };

  return (
    <>
      {file ? (
        <div className="button-row"><p className="demo-text">{t.fileName(file.name)}</p><button type="button" className="button" onClick={() => setFile(undefined)}>{t.text}</button></div>
      ) : (
        <div className="field"><label htmlFor="notary-text">{t.document}</label><textarea id="notary-text" rows={4} value={text} spellCheck={false} onChange={(event) => setText(event.target.value)} /></div>
      )}
      <div className="field"><label htmlFor="notary-registry">{t.registry}</label><input id="notary-registry" type="text" value={registry} disabled={Boolean(entry)} maxLength={40} onChange={(event) => setRegistry(event.target.value)} /></div>
      <div className="field">
        <span className="field-label">{t.hash}</span>
        <output className="hash" htmlFor="notary-text">
          {[...hash].map((character, index) => (state === 'changed' && entry!.hash[index] !== character ? <mark key={index}>{character}</mark> : character))}
        </output>
      </div>
      {failed
        ? <div className="status tone-noise" role="alert"><p>{t.failed}</p></div>
        : <div className={`status ${tone}`} role="status"><strong>{t[state]}</strong><p>{detail}</p></div>}
      <div className="button-row">
        {!entry && <button type="button" className="button button-main" disabled={!registry.trim() || !hash} onClick={() => setEntry({ hash, registry: registry.trim(), at: new Date(), revoked: false })}>{t.register}</button>}
        {state === 'valid' && <button type="button" className="button" onClick={() => setEntry({ ...entry!, revoked: true })}>{t.revoke}</button>}
        {entry && <button type="button" className="button" onClick={reset}>{t.reset}</button>}
        {!file && (
          <label className="button file-button">{t.file}
            <input className="visually-hidden" type="file" onChange={async (event) => { const picked = event.target.files?.[0]; if (picked) setFile({ name: picked.name, bytes: await picked.arrayBuffer() }); }} />
          </label>
        )}
      </div>
    </>
  );
}
