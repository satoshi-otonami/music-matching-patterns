export { AUDIO_DIMENSIONS } from "./types.js";
export type {
  AudioDimension,
  AudioFeatures,
  Curator,
  Genre,
  MatchResult,
  Mood,
  ScoreWeights,
  SubScores,
  Track,
} from "./types.js";

export { genreScore } from "./genre.js";
export { moodScore } from "./mood.js";
export { audioScore } from "./audio.js";
export { buildReasons } from "./reasons.js";
export { DEFAULT_WEIGHTS, matchScore, rankCurators } from "./score.js";
export type { MatchOptions } from "./score.js";
