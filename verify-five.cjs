const fs = require("node:fs"),
  assert = require("node:assert/strict");
const five = new Function(
  "clamp",
  fs.readFileSync("five-rules.js", "utf8") + ";return fiveRules",
)((x, a, b) => Math.max(a, Math.min(x, b)));
const step = (g, frames) => {
  for (let i = 0; i < frames; i++) g.step(1 / 60);
};
const team = five([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
step(team, 160);
team.input(0, [0, -1, 4]);
step(team, 20);
assert.ok(team.state().man[0].z > -4);
team.input(0, [1, 0, 2]);
team.input(0, [0, 0, 0]);
step(team, 57);
assert.notEqual(team.state().owner, 0);
assert.equal(new Set(team.state().ids).size, 10);
team.drop([0, 1]);
assert.equal(team.state().ids[2], -1);
const timed = five([0, 1]);
step(timed, 1135);
assert.equal(timed.state().owner, 1);
const solo = five([0]);
step(solo, 160);
solo.input(0, [0, 0, 2]);
solo.input(0, [0, 0, 0]);
step(solo, 60);
assert.equal(solo.state().owner, solo.state().ids[0]);
assert.notEqual(solo.state().owner, 0);
for (let i = 0; i < 12; i++) {
  const g = five([]);
  step(g, 60 * 210);
  const s = g.state();
  assert(s.over);
  assert(s.score[0] !== s.score[1]);
  assert(s.man.every((p) => Math.abs(p.x) <= 6.86 && Math.abs(p.z) <= 11.4));
  assert(s.score.some((v) => v > 0));
}
console.log("5v5: sprint, 10 seats, handoff, shot clock, AI finish OK");
