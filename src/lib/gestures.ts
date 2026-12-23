import type { Lang } from '../content/site.ts';
import data from '../data/gestures.json' with { type: 'json' };

const polish = ['Przesunięcie dłoni w lewo', 'Przesunięcie dłoni w prawo', 'Przesunięcie dłoni w dół', 'Przesunięcie dłoni w górę', 'Odepchnięcie dłonią', 'Przyciągnięcie dłonią', 'Dwa palce w lewo', 'Dwa palce w prawo', 'Dwa palce w dół', 'Dwa palce w górę', 'Odepchnięcie dwoma palcami', 'Przyciągnięcie dwoma palcami', 'Kręcenie dłonią do przodu', 'Kręcenie dłonią do tyłu', 'Obrót dłoni w prawo', 'Obrót dłoni w lewo', 'Powiększanie całą dłonią', 'Pomniejszanie całą dłonią', 'Powiększanie dwoma palcami', 'Pomniejszanie dwoma palcami', 'Kciuk w górę', 'Kciuk w dół', 'Machanie dłonią', 'Znak stop', 'Bębnienie palcami', 'Brak gestu', 'Inna czynność'];

/** Names of the 27 gestures, in the order the model uses. */
export const gestureNames = (lang: Lang) => (lang === 'pl' ? polish : data.labels);
