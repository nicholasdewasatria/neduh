const fs = require("fs"),
  assert = require("node:assert/strict");
const {
  roadsNorth,
  roadProfile,
  sampleRoad,
  roadGap,
  roadWidth,
  projectOldStop,
} = new Function(
  "JAKAL_DATA",
  fs.readFileSync("jakal.js", "utf8") +
    "\n" +
    fs.readFileSync("corridor.js", "utf8") +
    "\nreturn {roadsNorth,roadProfile,sampleRoad,roadGap,roadWidth,projectOldStop}",
)(require("./jakal.json"));
for (const [i, goal] of [
  [1, 3090],
  [2, 3150],
]) {
  const path = roadProfile(roadsNorth[0].concat(roadsNorth[i].slice(1)));
  const length = path.at(-1)[2];
  assert.ok(Math.abs(length - goal) < goal * 0.012);
  assert.deepEqual(roadsNorth[0].at(-1), roadsNorth[i][0]);
  assert.deepEqual(sampleRoad(path, 0), [0, -154]);
  assert.deepEqual(sampleRoad(path, length), roadsNorth[i].at(-1));
  console.log(i === 1 ? "Gardu" : "Tlogo", Math.round(length), "m");
}

for (const road of roadsNorth) {
  for (const [x, z] of roadProfile(road)) {
    assert.ok(roadGap(x, z) < 1, "Road raster missing at " + [x, z]);
  }
}
for (const z of [
  -166, -324, -506, -548, -578, -600, -738, -996, -1400, -1596, -2140, -2234,
]) {
  const [x, v] = projectOldStop(z);
  assert.ok(roadGap(x, v) < roadWidth(v), "Unreachable saved position at " + z);
}
console.log("Road raster and migrated stops OK");
