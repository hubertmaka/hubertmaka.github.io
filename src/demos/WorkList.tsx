import { useState } from 'react';
import { smallProjects, type Lang } from '../content/site.ts';

const texts = {
  en: { label: 'Technology', all: 'All', team: 'team project', shown: (n: number) => `${n} projects shown` },
  pl: { label: 'Technologia', all: 'Wszystkie', team: 'projekt zespołowy', shown: (n: number) => `Widoczne projekty: ${n}` },
};
const technologies = [...new Set(smallProjects.flatMap(({ tech }) => tech))]
  .sort((a, b) => smallProjects.filter(({ tech }) => tech.includes(b)).length - smallProjects.filter(({ tech }) => tech.includes(a)).length);

export default function WorkList({ lang }: { lang: Lang }) {
  const t = texts[lang];
  const [picked, setPicked] = useState<string>();
  const shown = smallProjects.filter(({ tech }) => !picked || tech.includes(picked));
  return (
    <>
      <fieldset className="choice-group filter">
        <legend>{t.label}</legend>
        <div className="choices">
          <button type="button" className="choice" aria-pressed={!picked} onClick={() => setPicked(undefined)}>{t.all}</button>
          {technologies.map((name) => <button key={name} type="button" className="choice" aria-pressed={picked === name} onClick={() => setPicked(name)}>{name}</button>)}
        </div>
      </fieldset>
      <p className="visually-hidden" role="status">{t.shown(shown.length)}</p>
      <ul className="work-list">
        {shown.map(({ name, href, text, tech, team }) => (
          <li key={href} id={href.split('/').pop()} className="work-item">
            <div><a href={href}>{name[lang]}</a></div>
            <p>{text[lang]}</p>
            <div>{tech.join(', ')}{team && <small>{t.team}</small>}</div>
          </li>
        ))}
      </ul>
    </>
  );
}
