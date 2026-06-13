import type { Curator, Track } from "../src/index.js";

export const track: Track = {
  id: "track_neon_drive",
  genres: ["city pop", "future funk", "disco"],
  moods: ["nostalgic", "warm", "uplifting"],
  audio: {
    energy: 0.72,
    danceability: 0.81,
    acousticness: 0.12,
    instrumentalness: 0.34,
    valence: 0.77,
  },
};

export const curators: Curator[] = [
  {
    id: "curator_citypop_tokyo",
    genres: ["city pop", "j-pop", "disco"],
    moods: ["nostalgic", "warm"],
    audio: {
      energy: 0.68,
      danceability: 0.79,
      acousticness: 0.18,
      instrumentalness: 0.3,
      valence: 0.74,
    },
  },
  {
    id: "curator_lofi_beats",
    genres: ["lo-fi", "chillhop"],
    moods: ["calm", "mellow"],
    audio: {
      energy: 0.3,
      danceability: 0.5,
      acousticness: 0.6,
      instrumentalness: 0.8,
      valence: 0.4,
    },
  },
  {
    id: "curator_open_minded",
    genres: [],
    moods: ["uplifting"],
    openToAllGenres: true,
    audio: null,
  },
];
