import { normalizeLabels } from "./internal/normalize.js";
import type { Curator, SubScores, Track } from "./types.js";

/**
 * Build short, human-readable reasons for a match.
 *
 * These are for display only — they explain the score, they never change it.
 * (Note the deliberate separation: a product may show tempo/BPM in copy here,
 * but tempo still must not enter the audio sub-score. Keep explanation and
 * scoring decoupled.)
 */
export function buildReasons(track: Track, curator: Curator, sub: SubScores): string[] {
  const reasons: string[] = [];

  if (curator.openToAllGenres) {
    reasons.push("Curator is open to all genres.");
  } else {
    const sharedGenres = sharedLabels(track.genres, curator.genres);
    if (sharedGenres.length > 0) {
      reasons.push(`Shared genres: ${sharedGenres.join(", ")}.`);
    } else if (track.genres.length === 0) {
      reasons.push("Track has no declared genres; genre fit is neutral.");
    } else {
      reasons.push("No overlapping genres.");
    }
  }

  const sharedMoods = sharedLabels(track.moods, curator.moods);
  if (sharedMoods.length > 0) {
    reasons.push(`Shared moods: ${sharedMoods.join(", ")}.`);
  }

  if (!track.audio || !curator.audio) {
    reasons.push("Audio profile unavailable; audio fit is neutral (not penalized).");
  } else if (sub.audio >= 0.85) {
    reasons.push("Very close audio profile.");
  } else if (sub.audio >= 0.7) {
    reasons.push("Similar audio profile.");
  }

  return reasons;
}

function sharedLabels(a: readonly string[], b: readonly string[]): string[] {
  const setB = new Set(normalizeLabels(b));
  return normalizeLabels(a).filter((label) => setB.has(label));
}
