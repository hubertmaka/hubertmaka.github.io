# Portfolio design

## Goal

A visitor should see within a minute what Hubert builds, and be able to try it.
Projects come first. Each main project is its own section: problem, solution, result and a demo. One that is still being
built shows what works and what comes next instead of a demo. Planned projects have a section of their own.

Not a goal: a blog, a CMS or analytics.

## Idea

Most of the projects separate signal from noise: speech from street noise, real links from phishing,
an original document from an altered one. Two kinds of mark carry that meaning through the whole site:

- **signal**: solid blue. Clean, correct, verified.
- **noise**: sand, always hatched. Noisy, wrong, altered. The hatching keeps the meaning readable without colour.

The look borrows its manner from the [Hermes Agent site](https://hermesagent.com): very light condensed headings, line
artwork and a quiet page around lively demos. The artwork, colours and layout are this site's own:

- The opening spectrogram runs from one edge of the window to the other, with no frame.
- The lines behind the page are the opening recording, one line per moment of speech.
- Each project has a line drawing, made from its own data where it has some: ridges of noisy and cleaned speech, circles
  sized by the bytes a key exchange sends, and so on. Blue in a drawing marks the part that matters.

`scripts/make_drawings.py` draws all of them. The SVG files carry no colours of their own, so they follow the theme.

## Two themes

The page follows the device. The switch in the header overrides it, and the choice is stored only while it differs from
the device, so a visitor who goes back to the device's theme follows it again. Without JavaScript the switch is hidden.

Every colour is one token with a light and a dark value, `light-dark(#light, #dark)`, in `src/styles/site.css`:

| Token | Light | Dark | Use |
|---|---|---|---|
| paper, night, panel | `#FFFFFF`, `#F1F3F6`, `#FFFFFF` | `#14161A`, `#0E1013`, `#1A1D22` | page, sunken areas, demos and pictures |
| ink, muted | `#14171C`, `#555C69` | `#EEF0F3`, `#A9B0BC` | text, selected controls |
| blue | `#2340E0` | `#3A56F5` | the main button, under white text |
| link | `#2340E0` | `#A3B4FF` | underlines, focus |
| signal | `#3350EE` | `#7F94FF` | marks in charts and drawings |
| noise | `#85704A` | `#D6C7A3` | hatched marks |
| neutral | `#7B8391` | `#7D8594` | marks that are neither |

`tests/theme.test.ts` reads these tokens and checks the contrast in both themes: 4.5:1 for text, 3:1 for marks.

Type: **Oswald** at weight 200 to 300 for headings, **Mona Sans** for text, buttons and the menu, **Martian Mono** for code.
All three have Polish letters and the SIL Open Font License.

## Recordings and the comparison of models

The opening uses a test recording with the voice 12.2 dB above the noise, chosen because the noise is easy to see and
hear and the model removes it cleanly. The thesis section has one example for each of the four test speakers: of the 20
published examples, the one with the highest DNSMOS after cleaning. They sit 6.0, 8.1, 14.3 and 14.4 dB above the noise.

Two noisier ones, at -0.2 and 3.0 dB, show harder cases. DNSMOS rates how the voice sounds, not whether the words survived,
and below 6 dB the two part ways: the examples at -1.2 and -0.7 dB score 3.73 and 3.85, yet at least half of their words come
out wrong. So these two were picked by comparing what Whisper (base.en) hears in the original and in the cleaned version:

| Example | DNSMOS after cleaning | Words wrong, noisy | Words wrong, cleaned | Used |
|---|---|---|---|---|
| -1.2 dB | 3.73 | 59% | 50% | no |
| -0.7 dB | 3.85 | 86% | 62% | no |
| -0.2 dB | 3.72 | 0% | 8% (one word added) | yes |
| -0.1 dB | 3.10 | 35% | 94% | no |
| 2.4 dB | 3.30 | 13% | 58% | no |
| 3.0 dB | 3.78 | 81% | 24% | yes |
| 5.7 dB | 3.88 | 9% | 16% | no, too close to 6.0 dB |

The page says how the recordings were picked and that this shows the model at its best.

The comparison covers the eight models evaluated in the thesis. `scripts/export_models.py` averages the per-file results
and checks them against the thesis tables wherever those have the value. The noisy input without gaps was scored only for
290 files from two speakers, so "before and after" is quoted on those same files (2.65 to 3.77), not against the mean of
all 597 (3.75).

Left out on purpose:

- **PESQ, STOI, SI-SDR**: for MelReGAN they are counted against a resynthesised original, so they do not compare.
- **Processing time**: the GPU was not synchronised during the measurement, so fast models may look faster than they are.
- **Sound of the other models**: their output is not in the evaluation repository.

## Approaches considered

1. **Astro with React only inside the demos (chosen).** Text is plain HTML, demos load when they come into view.
2. Next.js static export. Works, but ships a framework runtime for a page that is mostly text.
3. Plain HTML like the previous site. No build, but two languages and every demo would be copied by hand.

## Demos

| Project | What runs | Honest label |
|---|---|---|
| Speech enhancement | Recordings and model output from the test set, results of eight models | Recorded results |
| Post-quantum benchmark | Measured results, and ML-KEM live in the browser | Live and recorded |
| Phishing detection | The trained Random Forest, exported to 238 KB | Live model |
| Gesture recognition | Six frames of the webcam app, results of both networks from the thesis, confusion matrix of the test set | Recorded results |

Every demo says on the page what is live and what is not. The culinary agent has no demo while it is being extended.

## Placeholders

Missing facts (CV files, certificates) are marked with `todo()` in `src/content/site.ts`.
They show up in `npm run dev` and are left out of the production build, so the public page never shows a gap.
