// Run the shipped rules without loading WebGL or writing a real player's save.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const sandbox = vm.createContext({
  historyBike: { midnight: { xp: 0 } },
  raceBook: { total: 0 },
  miniMode: {},
  Date,
});
for (const file of ["race-modes.js", "race-road.js", "race-career.js"]) {
  vm.runInContext(fs.readFileSync(__dirname + "/" + file, "utf8"), sandbox, {
    filename: file,
  });
}
const {
  modeFinish,
  creditRace,
  payDaily,
  todayRace,
  migrateXP,
  raceMedal,
  raceObstacles,
} = sandbox;
const mode = sandbox.miniMode;
const run = {
  start: 0,
  finish: 1000,
  d: 1000,
  completed: 0,
  gates: Array.from({ length: 8 }, (_, i) => ({
    d: (i + 1) * 110,
    lane: (i % 3) - 1,
  })),
  points: 3200,
  elapsed: 41,
  hits: 8,
  missed: 0,
  near: 0,
  collisions: 0,
  passes: 2,
  level: { density: 1 },
};
mode.id = "sprint";
mode.record = {};
assert.equal(migrateXP(30000), 7500);
assert.equal(migrateXP(100000), 30000);
assert.equal(creditRace(run, true, false).daily, 2000);
assert.equal(creditRace(run, true, false).daily, 0);
assert.equal(sandbox.raceBook.total, 8400);
assert.equal(mode.record.medal, 4);
assert.equal(payDaily({ ...run, near: 10 }, true), 1500);
mode.id = "downhill";
assert.equal(payDaily({ ...run, elapsed: 74 }, true), 7500);
assert.equal(payDaily(run, true), 0);
const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);
assert.equal(todayRace(tomorrow).daily.counts.join(","), "0,0,0");
mode.id = "elim";
mode.limit = 40;
const field = {
  ...run,
  d: 320,
  cut: 20,
  elapsed: 20,
  place: 2,
  opponents: [{ d: 350 }, { d: 270, model: { name: "Beat" } }],
};
assert.equal(modeFinish({ ...field, place: 3 }), "loss");
assert.equal(modeFinish(field), undefined);
assert.equal(field.opponents.length, 1);
assert.equal(modeFinish({ ...field, place: 1, elapsed: 40 }), "win");
mode.id = "delivery";
mode.limit = 68;
assert.equal(modeFinish({ ...run, index: 3, hits: 2 }), "loss");
assert.equal(modeFinish({ ...run, index: 3, hits: 3 }), "win");
mode.id = "endless";
mode.limit = Infinity;
assert.equal(modeFinish({ ...run, d: 90, missed: 2, collisions: 1 }), "loss");
assert.equal(raceMedal({ ...run, completed: 1400 }, false, true), 4);
mode.id = "rush";
mode.limit = 60;
raceObstacles(run);
assert.ok(run.road.length > 10 && run.road.every((a) => a.moving));
assert.equal(modeFinish({ ...run, elapsed: 60 }), "win");
assert.equal(raceMedal({ ...run, passes: 16 }, true, false), 4);
mode.id = "time";
raceObstacles(run);
assert.equal(run.road.length, 0);
assert.equal(run.cloudAt, Infinity);
console.log(
  "Midnight Racing: mode rules, medals, XP, one-time rewards and daily reset OK",
);
