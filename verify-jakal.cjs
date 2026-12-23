const fs = require("fs"),
  assert = require("node:assert/strict");
const {
  roadsNorth,
  roadProfile,
  sampleRoad,
  roadGap,
  roadWidth,
  projectOldStop,
  compactJakal,
  campusZ,
  ridge,
} = new Function(
  "JAKAL_DATA",
  fs.readFileSync("jakal.js", "utf8") +
    "\n" +
    fs.readFileSync("corridor.js", "utf8") +
    "\nreturn {roadsNorth,roadProfile,sampleRoad,roadGap,roadWidth,projectOldStop,compactJakal,campusZ,ridge}",
)(require("./jakal.json"));
for (const [i, goal] of [
  [1, 3065],
  [2, 3125],
]) {
  const path = roadProfile(roadsNorth[0].concat(roadsNorth[i].slice(1)));
  const length = path.at(-1)[2];
  assert.ok(Math.abs(length - goal) < goal * 0.012);
  assert.deepEqual(roadsNorth[0].at(-1), roadsNorth[i][0]);
  assert.deepEqual(sampleRoad(path, 0), [52, -154]);
  assert.deepEqual(sampleRoad(path, length), roadsNorth[i].at(-1));
  console.log(i === 1 ? "Gardu" : "Tlogo", Math.round(length), "m");
}

assert.deepEqual(compactJakal(0, -154), [52, -154]);
assert.deepEqual(compactJakal(782, -1642), [302, campusZ]);
const campusDistance = roadProfile(roadsNorth[0]).find(
  ([, z]) => z <= campusZ,
)[2];
assert.ok(Math.abs(campusDistance - 687) < 3);
console.log("UII", Math.round(campusDistance), "m");
for (let z = -171; z >= campusZ; z--) {
  for (const lane of [-3.12, 0, 3.12])
    assert.ok(
      roadGap(ridge(z) + lane, z) < roadWidth(z),
      "Sprint lane outside road at " + z,
    );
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
