import { normalizeLabels } from "./internal/normalize.js";
import type { Curator, Track } from "./types.js";

/**
 * Mood score via Jaccard similarity of mood-keyword sets:
 *
 *   score = |A ∩ B| / |A ∪ B|
 *
 * Mood is symmetric (unlike genre): a shared vocabulary of feeling words is a
 * mutual signal, so Jaccard — which rewards overlap relative to the combined
 * vocabulary — is the natural fit.
 *
 * If either side declares no moods → neutral 0.5 (cannot judge; do not penalize).
 */
export function moodScore(track: Track, curator: Curator): number {
  const trackMoods = normalizeLabels(track.moods);
  const curatorMoods = normalizeLabels(curator.moods);
  if (trackMoods.length === 0 || curatorMoods.length === 0) return 0.5;

  const curatorSet = new Set(curatorMoods);
  const intersection = trackMoods.filter((mood) => curatorSet.has(mood)).length;
  const union = new Set([...trackMoods, ...curatorMoods]).size;
  return union === 0 ? 0.5 : intersection / union;
}
