/**
 * A genre label, e.g. "city pop", "lo-fi house".
 * Compared case-insensitively after trimming.
 */
export type Genre = string;

/**
 * A mood keyword, e.g. "melancholic", "energetic".
 * Compared case-insensitively after trimming.
 */
export type Mood = string;

/**
 * Normalized audio features, each expected in the range [0, 1].
 *
 * These mirror the dimensions exposed by common audio-analysis providers
 * (Spotify-style features), and intentionally EXCLUDE tempo/BPM — see the
 * README section "Why tempo is excluded from scoring".
 */
export interface AudioFeatures {
  energy: number;
  danceability: number;
  acousticness: number;
  instrumentalness: number;
  valence: number;
}

/** The fixed set of dimensions used to build the audio similarity vector. */
export const AUDIO_DIMENSIONS = [
  "energy",
  "danceability",
  "acousticness",
  "instrumentalness",
  "valence",
] as const;

export type AudioDimension = (typeof AUDIO_DIMENSIONS)[number];

/** The item being pitched (a music track). */
export interface Track {
  id: string;
  genres: Genre[];
  moods: Mood[];
  /** Optional — many tracks lack reliable audio analysis. */
  audio?: AudioFeatures | null;
}

/** The recipient evaluating the pitch (a curator, playlist editor, DJ, scout). */
export interface Curator {
  id: string;
  genres: Genre[];
  moods: Mood[];
  audio?: AudioFeatures | null;
  /** When true, the curator accepts any genre, so the genre sub-score is forced to 1. */
  openToAllGenres?: boolean;
}

/** Relative importance of each factor. Need not sum to 1 — they are normalized internally. */
export interface ScoreWeights {
  genre: number;
  mood: number;
  audio: number;
}

/** Individual factor scores, each in [0, 1]. */
export interface SubScores {
  genre: number;
  mood: number;
  audio: number;
}

export interface MatchResult {
  /** Final weighted score in [0, 1]. */
  score: number;
  /** The three factor scores, each in [0, 1]. */
  subScores: SubScores;
  /** The weights actually applied, after normalization to sum to 1. */
  weights: ScoreWeights;
  /** Short, human-readable reasons. For display only — never fed back into the score. */
  reasons: string[];
}
