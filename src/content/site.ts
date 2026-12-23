// All texts of the site, in both languages. Edit this file to update the portfolio.
// Use todo() for facts that are still missing: they are visible in `npm run dev` only.

export type Lang = 'en' | 'pl';
export type Text = Record<Lang, string>;
export interface Todo { todo: Text }

export const todo = (en: string, pl: string): Todo => ({ todo: { en, pl } });
export const isTodo = (value: unknown): value is Todo => typeof value === 'object' && value !== null && 'todo' in value;

export const person = {
  name: 'Hubert Mąka',
  email: 'hubert.maka02@gmail.com',
  github: 'https://github.com/hubertmaka',
  linkedin: 'https://www.linkedin.com/in/hubert-m%C4%85ka-61ab52302/',
  cv: {
    en: todo('CV in English (PDF): put the file in public/ and link it here', 'CV po angielsku (PDF): wrzuć plik do public/ i podlinkuj tutaj'),
    pl: todo('CV in Polish (PDF)', 'CV po polsku (PDF)'),
  } as Record<Lang, Todo | string>,
};

export const ui = {
  title: { en: 'Hubert Mąka, software engineer in Kraków', pl: 'Hubert Mąka, programista z Krakowa' },
  description: {
    en: 'Software engineer in Kraków: AI agents, knowledge bases and backend services in Python and Java. Projects with demos you can try in the browser.',
    pl: 'Programista z Krakowa: agenci AI, bazy wiedzy i usługi backendowe w Pythonie i Javie. Projekty z demami do wypróbowania w przeglądarce.',
  },
  skip: { en: 'Skip to content', pl: 'Przejdź do treści' },
  nav: {
    projects: { en: 'Projects', pl: 'Projekty' },
    models: { en: 'Models', pl: 'Modele' },
    experience: { en: 'Experience', pl: 'Doświadczenie' },
    skills: { en: 'Skills', pl: 'Umiejętności' },
    contact: { en: 'Contact', pl: 'Kontakt' },
  },
  otherLanguage: { en: 'Polski', pl: 'English' },
  toTop: { en: 'Hubert Mąka, back to the top', pl: 'Hubert Mąka, na początek strony' },
  seeProjects: { en: 'See the projects', pl: 'Zobacz projekty' },
  problem: { en: 'Problem', pl: 'Problem' },
  solution: { en: 'Solution', pl: 'Rozwiązanie' },
  result: { en: 'Result', pl: 'Wynik' },
  builtWith: { en: 'Built with', pl: 'Technologie' },
  worksNow: { en: 'Works now', pl: 'Już działa' },
  comesNext: { en: 'Next', pl: 'Co dalej' },
  darkTheme: { en: 'Dark theme', pl: 'Ciemny motyw' },
  toFill: { en: 'To fill in:', pl: 'Do uzupełnienia:' },
} satisfies Record<string, Text | Record<string, Text>>;

export const hero = {
  lead: {
    en: 'I build AI agents, knowledge bases and the backend services behind them, in Python and Java on Azure.',
    pl: 'Tworzę agentów AI, bazy wiedzy i usługi backendowe, na których działają. W Pythonie i Javie, na Azure.',
  },
  side: {
    en: 'Software Engineer at Motorola Solutions in Kraków, with a master’s degree in cybersecurity from AGH University of Krakow.',
    pl: 'Software Engineer w Motorola Solutions w Krakowie, magister inżynier cyberbezpieczeństwa po AGH.',
  },
  recording: { en: 'Recording from my master’s thesis', pl: 'Nagranie z mojej pracy magisterskiej' },
  recordingLevel: { en: 'SNR\u00a012.2\u00a0dB', pl: 'SNR\u00a012,2\u00a0dB' },
};

export interface Project {
  id: string;
  title: Text;
  kind: Text;
  short: Text;
  summary: Text;
  problem: Text;
  solution: Text;
  result: Text;
  tech: string[];
  links: { label: Text; href: string }[];
  /** Says what in the demo is live and what is not. */
  note?: { label: Text; text: Text };
  /** For work in progress, shown in place of a demo. */
  status?: { label: Text; now: Text[]; next: Text[] };
}

const code: Text = { en: 'Code on GitHub', pl: 'Kod na GitHubie' };

export const projects: Project[] = [
  {
    id: 'speech-enhancement',
    title: { en: 'Speech enhancement', pl: 'Oczyszczanie mowy' },
    kind: { en: 'Master’s thesis, 2025–2026', pl: 'Praca magisterska, 2025–2026' },
    short: { en: 'Python, PyTorch, audio', pl: 'Python, PyTorch, dźwięk' },
    summary: {
      en: 'A neural network that gives you back the voice from a noisy recording.',
      pl: 'Sieć neuronowa, która odzyskuje głos z zaszumionego nagrania.',
    },
    problem: {
      en: 'Calls lose words to traffic, crowds and wind. Methods that only subtract noise often take part of the voice with it.',
      pl: 'W rozmowach słowa giną w hałasie ulicy, tłumu i wiatru. Metody, które tylko odejmują szum, często zabierają z nim część głosu.',
    },
    solution: {
      en: 'I designed MelReGAN, a generative adversarial network that redraws the clean spectrogram. A pretrained HiFi-GAN vocoder turns the result back into sound. I trained it on EARS-WHAM! and compared it with seven published models.',
      pl: 'Zaprojektowałem MelReGAN, czyli sieć GAN, która rysuje czysty spektrogram od nowa. Gotowy wokoder HiFi-GAN zamienia go z powrotem w dźwięk. Wytrenowałem model na EARS-WHAM! i porównałem z siedmioma opublikowanymi.',
    },
    result: {
      en: 'On the same 290 recordings, estimated quality (DNSMOS) rises from 2.65 to 3.77. Over the whole test set mine scores 3.75, second to SGMSE+ with 3.84. That one needs 65.6 million parameters, mine 25.2 million. In misheard words it comes third, behind Conv-TasNet and CleanUNet.',
      pl: 'Na tych samych 290 nagraniach szacowana jakość (DNSMOS) rośnie z 2,65 do 3,77. Na całym zbiorze testowym mój model ma 3,75 i ustępuje tylko SGMSE+ z wynikiem 3,84. Tamten potrzebuje 65,6 mln parametrów, mój 25,2 mln. Pod względem błędnych słów jest trzeci, za Conv-TasNet i CleanUNet.',
    },
    tech: ['Python', 'PyTorch Lightning', 'SpeechBrain', 'GAN', 'HiFi-GAN'],
    links: [
      { label: code, href: 'https://github.com/hubertmaka/speech-enhancement' },
      { label: { en: 'Evaluation of all models', pl: 'Porównanie wszystkich modeli' }, href: 'https://github.com/hubertmaka/speech-enhancement-evaluations' },
    ],
    note: {
      label: { en: 'Recorded results.', pl: 'Nagrane wyniki.' },
      text: {
        en: 'Real model output. All recordings come from the 20 published examples. From 6 dB up you hear the best-scoring one (DNSMOS) of each of the four test speakers. The two noisier ones were picked because most words stay clear after cleaning; in other recordings this noisy, more words are often lost. So this shows the model at its best. Speech comes from the EARS dataset and noise from WHAM!, both under non-commercial Creative Commons licences.',
        pl: 'Prawdziwe wyniki modelu. Wszystkie nagrania pochodzą z 20 opublikowanych przykładów. Od 6 dB w górę słychać najlepiej ocenione nagranie (DNSMOS) każdego z czterech mówców testowych. Dwa bardziej zaszumione wybrałem dlatego, że po oczyszczeniu większość słów pozostaje wyraźna; w innych tak zaszumionych nagraniach często ginie ich więcej. To więc model od najlepszej strony. Mowa pochodzi ze zbioru EARS, a hałas z WHAM!, oba na niekomercyjnych licencjach Creative Commons.',
      },
    },
  },
  {
    id: 'culinary-agent',
    title: { en: 'Culinary agent', pl: 'Agent kulinarny' },
    kind: { en: 'Own project, in progress since 2026', pl: 'Projekt własny, w trakcie od 2026' },
    short: { en: 'Java, Spring AI, Gemini', pl: 'Java, Spring AI, Gemini' },
    summary: {
      en: 'An AI service that reads a recipe from a link, a photo or plain text, then talks you through cooking it.',
      pl: 'Usługa AI, która odczytuje przepis z linku, zdjęcia albo tekstu, a potem głosem prowadzi przez gotowanie.',
    },
    problem: {
      en: 'Recipes live on long web pages, in photos and in notes. And you cannot scroll with dough on your hands.',
      pl: 'Przepisy są na długich stronach, na zdjęciach i w notatkach. A z ciastem na rękach nie da się przewijać ekranu.',
    },
    solution: {
      en: 'A Spring Boot API sends each kind of source to Gemini and always returns the same recipe structure. The cooking assistant answers questions about that recipe: it streams ElevenLabs speech to the client, then sends the full text.',
      pl: 'API w Spring Boot wysyła każdy rodzaj źródła do Gemini i zawsze zwraca przepis w tej samej strukturze. Asystent odpowiada na pytania o ten przepis: strumieniuje do klienta mowę z ElevenLabs, a potem wysyła pełny tekst.',
    },
    result: {
      en: 'One API for three kinds of input. Each source has its own strategy class, so adding another does not touch the rest of the service.',
      pl: 'Jedno API dla trzech rodzajów danych. Każde źródło ma osobną klasę strategii, więc dodanie kolejnego nie rusza reszty usługi.',
    },
    tech: ['Java', 'Spring Boot', 'Spring AI', 'Gemini', 'ElevenLabs', 'Server-sent events', 'Docker'],
    links: [{ label: code, href: 'https://github.com/hubertmaka/culinary-agent' }],
    status: {
      label: { en: 'In progress', pl: 'W trakcie' },
      now: [
        { en: 'Reading a recipe from a link, a photo or plain text into one fixed structure', pl: 'Odczytywanie przepisu z linku, zdjęcia albo tekstu do jednej stałej struktury' },
        { en: 'A cooking assistant that answers questions out loud, streamed as it speaks', pl: 'Asystent gotowania, który odpowiada na pytania głosem, strumieniowanym na bieżąco' },
      ],
      next: [
        { en: 'The rest of the API', pl: 'Pozostała część API' },
        { en: 'An app for the web and for phones', pl: 'Aplikacja webowa i mobilna' },
      ],
    },
  },
  {
    id: 'post-quantum',
    title: { en: 'Post-quantum benchmark', pl: 'Benchmark kryptografii postkwantowej' },
    kind: { en: 'Own project, 2025', pl: 'Projekt własny, 2025' },
    short: { en: 'Python, cryptography, Streamlit', pl: 'Python, kryptografia, Streamlit' },
    summary: {
      en: 'What does it cost to replace RSA and elliptic curves with algorithms that survive a quantum computer?',
      pl: 'Ile kosztuje zamiana RSA i krzywych eliptycznych na algorytmy odporne na komputer kwantowy?',
    },
    problem: {
      en: 'A large quantum computer would break today’s key exchange and signatures. Before switching, a team has to know what happens to speed and message size.',
      pl: 'Duży komputer kwantowy złamie dzisiejszą wymianę kluczy i podpisy. Przed zmianą trzeba wiedzieć, co stanie się z szybkością i rozmiarem wiadomości.',
    },
    solution: {
      en: 'A Streamlit app runs classical and post-quantum algorithms on the same machine, measures every operation and compares keys, ciphertexts and signatures.',
      pl: 'Aplikacja w Streamlit uruchamia algorytmy klasyczne i postkwantowe na tej samej maszynie, mierzy każdą operację i porównuje klucze, szyfrogramy oraz podpisy.',
    },
    result: {
      en: 'Speed is not the problem: ML-KEM-768 makes a key and agrees on a secret in 0.07 ms, against 247 ms for RSA-3072, which spends almost all of that time making the key. Size is: 2,272 bytes sent instead of 806.',
      pl: 'Szybkość nie jest problemem: ML-KEM-768 tworzy klucz i uzgadnia sekret w 0,07 ms, a RSA-3072 w 247 ms, z czego prawie całość zajmuje tworzenie klucza. Problemem jest rozmiar: 2272 wysłane bajty zamiast 806.',
    },
    tech: ['Python', 'liboqs', 'Streamlit', 'pandas', 'Plotly', 'Docker'],
    links: [{ label: code, href: 'https://github.com/hubertmaka/pq-algorithm-comparison-app' }],
    note: {
      label: { en: 'Measured and live.', pl: 'Pomiar i działanie na żywo.' },
      text: {
        en: 'The chart shows medians measured with this project’s code on an Apple M1 with liboqs 0.15.0. Elliptic curves appear only among the signatures. The key exchange below it really runs in your browser.',
        pl: 'Wykres pokazuje mediany zmierzone kodem tego projektu na Apple M1 z liboqs 0.15.0. Krzywe eliptyczne są tylko wśród podpisów. Wymiana kluczy pod nim naprawdę działa w Twojej przeglądarce.',
      },
    },
  },
  {
    id: 'phishing',
    title: { en: 'Phishing link detection', pl: 'Wykrywanie linków phishingowych' },
    kind: { en: 'Student project, 2024', pl: 'Projekt studencki, 2024' },
    short: { en: 'Python, scikit-learn, Flask', pl: 'Python, scikit-learn, Flask' },
    summary: {
      en: 'A model that judges a link by how it is written, before anyone opens it.',
      pl: 'Model, który ocenia link po samym zapisie, zanim ktoś go otworzy.',
    },
    problem: {
      en: 'Block lists know only the links someone has already reported. New ones pass.',
      pl: 'Listy blokad znają tylko linki, które ktoś już zgłosił. Nowe przechodzą.',
    },
    solution: {
      en: 'I turned links into 45 features, such as length, dots, digits, special characters and HTTPS, and trained a Random Forest on them. A Flask app shows the verdict.',
      pl: 'Zamieniłem linki na 45 cech, takich jak długość, kropki, cyfry, znaki specjalne i HTTPS, i wytrenowałem na nich las losowy. Wynik pokazuje aplikacja we Flasku.',
    },
    result: {
      en: '91.3% accuracy on 9,906 test links. I presented the project at the 61st conference of student research groups.',
      pl: '91,3% skuteczności na 9906 linkach testowych. Projekt przedstawiłem na 61. Konferencji Studenckich Kół Naukowych.',
    },
    tech: ['Python', 'scikit-learn', 'pandas', 'Flask', 'Docker'],
    links: [{ label: code, href: 'https://github.com/hubertmaka/URL-Phishing-Detection' }],
    note: {
      label: { en: 'Live model.', pl: 'Model na żywo.' },
      text: {
        en: 'This is the trained forest itself, running in your browser. The link is not opened or sent anywhere. The model makes mistakes, so do not use it to decide what is safe.',
        pl: 'To ten sam wytrenowany las, uruchomiony w Twojej przeglądarce. Link nie jest otwierany ani nigdzie wysyłany. Model popełnia błędy, więc nie traktuj go jako ochrony.',
      },
    },
  },
  {
    id: 'gestures',
    title: { en: 'Gesture recognition', pl: 'Rozpoznawanie gestów' },
    kind: { en: 'Engineering thesis, 2024–2025', pl: 'Praca inżynierska, 2024–2025' },
    short: { en: 'Python, TensorFlow, video', pl: 'Python, TensorFlow, wideo' },
    summary: {
      en: 'Two neural networks that recognise 27 hand gestures in short videos.',
      pl: 'Dwie sieci neuronowe, które rozpoznają 27 gestów dłoni w krótkich nagraniach.',
    },
    problem: {
      en: 'A gesture is movement. One frame of a hand does not tell you whether it is swiping left or right.',
      pl: 'Gest to ruch. Z jednej klatki nie wynika, czy dłoń przesuwa się w lewo, czy w prawo.',
    },
    solution: {
      en: 'I trained two designs on Jester, a set of 148,092 clips recorded by 1,376 people. A 3D convolutional network with an LSTM sees the clip as one block. MobileNetV3 with an LSTM reads it frame by frame.',
      pl: 'Wytrenowałem dwie sieci na zbiorze Jester, czyli 148 092 nagraniach od 1376 osób. Trójwymiarowa sieć splotowa z LSTM widzi nagranie jako jeden blok. MobileNetV3 z LSTM czyta je klatka po klatce.',
    },
    result: {
      en: 'On the Jester test set the 3D network is right in 89.2% of clips and MobileNetV3 in 79.8%. On clips I recorded myself, it is 81.1% and 75.6%. MobileNetV3 makes up for it in speed: about 0.2 s per clip on a laptop processor instead of 1.5 s, enough for a live webcam app without a graphics card. The thesis received a distinction in the institute’s 2025 competition.',
      pl: 'Na zbiorze testowym Jester sieć 3D trafia w 89,2% nagrań, a MobileNetV3 w 79,8%. Na nagraniach, które zrobiłem sam, jest to 81,1% i 75,6%. MobileNetV3 nadrabia szybkością: około 0,2 s na nagranie na procesorze laptopa zamiast 1,5 s, co wystarcza aplikacji z kamerą na żywo bez karty graficznej. Praca została wyróżniona w konkursie instytutu w 2025 roku.',
    },
    tech: ['Python', 'TensorFlow', 'Keras', 'OpenCV', 'pandas'],
    links: [{ label: code, href: 'https://github.com/hubertmaka/gesture-recognition' }],
    note: {
      label: { en: 'Recorded results.', pl: 'Nagrane wyniki.' },
      text: {
        en: 'Frames of my webcam app and results come from the thesis, the answers of the 3D network from the Jester test set. The trained weights are not published, so the app does not run on your camera here.',
        pl: 'Klatki z mojej aplikacji z kamerą i wyniki pochodzą z pracy, a odpowiedzi sieci 3D ze zbioru testowego Jester. Wagi modelu nie są opublikowane, więc aplikacja nie działa tu na Twojej kamerze.',
      },
    },
  },
];

export interface SmallProject { name: Text; href: string; text: Text; tech: string[]; team?: boolean }

export const smallProjects: SmallProject[] = [
  { name: { en: 'Digital notary', pl: 'Cyfrowy notariusz' }, href: 'https://github.com/hubertmaka/digital-notary', tech: ['Solidity', 'React'], text: { en: 'A blockchain register that shows whether a land registry document is still the original. Only approved notaries can add or revoke entries.', pl: 'Rejestr w blockchainie, który pokazuje, czy dokument z księgi wieczystej to wciąż oryginał. Wpisy dodają i unieważniają tylko zatwierdzeni notariusze.' } },
  { name: { en: 'Never debug on prod', pl: 'Never debug on prod' }, href: 'https://github.com/hubertmaka/never-debug-on-prod-ctf', tech: ['Python', 'Azure'], text: { en: 'Capture-the-flag task: a deliberately vulnerable web app, deployed to Azure with GitHub Actions.', pl: 'Zadanie CTF: celowo podatna aplikacja webowa, wdrażana na Azure przez GitHub Actions.' } },
  { name: { en: 'DNS attacks and DNSSEC', pl: 'Ataki na DNS i DNSSEC' }, href: 'https://github.com/hubertmaka/dns-secure', tech: ['Python', 'Docker'], text: { en: 'A lab that spoofs DNS answers, poisons a cache, and then stops both with DNSSEC.', pl: 'Laboratorium, które podrabia odpowiedzi DNS, zatruwa pamięć podręczną, a potem blokuje to przez DNSSEC.' } },
  { name: { en: 'Docker escape', pl: 'Ucieczka z Dockera' }, href: 'https://github.com/hubertmaka/Docker-Escape', tech: ['Docker', 'Python'], team: true, text: { en: 'From a hole in a web app to the host: how a container can be escaped, and how to prevent it.', pl: 'Od dziury w aplikacji webowej do hosta: jak można uciec z kontenera i jak temu zapobiec.' } },
  { name: { en: 'Spoken language detection', pl: 'Wykrywanie języka mowy' }, href: 'https://github.com/hubertmaka/Spoken-language-detection', tech: ['Python', 'TensorFlow'], text: { en: 'A convolutional network that tells German, French and Polish speech apart with 68% accuracy.', pl: 'Sieć splotowa, która odróżnia mowę niemiecką, francuską i polską z 68% skutecznością.' } },
  { name: { en: 'Elevator system', pl: 'System wind' }, href: 'https://github.com/hubertmaka/Elevator-System', tech: ['Java'], text: { en: 'A simulation that assigns calls to several lifts in one building.', pl: 'Symulacja, która przydziela wezwania kilku windom w jednym budynku.' } },
  { name: { en: 'Property listings scraper', pl: 'Zbieranie ogłoszeń nieruchomości' }, href: 'https://github.com/hubertmaka/WebScraper-Application', tech: ['Java', 'JavaFX'], text: { en: 'A desktop app that collects property listings from OLX.', pl: 'Aplikacja desktopowa, która zbiera ogłoszenia nieruchomości z OLX.' } },
  { name: { en: 'Sports tournament database', pl: 'Baza turniejów sportowych' }, href: 'https://github.com/hubertmaka/Database-for-a-sports-tournament-management-system', tech: ['PostgreSQL'], team: true, text: { en: 'A database with views and permissions for organisers, referees and the public.', pl: 'Baza z widokami i uprawnieniami dla organizatorów, sędziów i publiczności.' } },
  { name: { en: 'Web server', pl: 'Serwer WWW' }, href: 'https://github.com/hubertmaka/Web-Server', tech: ['C'], text: { en: 'A small HTTP server written directly on sockets.', pl: 'Mały serwer HTTP napisany bezpośrednio na gniazdach.' } },
  { name: { en: 'ANS compression', pl: 'Kompresja ANS' }, href: 'https://github.com/hubertmaka/ANS-Encoding-Implementation', tech: ['Python'], team: true, text: { en: 'Asymmetric numeral systems, implemented and compared in two variants.', pl: 'Implementacja asymetrycznych systemów liczbowych i porównanie dwóch wariantów.' } },
  { name: { en: 'Try Fail Repeat', pl: 'Try Fail Repeat' }, href: 'https://github.com/hubertmaka/__TFR__', tech: ['Python'], team: true, text: { en: 'A car that learns to finish a track by trial and error, with heuristic algorithms.', pl: 'Samochód, który metodą prób i błędów uczy się pokonać tor, dzięki algorytmom heurystycznym.' } },
  { name: { en: 'Digital filters', pl: 'Filtry cyfrowe' }, href: 'https://github.com/hubertmaka/computational-techniques-project', tech: ['MATLAB'], team: true, text: { en: 'Median, moving average, FIR and IIR filters, shown on a sample signal.', pl: 'Filtry medianowe, średniej kroczącej, FIR i IIR pokazane na przykładowym sygnale.' } },
];

export const work = {
  title: { en: 'Experience', pl: 'Doświadczenie' },
  jobs: [
    {
      role: { en: 'Software Engineer', pl: 'Software Engineer' },
      company: { en: 'Motorola Solutions, Kraków', pl: 'Motorola Solutions, Kraków' },
      dates: { en: 'August 2024 – now', pl: 'sierpień 2024 – obecnie' },
      points: [
        { en: 'I build and maintain more than a dozen internal services used by thousands of engineers: AI applications, MCP servers, knowledge bases and integrations. The AI ones are written in Python with FastAPI and LangChain, the classic ones in Java with Spring.', pl: 'Tworzę i utrzymuję kilkanaście wewnętrznych serwisów, z których korzystają tysiące inżynierów: aplikacje AI, serwery MCP, bazy wiedzy i integracje. Serwisy AI piszę w Pythonie z FastAPI i LangChain, klasyczne w Javie ze Springiem.' },
        { en: 'Knowledge bases built from internal documentation, with vector and hybrid search and their own ETL pipelines, cut the time to find information from hours to a few minutes.', pl: 'Bazy wiedzy z wewnętrznej dokumentacji, z wyszukiwaniem wektorowym i hybrydowym oraz własnymi pipeline’ami ETL, skróciły szukanie informacji z godzin do kilku minut.' },
        { en: 'I automated the review of third-party packages for AI agents. Requests used to wait days for a manual check. Now a team of agents does a semantic and security review for a few dollars per package.', pl: 'Zautomatyzowałem weryfikację zewnętrznych paczek dla agentów AI. Zgłoszenia czekały na ręczne sprawdzenie całymi dniami. Teraz zespół agentów robi przegląd semantyczny i przegląd bezpieczeństwa za kilka dolarów na paczkę.' },
        { en: 'I automate the work of other teams with AI agents. Preparing a list of changes, for example, went from hours to minutes.', pl: 'Automatyzuję procesy innych zespołów agentami AI. Na przykład przygotowanie listy zmian trwa minuty zamiast godzin.' },
        { en: 'All of it runs on Kubernetes in Azure. With GitOps, GitHub Actions and ArgoCD, a fix reaches production in minutes.', pl: 'Wszystko działa na Kubernetesie w Azure. Dzięki GitOps, GitHub Actions i ArgoCD poprawka trafia na produkcję w kilka minut.' },
        { en: 'I help other teams build software with AI agents, and show colleagues how to use AI in their work.', pl: 'Pomagam innym zespołom wytwarzać oprogramowanie z agentami AI i pokazuję współpracownikom, jak korzystać z AI w pracy.' },
      ] as Text[],
    },
  ],
};

export const education = {
  title: { en: 'Education', pl: 'Wykształcenie' },
  items: [
    {
      degree: { en: 'Master of Science in Engineering, Cybersecurity', pl: 'Magister inżynier, cyberbezpieczeństwo' },
      dates: { en: 'March 2025 – October 2026', pl: 'marzec 2025 – październik 2026' },
      points: [
        { en: 'Final grade: 5 out of 5.', pl: 'Ocena na dyplomie: 5.' },
        { en: 'Thesis: application of deep generative models for clean speech reconstruction in communication applications.', pl: 'Praca: zastosowanie głębokich modeli generatywnych do rekonstrukcji czystej mowy w zastosowaniach komunikacyjnych.' },
      ] as Text[],
      project: '#speech-enhancement',
    },
    {
      degree: { en: 'Bachelor of Engineering, Information and Communication Technology', pl: 'Inżynier, teleinformatyka' },
      dates: { en: 'October 2021 – February 2025', pl: 'październik 2021 – luty 2025' },
      points: [
        { en: 'Final grade: 5 out of 5.', pl: 'Ocena na dyplomie: 5.' },
        { en: 'Thesis: recognition of hand gestures in video sequences using machine learning methods. It received a distinction in the 2025 competition of the Director of the Institute of Telecommunications for the best engineering thesis.', pl: 'Praca: rozpoznawanie gestów ręki w sekwencjach wideo za pomocą metod uczenia maszynowego. Wyróżniona w konkursie Dyrektora Instytutu Telekomunikacji na najlepszą pracę inżynierską 2025.' },
        { en: 'Rector’s scholarship for academic results in the second and third year.', pl: 'Stypendium rektora za wyniki w nauce na drugim i trzecim roku.' },
        { en: 'Member of the Telephoners student research group in the third year.', pl: 'Członek koła naukowego Telephoners na trzecim roku.' },
      ] as Text[],
      project: '#gestures',
    },
  ],
  school: { en: 'AGH University of Krakow, Faculty of Computer Science, Electronics and Telecommunications', pl: 'Akademia Górniczo-Hutnicza w Krakowie, Wydział Informatyki, Elektroniki i Telekomunikacji' },
  thesis: { en: 'See the thesis project', pl: 'Zobacz projekt z pracy' },
  certificates: todo('certificates and courses worth showing, with dates and links', 'certyfikaty i kursy warte pokazania, z datami i linkami'),
};

export const skills = {
  title: { en: 'Skills', pl: 'Umiejętności' },
  columns: { area: { en: 'Area', pl: 'Obszar' }, tools: { en: 'Tools', pl: 'Narzędzia' }, where: { en: 'Where I used them', pl: 'Gdzie ich używałem' } },
  rows: [
    { area: { en: 'Generative AI', pl: 'Generatywna AI' }, tools: 'AI agents, RAG, MCP, LangChain, Spring AI, Azure OpenAI, Gemini, Claude Code', toolsPl: 'Agenci AI, RAG, MCP, LangChain, Spring AI, Azure OpenAI, Gemini, Claude Code', where: { en: 'At work, Culinary agent', pl: 'W pracy, Agent kulinarny' } },
    { area: { en: 'Backend', pl: 'Backend' }, tools: 'Python, FastAPI, Java, Spring Boot, REST, ETL pipelines, PostgreSQL, Azure Cosmos DB', toolsPl: 'Python, FastAPI, Java, Spring Boot, REST, pipeline’y ETL, PostgreSQL, Azure Cosmos DB', where: { en: 'At work, Culinary agent, Sports tournament database', pl: 'W pracy, Agent kulinarny, Baza turniejów sportowych' } },
    { area: { en: 'Cloud and delivery', pl: 'Chmura i wdrożenia' }, tools: 'Azure, Kubernetes (AKS), Docker, GitOps, GitHub Actions, ArgoCD', where: { en: 'At work, Never debug on prod', pl: 'W pracy, Never debug on prod' } },
    { area: { en: 'Machine learning', pl: 'Uczenie maszynowe' }, tools: 'PyTorch, SpeechBrain, TensorFlow, scikit-learn, pandas', where: { en: 'Both theses, Phishing link detection', pl: 'Obie prace dyplomowe, Wykrywanie linków phishingowych' } },
    { area: { en: 'Security', pl: 'Bezpieczeństwo' }, tools: 'Supply-chain security review, post-quantum cryptography, container security, DNSSEC', toolsPl: 'Przegląd bezpieczeństwa zewnętrznych paczek, kryptografia postkwantowa, bezpieczeństwo kontenerów, DNSSEC', where: { en: 'At work, Post-quantum benchmark, Docker escape, DNS attacks and DNSSEC', pl: 'W pracy, Benchmark kryptografii postkwantowej, Ucieczka z Dockera, Ataki na DNS i DNSSEC' } },
    { area: { en: 'Web and blockchain', pl: 'Web i blockchain' }, tools: 'React, TypeScript, Solidity, Hardhat', where: { en: 'Digital notary, this site', pl: 'Cyfrowy notariusz, ta strona' } },
  ] as { area: Text; tools: string; toolsPl?: string; where: Text }[],
};

export const about = {
  title: { en: 'About me', pl: 'O mnie' },
  photo: { en: 'Hubert Mąka', pl: 'Hubert Mąka' },
  text: [
    { en: 'I like work that sits between backend engineering, machine learning and security, and most of my projects mix at least two of them.', pl: 'Lubię pracę na styku backendu, uczenia maszynowego i bezpieczeństwa. Większość moich projektów łączy co najmniej dwa z tych obszarów.' },
    { en: 'Away from the keyboard I run, hike in the mountains and go to the gym.', pl: 'Z dala od klawiatury biegam, chodzę po górach i na siłownię.' },
    { en: 'Polish is my first language, and I speak English at B2 level.', pl: 'Mówię po polsku i po angielsku (B2).' },
  ] as Text[],
};

export const contact = {
  title: { en: 'Write to me', pl: 'Napisz do mnie' },
  footer: {
    en: 'The speech comes from the EARS dataset and the noise from WHAM!. I mixed them, ran them through the model, evened out the volume and converted them to MP3. This site sets no cookies and collects no data. If you change the theme, only your browser remembers it.',
    pl: 'Mowa pochodzi ze zbioru EARS, a hałas z WHAM!. Nagrania zmiksowałem, przepuściłem przez model, wyrównałem ich głośność i zapisałem jako MP3. Strona nie używa ciasteczek i nie zbiera danych. Jeśli zmienisz motyw, zapamięta go tylko Twoja przeglądarka.',
  },
  credits: [
    { label: 'EARS', href: 'https://github.com/facebookresearch/ears_dataset' },
    { label: 'WHAM!', href: 'http://wham.whisper.ai/' },
    { label: 'CC BY-NC 4.0', href: 'https://creativecommons.org/licenses/by-nc/4.0/' },
  ],
};

export const more = {
  title: { en: 'More projects', pl: 'Więcej projektów' },
  intro: { en: 'Smaller and earlier work. Pick a technology to narrow the list.', pl: 'Mniejsze i wcześniejsze prace. Wybierz technologię, żeby zawęzić listę.' },
};

export const future = {
  title: { en: 'Future projects', pl: 'Przyszłe projekty' },
  intro: { en: 'Planned, not built yet.', pl: 'Zaplanowane, jeszcze niezbudowane.' },
  items: [
    {
      id: 'sport-agent',
      title: { en: 'Sport agent', pl: 'Agent sportowy' },
      text: [
        { en: 'An agent that plans training towards a goal, such as a running race. It will collect data from different sources, for example Garmin, and combine health data with the training you have already done.', pl: 'Agent, który planuje treningi pod konkretny cel, na przykład bieg. Zbierze dane z różnych źródeł, choćby z Garmina, i połączy dane o zdrowiu z dotychczasowymi treningami.' },
        { en: 'For running, it will suggest different kinds of sessions and place them in your calendar, so that the plan fits both your needs and your week.', pl: 'W bieganiu zaproponuje różne rodzaje jednostek i rozłoży je w kalendarzu tak, żeby plan pasował do potrzeb i do tygodnia.' },
      ] as Text[],
    },
  ],
};

export const comparison = {
  title: { en: 'All models compared in the thesis', pl: 'Wszystkie modele porównane w pracy' },
  intro: {
    en: 'I ran MelReGAN and seven published models on the same recordings. Change the measure, or cut holes in the sound, and watch the order change.',
    pl: 'Przepuściłem te same nagrania przez MelReGAN i siedem opublikowanych modeli. Zmień miarę albo wytnij dziury w dźwięku i zobacz, jak zmienia się kolejność.',
  },
};

export const projectsIntro = {
  en: 'Four of them you can try on this page, and one I am still building. Under each demo you will find what runs live and what is recorded.',
  pl: 'Cztery można wypróbować na tej stronie, a jeden wciąż powstaje. Pod każdym demem jest napisane, co działa na żywo, a co jest nagraniem.',
};
