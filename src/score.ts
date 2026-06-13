import { audioScore } from "./audio.js";
import { genreScore } from "./genre.js";
import { moodScore } from "./mood.js";
import { buildReasons } from "./reasons.js";
import type { Curator, MatchResult, ScoreWeights, Track } from "./types.js";

/**
 * Illustrative default weights — NOT a tuned production configuration.
 * Pass your own `weights` to override.
 *
 * The split leans on genre as the primary signal of curator fit, treats mood as
 * a secondary signal, and uses audio as a tie-breaker rather than a driver,
 * because audio-analysis quality varies a lot by provider and by track.
 */
export const DEFAULT_WEIGHTS: ScoreWeights = {
  genre: 0.55,
  mood: 0.25,
  audio: 0.2,
};

export interface MatchOptions {
  /** Partial override of the default weights. Missing keys keep their defaults. */
  weights?: Partial<ScoreWeights>;
}

/**
 * Compute a weighted multi-factor match between a track and a curator.
 *
 * Returns the final score, the three sub-scores, the normalized weights, and
 * human-readable reasons.
 */
export function matchScore(
  track: Track,
  curator: Curator,
  options: MatchOptions = {},
): MatchResult {
  const weights = normalizeWeights({ ...DEFAULT_WEIGHTS, ...options.weights });

  const subScores = {
    genre: genreScore(track, curator),
    mood: moodScore(track, curator),
    audio: audioScore(track, curator),
  };

  const score =
    subScores.genre * weights.genre +
    subScores.mood * weights.mood +
    subScores.audio * weights.audio;

  return {
    score: round(score),
    subScores: {
      genre: round(subScores.genre),
      mood: round(subScores.mood),
      audio: round(subScores.audio),
    },
    weights,
    reasons: buildReasons(track, curator, subScores),
  };
}

/** Rank curators for a given track, best match first. Stable for equal scores. */
export function rankCurators(
  track: Track,
  curators: readonly Curator[],
  options: MatchOptions = {},
): Array<{ curator: Curator; result: MatchResult }> {
  return curators
    .map((curator) => ({ curator, result: matchScore(track, curator, options) }))
    .sort((a, b) => b.result.score - a.result.score);
}

/** Scale weights so they sum to 1. Falls back to defaults if the total is non-positive. */
function normalizeWeights(weights: ScoreWeights): ScoreWeights {
  const total = weights.genre + weights.mood + weights.audio;
  if (total <= 0) return { ...DEFAULT_WEIGHTS };
  return {
    genre: weights.genre / total,
    mood: weights.mood / total,
    audio: weights.audio / total,
  };
}

function round(value: number): number {
  return Math.round(value * 1000) / 1000;
}
