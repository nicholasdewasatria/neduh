const fs = require("fs"),
  assert = require("node:assert/strict");
const { roadsNorth, roadProfile, sampleRoad } = new Function(
  "JAKAL_DATA",
  fs.readFileSync("jakal.js", "utf8") +
    ";return {roadsNorth,roadProfile,sampleRoad}",
)(require("./jakal.json"));
for (const [i, goal] of [
  [1, 4111],
  [2, 4163],
]) {
  const path = roadProfile(roadsNorth[0].concat(roadsNorth[i].slice(1)));
  const length = path.at(-1)[2];
  assert.ok(Math.abs(length - goal) < goal * 0.012);
  assert.deepEqual(roadsNorth[0].at(-1), roadsNorth[i][0]);
  assert.deepEqual(sampleRoad(path, 0), [0, -154]);
  assert.deepEqual(sampleRoad(path, length), roadsNorth[i].at(-1));
  console.log(i === 1 ? "Gardu" : "Tlogo", Math.round(length), "m");
}
