import { useEffect, useState } from 'react';
import type { Lang } from '../content/site.ts';

const sources = ['URL', 'IMAGE', 'TEXT'] as const;
type Source = (typeof sources)[number];

// Field names follow the RecipeSchemaDto and IngredientDto records of the service.
const texts = {
  en: {
    source: 'Where the recipe comes from', names: { URL: 'Link', IMAGE: 'Photo', TEXT: 'Text' },
    inputs: { URL: 'https://example.com/recipes/tomato-soup', IMAGE: 'Gran’s tomato soup: tomatoes 1 kg, 2 onions, stock, cream. Simmer half an hour!', TEXT: 'tomato soup. fry 2 onions, add a kilo of tomatoes and a litre of stock, simmer 30 min, blend, stir in cream' },
    view: 'What the service returns', recipe: 'Recipe', json: 'JSON',
    title: 'Tomato soup', minutes: '40 minutes', ingredients: 'Ingredients', steps: 'Steps',
    list: ['1 kg tomatoes', '2 onions', '1 l vegetable stock', '100 ml cream'], extra: ['1 tbsp oil', 'salt and pepper'], extraLabel: 'Added by AI',
    method: ['Fry the chopped onions until soft.', 'Add the tomatoes and stock.', 'Simmer for 30 minutes, then blend.', 'Stir in the cream and season.'],
    ask: 'Ask while you cook', listen: 'Read aloud', stop: 'Stop',
    chat: [
      { q: 'How long does it simmer?', a: 'Simmer it for thirty minutes on low heat.' },
      { q: 'I have no cream', a: 'Use four tablespoons of thick natural yoghurt, and take the pot off the heat before you stir it in.' },
      { q: 'What’s the weather today?', a: 'That is beyond what I can help with.' },
    ],
    rule: 'Answers are short, spell out numbers for the voice and stay on the recipe, as the service’s prompt requires.',
  },
  pl: {
    source: 'Skąd pochodzi przepis', names: { URL: 'Link', IMAGE: 'Zdjęcie', TEXT: 'Tekst' },
    inputs: { URL: 'https://example.com/przepisy/zupa-pomidorowa', IMAGE: 'Pomidorowa babci: pomidory 1 kg, 2 cebule, bulion, śmietana. Gotować pół godziny!', TEXT: 'pomidorowa. podsmaż 2 cebule, dodaj kilo pomidorów i litr bulionu, gotuj 30 min, zblenduj, wmieszaj śmietanę' },
    view: 'Co zwraca usługa', recipe: 'Przepis', json: 'JSON',
    title: 'Zupa pomidorowa', minutes: '40 minut', ingredients: 'Składniki', steps: 'Kroki',
    list: ['1 kg pomidorów', '2 cebule', '1 l bulionu warzywnego', '100 ml śmietanki'], extra: ['1 łyżka oleju', 'sól i pieprz'], extraLabel: 'Dodane przez AI',
    method: ['Podsmaż posiekaną cebulę, aż zmięknie.', 'Dodaj pomidory i bulion.', 'Gotuj 30 minut, potem zblenduj.', 'Wmieszaj śmietankę i dopraw.'],
    ask: 'Zapytaj w trakcie gotowania', listen: 'Przeczytaj na głos', stop: 'Zatrzymaj',
    chat: [
      { q: 'Jak długo to gotować?', a: 'Gotuj trzydzieści minut na małym ogniu.' },
      { q: 'Nie mam śmietanki', a: 'Weź cztery łyżki gęstego jogurtu naturalnego i zdejmij garnek z ognia, zanim go wmieszasz.' },
      { q: 'Jaka dziś pogoda?', a: 'To wykracza poza to, w czym mogę pomóc.' },
    ],
    rule: 'Odpowiedzi są krótkie, mają liczby zapisane słowami dla lektora i trzymają się przepisu, tak jak wymaga prompt usługi.',
  },
};

export default function RecipeDemo({ lang }: { lang: Lang }) {
  const t = texts[lang];
  const [source, setSource] = useState<Source>('IMAGE');
  const [view, setView] = useState<'recipe' | 'json'>('recipe');
  const [question, setQuestion] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const [canSpeak, setCanSpeak] = useState(false);

  useEffect(() => {
    setCanSpeak('speechSynthesis' in window);
    return () => window.speechSynthesis?.cancel();
  }, []);

  const stop = () => { window.speechSynthesis?.cancel(); setSpeaking(false); };
  const speak = () => {
    const speech = new SpeechSynthesisUtterance(t.chat[question]!.a);
    speech.lang = lang === 'pl' ? 'pl-PL' : 'en-GB';
    speech.onend = speech.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);
    setSpeaking(true);
  };

  const response = {
    recipeSchema: {
      content: [`# ${t.title}`, ...t.method.map((step, index) => `${index + 1}. ${step}`)].join('\n'),
      ingredients: t.list.map((ingredient) => ({ ingredient })),
      preparationTimeInMinutes: 40,
      aiEstimations: [{ additionalIngredients: t.extra.map((ingredient) => ({ ingredient })), estimatedPreparationTimeMinutes: 40 }],
    },
  };

  return (
    <>
      <fieldset className="choice-group">
        <legend>{t.source}</legend>
        <div className="choices">{sources.map((key) => <button key={key} type="button" className="choice" aria-pressed={source === key} onClick={() => setSource(key)}>{t.names[key]}</button>)}</div>
      </fieldset>
      <p className={`source-card${source === 'IMAGE' ? ' source-photo' : ''}`}>{t.inputs[source]}</p>
      <fieldset className="choice-group">
        <legend>{t.view}</legend>
        <div className="choices">{(['recipe', 'json'] as const).map((key) => <button key={key} type="button" className="choice" aria-pressed={view === key} onClick={() => setView(key)}>{t[key]}</button>)}</div>
      </fieldset>
      {view === 'json' ? <pre className="json" tabIndex={0}>{JSON.stringify(response, null, 2)}</pre> : (
        <div className="recipe">
          <p className="recipe-title">{t.title}, {t.minutes}</p>
          <div>
            <h4>{t.ingredients}</h4>
            <ul>{t.list.map((item) => <li key={item}>{item}</li>)}</ul>
            <h4 style={{ marginTop: '0.9rem' }}>{t.extraLabel}</h4>
            <ul>{t.extra.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
          <div><h4>{t.steps}</h4><ol>{t.method.map((step) => <li key={step}>{step}</li>)}</ol></div>
        </div>
      )}
      <fieldset className="choice-group">
        <legend>{t.ask}</legend>
        <div className="choices">{t.chat.map(({ q }, index) => <button key={q} type="button" className="choice" aria-pressed={question === index} onClick={() => { stop(); setQuestion(index); }}>{q}</button>)}</div>
      </fieldset>
      <div className="answer">
        <p aria-live="polite">{t.chat[question]!.a}</p>
        {canSpeak && <button type="button" className="button" onClick={speaking ? stop : speak}>{speaking ? t.stop : t.listen}</button>}
      </div>
      <p className="demo-text">{t.rule}</p>
    </>
  );
}
