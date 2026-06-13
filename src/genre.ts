import { normalizeLabels } from "./internal/normalize.js";
import type { Curator, Track } from "./types.js";

/**
 * Recall-based genre score: of the *track's* genres, how many does the curator cover?
 *
 *   score = |trackGenres ∩ curatorGenres| / |trackGenres|
 *
 * Why recall over the track (and not, say, Jaccard)?
 * We care whether THIS track fits inside the curator's lane — not whether the
 * curator's entire range is represented by one track. A curator who covers ten
 * genres should not be penalized for a track that only hits one of them, as long
 * as that track's genres are genres they accept. Recall over the track captures
 * that asymmetry; Jaccard would unfairly punish broad curators.
 *
 * Edge cases:
 * - `openToAllGenres` → 1 (the curator accepts anything).
 * - track has no declared genres → neutral 0.5 (cannot judge; do not penalize).
 */
export function genreScore(track: Track, curator: Curator): number {
  if (curator.openToAllGenres) return 1;

  const trackGenres = normalizeLabels(track.genres);
  if (trackGenres.length === 0) return 0.5;

  const curatorGenres = new Set(normalizeLabels(curator.genres));
  const covered = trackGenres.filter((genre) => curatorGenres.has(genre)).length;
  return covered / trackGenres.length;
}
