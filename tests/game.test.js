"use strict";

const assert = require("assert");
global.localStorage = {
  getItem: () => null,
  setItem: () => {}
};

const core = require("../game-core.js");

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
