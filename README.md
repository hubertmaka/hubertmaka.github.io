# hubertmaka.github.io

My portfolio: <https://hubertmaka.github.io>

Six projects, each with a description and a demo that runs in the browser. English and Polish.

**Stack:** Astro, React (only inside the demos), TypeScript. Published with GitHub Actions.

## Run it

```bash
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | Local site at <http://localhost:4321>, with markers where facts are still missing |
| `npm run build` | Type check and production build in `dist/`, without the markers |
| `npm test` | Tests of the phishing model port, the quoted numbers, the recordings and the built pages |

## Change the content

All texts in both languages are in [`src/content/site.ts`](src/content/site.ts). A missing fact is marked with `todo()`.
Replace the whole `todo(...)` with a normal text to publish it.

## Where the demo data comes from

| Demo | Source |
|---|---|
| Speech enhancement | Test recordings from [speech-enhancement](https://github.com/hubertmaka/speech-enhancement), converted with [`scripts/make_spectrograms.py`](scripts/make_spectrograms.py) |
| Comparison of models | Per-file results from [speech-enhancement-evaluations](https://github.com/hubertmaka/speech-enhancement-evaluations), averaged and checked against the thesis tables by [`scripts/export_models.py`](scripts/export_models.py) |
| Engraved pictures | Drawn by [`scripts/make_engravings.py`](scripts/make_engravings.py), two of them from the recordings |
| Phishing detection | The Random Forest from [URL-Phishing-Detection](https://github.com/hubertmaka/URL-Phishing-Detection), exported with [`scripts/export_forest.py`](scripts/export_forest.py). The tests compare it with scikit-learn's own answers |
| Post-quantum benchmark | Medians measured with the code of [pq-algorithm-comparison-app](https://github.com/hubertmaka/pq-algorithm-comparison-app) on an Apple M1, liboqs 0.15.0 |
| Gesture recognition | Confusion matrix from [gesture-recognition](https://github.com/hubertmaka/gesture-recognition), 3D CNN, test set |
| Digital notary, Culinary agent | Simulated register and sample response, labelled as such on the page |

Design decisions are in [`docs/design.md`](docs/design.md).

## Credits

Speech: [EARS dataset](https://github.com/facebookresearch/ears_dataset), CC BY-NC 4.0. Noise: [WHAM!](http://wham.whisper.ai/), CC BY-NC 4.0.
The recordings in `public/audio` were mixed, processed by the model, evened out in volume and converted to MP3. They may be used for
non-commercial purposes only, under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/).
