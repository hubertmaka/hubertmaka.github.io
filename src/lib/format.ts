import type { Lang } from '../content/site.ts';

const locale = (lang: Lang) => (lang === 'pl' ? 'pl-PL' : 'en-GB');
export const number = (lang: Lang, value: number, digits = 0) =>
  new Intl.NumberFormat(locale(lang), { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value).replace('-', '−');
export const percent = (lang: Lang, value: number, digits = 0) =>
  new Intl.NumberFormat(locale(lang), { style: 'percent', minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
export const time = (lang: Lang, value: Date) => new Intl.DateTimeFormat(locale(lang), { timeStyle: 'medium' }).format(value);
export const hex = (bytes: Uint8Array) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
