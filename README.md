# music-matching-patterns

Weighted multi-factor matching between music **tracks** and **curators** — a typed,
runnable reference implementation in TypeScript.

It scores how well a track fits a curator (playlist editor, radio DJ, blogger,
label scout) across three factors — **genre**, **mood**, and **audio profile** —
and combines them into a single ranked result with human-readable reasons.

The patterns here are extracted and generalized from the matching engine of a
production music-pitch platform. The interesting part is not the arithmetic
(cosine similarity and Jaccard are textbook) — it is the **design decisions** that
only surface once real, messy music data runs through the system. Those are
documented below.

## Install / run

```bash
npm install
npm run typecheck   # strict type check, no emit
npm test            # build + run the test suite (node:test)
npm run demo        # build + run the example ranking
```

No runtime dependencies. TypeScript and `@types/node` are the only dev
dependencies; tests use the built-in `node:test` runner.

## Quick start

```ts
import { matchScore, rankCurators, type Track, type Curator } from "music-matching-patterns";

const track: Track = {
  id: "neon_drive",
  genres: ["city pop", "future funk", "disco"],
  moods: ["nostalgic", "warm", "uplifting"],
  audio: { energy: 0.72, danceability: 0.81, acousticness: 0.12, instrumentalness: 0.34, valence: 0.77 },
};

const curator: Curator = {
  id: "citypop_tokyo",
  genres: ["city pop", "j-pop", "disco"],
  moods: ["nostalgic", "warm"],
  audio: { energy: 0.68, danceability: 0.79, acousticness: 0.18, instrumentalness: 0.3, valence: 0.74 },
};

const result = matchScore(track, curator);
// {
//   score: 0.733,
//   subScores: { genre: 0.667, mood: 0.667, audio: 0.999 },
//   weights:   { genre: 0.55, mood: 0.25, audio: 0.2 },
//   reasons: [ "Shared genres: city pop, disco.", "Shared moods: nostalgic, warm.", "Very close audio profile." ]
// }

const ranked = rankCurators(track, [curator /* , ... */]); // best match first
```

## The model

| Type | Fields |
| --- | --- |
| `Track` | `id`, `genres[]`, `moods[]`, `audio?` |
| `Curator` | `id`, `genres[]`, `moods[]`, `audio?`, `openToAllGenres?` |
| `AudioFeatures` | `energy`, `danceability`, `acousticness`, `instrumentalness`, `valence` (each in `[0, 1]`) |

## Scoring

```
score = genreScore · w_genre  +  moodScore · w_mood  +  audioScore · w_audio
```

Weights are normalized to sum to 1, so any positive triple works. The default
split (`genre 0.55 / mood 0.25 / audio 0.20`) is an **illustrative** default, not a
tuned production value — pass your own via `matchScore(track, curator, { weights })`.

Each sub-score returns a value in `[0, 1]`:

- **Genre** — recall over the *track's* genres: how many of the track's genres does
  the curator cover? `openToAllGenres` forces this to 1.
- **Mood** — Jaccard similarity of the two mood-keyword sets.
- **Audio** — cosine similarity over a fixed 5-dimensional feature vector,
  rescaled from `[-1, 1]` to `[0, 1]`.

## Design decisions (the parts that matter)

These are the choices that separate a working matcher from a naive one. Each came
from a concrete failure mode in production.

### Why genre uses *recall*, not Jaccard

A curator who accepts ten genres should not be penalized when a track only touches
one of them — as long as that genre is one they accept. The relevant question is
asymmetric: *does this track fit inside the curator's lane?* So genre is scored as
recall over the **track's** genres (`covered / trackGenres`), not Jaccard over the
union. Jaccard here would systematically punish broad, generous curators, which is
exactly backwards.

### Why tempo is excluded from the audio vector

The audio vector deliberately omits tempo/BPM. Automatic BPM detection is
unreliable in practice — half-time and double-time errors are common (a 60 BPM
ballad gets read as 120 BPM). Feeding that into a distance metric injected large,
spurious gaps that flattened otherwise-strong matches. Removing tempo from scoring
removed a whole class of false negatives. Tempo can still appear in *display* copy;
it just must never re-enter the score. (See `reasons.ts` for the explanation/score
separation.)

### Why missing data is neutral (0.5), never a penalty

Lots of independent tracks have no reliable audio analysis, and some curators
declare no moods. Treating a *missing* signal as a *bad* signal would bury new or
under-analyzed artists. So whenever either side lacks audio, or either side lacks
moods, that factor returns a neutral `0.5` — it neither helps nor hurts. Absence of
evidence is not evidence of a poor fit.

### Why labels are normalized

`"City Pop"`, `"city pop "`, and `"CITY POP"` all collapse to one token before any
set operation, so casing and stray whitespace never silently break a match.

## API

| Export | Description |
| --- | --- |
| `matchScore(track, curator, options?)` | Full result: score, sub-scores, weights, reasons |
| `rankCurators(track, curators, options?)` | Curators sorted best-first |
| `genreScore / moodScore / audioScore` | The individual factor functions |
| `buildReasons(track, curator, subScores)` | Display-only match reasons |
| `DEFAULT_WEIGHTS`, `AUDIO_DIMENSIONS` | The default weight split and audio dimensions |

All inputs and outputs are fully typed; the build runs under `strict` plus
`noUncheckedIndexedAccess` and `verbatimModuleSyntax`.

## Further reading

A longer write-up of the three decisions above — and why each one came from a real
failure in production — is on DEV:
[Three decisions behind a music-to-curator matching score](https://dev.to/satoshi_and_claude/three-decisions-behind-a-music-to-curator-matching-score-4903).

## License

MIT © Satoshi Yamashita
