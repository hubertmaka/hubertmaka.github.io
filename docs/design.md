# Portfolio design

## Goal

A visitor should see within a minute what Hubert builds, and be able to try it.
Projects come first. Each main project is its own section: problem, solution, result and a demo.

Not a goal: a blog, a CMS or analytics.

## Idea

Most of the projects separate signal from noise: speech from street noise, real links from phishing,
an original document from an altered one. Two kinds of mark carry that meaning through the whole site:

- **signal**: solid blue. Clean, correct, verified.
- **noise**: pale ink, always hatched. Noisy, wrong, altered. The hatching keeps the meaning readable without colour.

The look is inspired by the [Hermes Agent site](https://hermesagent.com): one dark theme, very light condensed headings, electric
blue, small monospaced labels, demos in desktop windows and engraved pictures. Only the manner is borrowed. Every picture
here is drawn by `scripts/make_engravings.py`, and the one behind the opening is data: the opening recording wrapped
around a centre, noisy rays on the left, cleaned rays on the right.

| Token | Value | Use |
|---|---|---|
| night, paper, panel | `#0C0C22`, `#19192F`, `#111129` | alternating sections, demo windows |
| ink, muted | `#F4F4FA`, `#B7B7CF` | text |
| blue | `#0000F2` | frame, pictures, selected and main controls, never thin marks on dark |
| signal | `#6A72FF` | marks in charts, 3:1 or better on every background |
| noise | `#D8D3C4` | hatched marks in charts |

Type: **Oswald** at weight 200 to 300 for headings, **Mona Sans** for text and, condensed, for buttons and the menu,
**Martian Mono** for labels and code. All three have Polish letters and the SIL Open Font License.

## Recordings and the comparison of models

The opening uses a test recording with the voice 12.2 dB above the noise, chosen because the noise is easy to see and
hear and the model removes it cleanly. The thesis section has one example for each of the four test speakers: of the 20
published examples, the one with the highest DNSMOS after cleaning. They sit 6.0, 8.1, 14.3 and 14.4 dB above the noise.
The page says that this shows the model at its best.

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
3. Plain HTML like the previous site. No build, but two languages and six demos would be copied by hand.

## Demos

| Project | What runs | Honest label |
|---|---|---|
| Speech enhancement | Recordings and model output from the test set, results of eight models | Recorded results |
| Culinary agent | Example in the shape of the real API response | Sample data |
| Post-quantum benchmark | Measured results, and ML-KEM live in the browser | Live and recorded |
| Digital notary | Real SHA-256, register kept in memory | Simulated register |
| Phishing detection | The trained Random Forest, exported to 238 KB | Live model |
| Gesture recognition | Confusion matrix of the test set | Recorded results |

Every demo says on the page what is live and what is not.

## Placeholders

Missing facts (employer, dates, certificates, CV) are marked with `todo()` in `src/content/site.ts`.
They show up in `npm run dev` and are left out of the production build, so the public page never shows a gap.
