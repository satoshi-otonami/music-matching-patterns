import assert from "node:assert/strict";
import { test } from "node:test";

import {
  DEFAULT_WEIGHTS,
  audioScore,
  genreScore,
  matchScore,
  moodScore,
  rankCurators,
} from "../src/index.js";
import type { Curator, Track } from "../src/index.js";

const baseTrack: Track = {
  id: "t1",
  genres: ["city pop", "disco"],
  moods: ["warm", "nostalgic"],
  audio: {
    energy: 0.7,
    danceability: 0.8,
    acousticness: 0.1,
    instrumentalness: 0.3,
    valence: 0.75,
  },
};

const sameAudio = { ...baseTrack.audio } as NonNullable<Track["audio"]>;

test("genre score is recall over the track's genres", () => {
  const curator: Curator = { id: "c", genres: ["city pop"], moods: [] };
  // 1 of the track's 2 genres covered → 0.5
  assert.equal(genreScore(baseTrack, curator), 0.5);
});

test("openToAllGenres forces genre score to 1", () => {
  const curator: Curator = { id: "c", genres: [], moods: [], openToAllGenres: true };
  assert.equal(genreScore(baseTrack, curator), 1);
});

test("genre matching is case-insensitive and trimmed", () => {
  const curator: Curator = { id: "c", genres: [" CITY POP ", "Disco"], moods: [] };
  assert.equal(genreScore(baseTrack, curator), 1);
});

test("a track with no genres yields neutral 0.5", () => {
  const track: Track = { ...baseTrack, genres: [] };
  const curator: Curator = { id: "c", genres: ["city pop"], moods: [] };
  assert.equal(genreScore(track, curator), 0.5);
});

test("mood score is Jaccard similarity", () => {
  const curator: Curator = { id: "c", genres: [], moods: ["warm", "calm"] };
  // intersection {warm} = 1, union {warm, nostalgic, calm} = 3 → 1/3
  assert.ok(Math.abs(moodScore(baseTrack, curator) - 1 / 3) < 1e-9);
});

test("missing moods on either side yields neutral 0.5", () => {
  const curator: Curator = { id: "c", genres: [], moods: [] };
  assert.equal(moodScore(baseTrack, curator), 0.5);
});

test("missing audio on either side yields neutral 0.5", () => {
  const curator: Curator = { id: "c", genres: [], moods: [], audio: null };
  assert.equal(audioScore(baseTrack, curator), 0.5);
});

test("identical audio vectors score 1", () => {
  const curator: Curator = { id: "c", genres: [], moods: [], audio: sameAudio };
  assert.equal(audioScore(baseTrack, curator), 1);
});

test("audio score always stays within [0, 1]", () => {
  const curator: Curator = {
    id: "c",
    genres: [],
    moods: [],
    audio: { energy: 0, danceability: 0, acousticness: 1, instrumentalness: 1, valence: 0 },
  };
  const score = audioScore(baseTrack, curator);
  assert.ok(score >= 0 && score <= 1);
});

test("default weights sum to 1", () => {
  const total = DEFAULT_WEIGHTS.genre + DEFAULT_WEIGHTS.mood + DEFAULT_WEIGHTS.audio;
  assert.ok(Math.abs(total - 1) < 1e-9);
});

test("a perfect match on all three factors scores 1", () => {
  const curator: Curator = {
    id: "c",
    genres: ["city pop", "disco"],
    moods: ["warm", "nostalgic"],
    audio: sameAudio,
  };
  const result = matchScore(baseTrack, curator);
  assert.equal(result.score, 1);
  assert.equal(result.subScores.genre, 1);
  assert.equal(result.subScores.mood, 1);
  assert.equal(result.subScores.audio, 1);
});

test("custom weights are normalized to sum to 1", () => {
  const curator: Curator = { id: "c", genres: ["city pop", "disco"], moods: [] };
  const result = matchScore(baseTrack, curator, { weights: { genre: 2, mood: 0, audio: 0 } });
  assert.equal(result.weights.genre, 1);
  assert.equal(result.weights.mood, 0);
  assert.equal(result.weights.audio, 0);
});

test("rankCurators sorts the best match first", () => {
  const curators: Curator[] = [
    { id: "weak", genres: ["techno"], moods: [], audio: null },
    { id: "strong", genres: ["city pop", "disco"], moods: ["warm", "nostalgic"], audio: sameAudio },
  ];
  const ranked = rankCurators(baseTrack, curators);
  assert.equal(ranked[0]?.curator.id, "strong");
});

test("every result score lands within [0, 1]", () => {
  const curators: Curator[] = [
    { id: "a", genres: ["techno"], moods: ["dark"], audio: null },
    { id: "b", genres: [], moods: [], openToAllGenres: true },
  ];
  for (const { result } of rankCurators(baseTrack, curators)) {
    assert.ok(result.score >= 0 && result.score <= 1);
  }
});
