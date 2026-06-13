import { rankCurators } from "../src/index.js";
import { curators, track } from "./sample-data.js";

const ranked = rankCurators(track, curators);

console.log(`Ranking curators for "${track.id}":\n`);

for (const { curator, result } of ranked) {
  console.log(`  ${curator.id} — score ${result.score}`);
  console.log(
    `    genre ${result.subScores.genre}  mood ${result.subScores.mood}  audio ${result.subScores.audio}`,
  );
  for (const reason of result.reasons) {
    console.log(`    • ${reason}`);
  }
  console.log();
}
