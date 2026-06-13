import { AUDIO_DIMENSIONS } from "./types.js";
import type { Curator, Track } from "./types.js";

/**
 * Audio score via cosine similarity over a fixed 5-dimensional feature vector:
 * (energy, danceability, acousticness, instrumentalness, valence).
 *
 * Cosine similarity ∈ [-1, 1] is rescaled to [0, 1] via (cos + 1) / 2 so it can
 * be combined with the other [0, 1] sub-scores.
 *
 * Tempo / BPM is deliberately NOT part of this vector. See the README section
 * "Why tempo is excluded from scoring": automatic BPM detection is unreliable
 * (half/double-time errors — e.g. a 60 BPM ballad misread as 120 BPM), which
 * injected large, spurious distances and flattened otherwise-good matches.
 *
 * If either side lacks audio data → neutral 0.5. A missing analysis should not
 * count against a track; absence of a signal is not evidence of a poor fit.
 */
export function audioScore(track: Track, curator: Curator): number {
  const a = track.audio;
  const b = curator.audio;
  if (!a || !b) return 0.5;

  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (const dimension of AUDIO_DIMENSIONS) {
    const x = a[dimension];
    const y = b[dimension];
    dot += x * y;
    magA += x * x;
    magB += y * y;
  }

  if (magA === 0 || magB === 0) return 0.5;

  const cosine = dot / (Math.sqrt(magA) * Math.sqrt(magB));
  // Clamp to guard against floating-point drift just outside [-1, 1].
  const clamped = Math.max(-1, Math.min(1, cosine));
  return (clamped + 1) / 2;
}
