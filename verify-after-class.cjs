// Exercise the same fixed-step rules as the browser, without a WebGL context.
const fs = require("node:fs"),
  vm = require("node:vm"),
  assert = require("node:assert/strict");
async function verifyAfterClass() {
  const T = await import("three");
  const read = (f) => fs.readFileSync(__dirname + "/" + f, "utf8");
  const noop = () => {};
  const elements = new Map();
  const sandbox = vm.createContext({
    T,
    clubPlays: [[], []],
    clamp: (x, l, h) => Math.max(l, Math.min(x, h), l),
    W: 390,
    H: 844,
    window: { addEventListener: noop },
    savedLook: {},
    sportsSave: {
      best: {},
      kit: {},
      owned: [],
      played: 0,
      perfect: 0,
      wins: 0,
    },
    raceBook: { total: 0 },
    sportMesh: () => new T.Mesh(),
    createTraveler: () => Object.assign(() => {}, { dispose: noop }),
    $: (id) => {
      if (!elements.has(id))
        elements.set(id, {
          firstChild: { style: {} },
          lastChild: { style: {} },
        });
      return elements.get(id);
    },
    ac: null,
    bikeTone: noop,
    pointsText: String,
    saveBike: () => true,
    clubMenu: noop,
    balancePts: () => 0,
    quitCourt: noop,
    sportFromWorld: false,
  });
  for (const file of [
    "sports-play.js",
    "sports-shop.js",
    "badminton.js",
    "basketball.js",
  ])
    vm.runInContext(read(file), sandbox, { filename: file });
  assert.equal(sandbox.clubPlays.flat().length, 9);
  function play(mode, hoop, active, hz = 30) {
    const a = {
      mode,
      g: { hoop },
      scene: new T.Scene(),
      camera: new T.PerspectiveCamera(),
      orb: new T.Group(),
      net: new T.Group(),
      clock: 0,
    };
    mode.start(a);
    const dt = 1 / hz;
    for (let i = 0; i < hz * 360 && !a.done; i++) {
      if (hoop) {
        const b = a.basket;
        if (!b.ai && b.phase === "ready") a.key(" ");
        else if (
          !b.ai &&
          b.phase === "hold" &&
          parseFloat(sandbox.$("sportMeter").lastChild.style.left) / 100 >=
            (active ? b.goal - 0.01 : 0.1)
        )
          a.keyEnd(" ");
      } else if (a.ready) a.key(" ");
      else if (
        active &&
        a.flight?.inbound &&
        Math.abs(a.flight.duration - a.flight.elapsed - 0.075) < dt &&
        a.bad.rally < 21
      ) {
        const dir = mode.id === "smash" ? [-1, 0, 1, 1, -1][a.bad.tries] : 0;
        a.release(dir * 50, 0, 0.3);
      }
      a.clock += dt;
      sandbox.sportTick(a, dt);
    }
    assert.ok(a.done, mode.id);
    const total = sandbox.raceBook.total;
    assert.ok(Number.isFinite(total));
    sandbox.sportResult(a, true, "", 999, 999);
    assert.equal(total, sandbox.raceBook.total);
    a.dispose();
    return a;
  }
  for (const [index, games] of sandbox.clubPlays.entries())
    for (const mode of games) {
      const a = play(mode, !!index, true);
      if (index) assert.ok(a.basket.made >= 4, mode.id);
      else
        assert.ok(
          mode.id === "rally" ? a.bad.rally >= 20 : a.bad.you >= 5,
          mode.id,
        );
    }
  assert.equal(play(sandbox.clubPlays[0][0], false, false).bad.cpu, 7);
  assert.equal(play(sandbox.clubPlays[1][0], true, false).basket.made, 0);
  assert.equal(sandbox.sportsSave.played, 11);
  assert.ok(sandbox.sportsSave.day.hoop && sandbox.sportsSave.day.bird);
  const edan = read("edan.js");
  vm.runInContext(
    edan.slice(
      edan.indexOf("let brakingSince"),
      edan.indexOf("function drive(dt)"),
    ),
    sandbox,
  );
  for (const hz of [20, 30, 60]) {
    let sum = 0;
    for (let i = 0; i < hz; i++) sum += sandbox.manualTurn(0.8, 1 / hz) / hz;
    assert.ok(Math.abs(sum - 0.738462) < 0.00001);
    assert.equal(sandbox.manualTurn(0, 1 / hz), 0);
  }
  assert.ok(!sandbox.manualAxis(4));
  console.log(
    "After Class: nine modes, losses, daily bonuses, single settlement and neutral steering OK",
  );
}
verifyAfterClass().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
