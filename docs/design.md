# Portfolio design

## Goal

A visitor should see within a minute what Hubert builds, and be able to try it.
Projects come first. Each main project is its own section: problem, solution, result and a demo.

Not a goal: a blog, a CMS or analytics.

## Idea

Most of the projects separate signal from noise: speech from street noise, real links from phishing,
an original document from an altered one. Two colours carry that meaning through the whole site:

- **signal** (cobalt): clean, correct, verified
- **noise** (ochre): noisy, wrong, altered

Colour is not used for decoration. The memorable element is the opening: a real recording from the master's
thesis, with a line you can drag between the noisy version and the one cleaned by the model.

| Token | Light | Dark |
|---|---|---|
| paper | `#FFFFFF` | `#0D1633` |
| wash (demo background) | `#EDF1F8` | `#16214A` |
| ink | `#0F1B3D` | `#E9EEFA` |
| signal | `#1A46C4` | `#7095F2` |
| noise | `#C96A00` | `#D6851F` |

Type: **Półtawski Nowy** for headings, a revival of the typeface Adam Półtawski drew in the 1920s for Polish.
**Atkinson Hyperlegible Next** for text and controls.

## Approaches considered

1. **Astro with React only inside the demos (chosen).** Text is plain HTML, demos load when they come into view.
2. Next.js static export. Works, but ships a framework runtime for a page that is mostly text.
3. Plain HTML like the previous site. No build, but two languages and six demos would be copied by hand.

## Demos

| Project | What runs | Honest label |
|---|---|---|
| Speech enhancement | Recordings and model output from the test set | Recorded results |
| Culinary agent | Example in the shape of the real API response | Sample data |
| Post-quantum benchmark | Measured results, and ML-KEM live in the browser | Live and recorded |
| Digital notary | Real SHA-256, register kept in memory | Simulated register |
| Phishing detection | The trained Random Forest, exported to 238 KB | Live model |
| Gesture recognition | Confusion matrix of the test set | Recorded results |

Every demo says on the page what is live and what is not.

## Placeholders

Missing facts (employer, dates, certificates, CV) are marked with `todo()` in `src/content/site.ts`.
They show up in `npm run dev` and are left out of the production build, so the public page never shows a gap.
