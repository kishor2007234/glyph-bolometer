"use strict";

const assert = require("assert");
global.localStorage = {
  getItem: () => null,
  setItem: () => {}
};

const core = require("../game-core.js");
const fs = require("fs");
const gameSource = fs.readFileSync("game.js", "utf8");

assert.strictEqual(core.loadProgress().highestUnlocked, 1);
const progress = { highestUnlocked: 1, completed: [] };
core.completeLevel(progress, 1);
assert.strictEqual(progress.highestUnlocked, 2);
assert.deepStrictEqual(progress.completed, [1]);
core.completeLevel(progress, 1);
assert.strictEqual(progress.highestUnlocked, 2);
assert.deepStrictEqual(progress.completed, [1]);
core.completeLevel(progress, 3);
assert.strictEqual(progress.highestUnlocked, 4);
console.log("core progression tests passed");

for (let level = 1; level <= 5; level++) {
  assert(gameSource.includes(`${level}: {`), `level ${level} configuration missing`);
}
assert(gameSource.includes("checkPuzzleVictory"));
assert(gameSource.includes("FINAL VICTORY"));
assert(gameSource.includes("STORAGE_KEY"));
console.log("five-level integration checks passed");
