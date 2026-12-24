function sportMesh(a, geometry, color, parent = a.scene) {
  const mesh = new T.Mesh(geometry, new T.MeshBasicMaterial({ color }));
  parent.add(mesh);
  return mesh;
}
function courtArc(x, y, z, r, span, color, thick = 0.052) {
  const n = Math.ceil(span * r * 3) + 10;
  for (let j = 0; j < n; j++) {
    const b = ((j + 0.5) * span) / n + (Math.PI - span) / 2;
    box(
      x + Math.cos(b) * r,
      y,
      z + Math.sin(b) * r,
      thick,
      0.018,
      (r * span) / n + 0.018,
      color,
    );
    data.at(-1)[7] = -b;
  }
}
function courtBall(a) {
  const group = new T.Group();
  a.scene.add(group);
  if (a.g.hoop) {
    const ball = sportMesh(
      a,
      new T.SphereGeometry(0.188, 16, 12),
      sportsSave.kit.ball || 0xff812d,
      group,
    );
    for (let i = 0; i < 3; i++) {
      const seam = sportMesh(
        a,
        new T.TorusGeometry(0.189, 0.009, 4, 22),
        0x612531,
        ball,
      );
      seam.rotation.set(
        i === 1 ? Math.PI / 2 : 0,
        i === 2 ? Math.PI / 2 : 0,
        0,
      );
    }
  } else {
    sportMesh(a, new T.SphereGeometry(0.085, 9, 6), 0xffcf46, group);
    sportMesh(
      a,
      new T.CylinderGeometry(0.12, 0.054, 0.18, 8),
      0xfff9df,
      group,
    ).position.y = 0.136;
  }
  a.orb = group;
}
function buildCourt(a) {
  const hoop = a.g.hoop,
    c = hoop ? 0xe57b51 : 0x1baf93,
    wall = hoop ? 0x1d3251 : 0x194966;
  box(0, -0.24, 0, 40, 0.19, 44, 0x142639);
  box(0, -0.09, 0, hoop ? 15 : 9, 0.08, 16, hoop ? 0x255073 : 0x12524f);
  if (hoop) {
    box(0, -0.02, -4.2, 4.45, 0.022, 5.56, 0xbb513e);
    for (const s of [-1, 1]) {
      box(s * 2.22, 0.003, -4.2, 0.06, 0.015, 5.6, cream);
      box(s * 6.65, 0.003, -4.2, 0.06, 0.015, 5.6, cream);
    }
    box(0, 0.003, -1.4, 4.5, 0.018, 0.06, cream);
    courtArc(0, 0.004, -1.4, 1.8, Math.PI * 2, cream);
    courtArc(0, 0.004, -5.8, 6.68, Math.PI, cream);
    box(0, 0, -7.3, 0.32, 4.1, 0.3, slate);
    box(0, 3.46, -6.8, 0.23, 0.23, 0.88, slate);
    box(0, 2.86, -6.28, 2.36, 1.48, 0.12, 0xc9e5dd);
    for (const s of [-1, 1]) {
      box(s * 0.46, 3.05, -6.2, 0.062, 0.7, 0.04, 0xbf4434);
      box(0, 3.4 + 0.35 * s, -6.2, 0.99, 0.06, 0.04, 0xbf4434);
    }
    box(0, 3.02, -6.14, 0.17, 0.06, 0.3, 0xff521e);
    courtArc(0, 3.05, -5.8, 0.342, Math.PI * 2, 0xff5919, 0.05);
    batch(a.scene);
    for (let i = 0; i < 10; i++)
      box(
        0.302 * Math.cos(i * 0.628),
        -0.41,
        0.302 * Math.sin(i * 0.628),
        0.024,
        0.41,
        0.024,
        white,
      );
    for (let k = 1; k < 4; k++)
      courtArc(0, -0.12 * k, 0, 0.3, Math.PI * 2, cream, 0.021);
    a.net = batch(a.scene);
    a.net.position.set(0, 3.04, -5.8);
  } else {
    for (const s of [-1, 1]) {
      box(0, -0.014, 3.35 * s, 6.1, 0.014, 6.64, 0x128970);
      for (const x of [2.59, 3.05])
        box(x * s, 0.002, 0, 0.045, 0.014, 13.4, white);
      for (const z of [1.98, 5.93, 6.7])
        box(0, 0.002, z * s, 6.12, 0.014, 0.045, white);
      box(0, 0.002, 4.33 * s, 0.04, 0.014, 4.74, white);
      box(s * 3.19, 0, 0, 0.092, 1.59, 0.1, gold);
    }
    box(0, 1.49, 0, 6.36, 0.062, 0.05, white);
    for (let i = -19; i <= 19; i++)
      box(i * 0.16, 0.84, 0, 0.012, 0.65, 0.015, 0x17364c);
    for (let i = 0; i < 6; i++)
      box(0, 0.84 + i * 0.11, 0, 6.35, 0.019, 0.019, 0x17364c);
  }
  box(0, 0.001, -7.08, 14.55, 0.015, 0.05, cream);
  const side = hoop ? 8 : 5.2;
  for (const s of [-1, 1]) {
    for (let j = -2; j <= 2; j++) {
      const x = side * s,
        z = j * 4;
      box(x, 0, z, 0.19, 6, 0.19, slate);
      box(x, 5.4, z, 0.4, 0.17, 2.6, lamp);
      box(x, 0, z, 1.35, 0.24, 3.3, 0x263953);
      box(x, 0.36, z, 0.65, 0.14, 2.95, 0xac673e);
      if (j < 1) {
        clubFan(x - s * 0.4, 0.22, z, j === 0 ? 0xe8804a : 0x6b87df);
        clubFan(x - s * 0.4, 0.22, z + 0.9, 0x9c5891);
      }
      box(x, 0.52, z - 1.17, 0.38, 0.41, 0.69, ink);
      box(x, 0.68, z - 1.17, 0.39, 0.046, 0.68, c);
      box(x - s * 0.48, 0.23, z - 0.72, 0.12, 0.37, 0.12, 0x66bade);
    }
  }
  for (let i = -4; i <= 4; i++) {
    const x = i * 1.65;
    box(x, 0, -8.64, 1.62, hoop ? 1 : 6, 0.18, wall);
    if (!hoop) {
      box(x, 2.5, -8.52, 1.42, 2.36, 0.08, 0x142649);
      for (let j = 0; j < 5; j++)
        box(x, 2.63 + j * 0.43, -8.46, 1.5, 0.06, 0.12, 0x37597a);
      box(x, 5.3, -8.37, 1.39, 0.14, 0.25, lamp);
    } else {
      box(x, 0, -8.54, 0.071, 4.35, 0.072, 0x172439);
      box(x, 4.3, -8.54, 1.67, 0.07, 0.07, 0x62708b);
    }
    if (Math.abs(i) === 2) clubFan(x, 0.01, -7.57, i < 0 ? 0xecd04f : 0x3aaf97);
  }
  box(0, 1.78, -8.34, 15, 0.11, 0.14, c);
  if (hoop) {
    for (let j = 0; j < 17; j++)
      box(0, 1.02 + j * 0.19, -8.54, 14, 0.021, 0.02, 0x303e60);
    for (let j = -6; j <= 6; j++) {
      const x = j * 3.5,
        h = 4 + Math.abs(Math.sin(j * 87)) * 12;
      box(x, 0, -22, 3.42, h, 6, 0x172645);
      for (let k = 0; k < h - 1; k += 2)
        for (const s of [-1, 1])
          box(
            x + s * 0.76,
            k + 0.4,
            -18.96,
            1.16,
            0.46,
            0.05,
            (j + k) % 3 ? 0x4165a0 : gold,
          );
      box(x, 0, -11, 0.47, 4, 0.4, 0x422f38);
      for (let k = 0; k < 3; k++)
        box(
          x + Math.sin(j + k),
          3 + k * 0.86,
          -11,
          4 - k,
          0.9,
          3 - k * 0.54,
          k === 2 ? 0x347258 : 0x1f564b,
        );
    }
    for (const s of [-1, 1]) {
      box(4.25 * s, 0.01, -8, 0.11, 7.6, 0.11, slate);
      box(4.25 * s, 7.4, -8, 2.16, 0.36, 0.4, white);
      for (let i = 0; i < 4; i++)
        box(4.25 * s, 0.018, -5.5 + i * 2, 1.05, 0.022, 0.038, 0xa3d1e2);
    }
  } else {
    for (let j = -3; j <= 2; j++) {
      const z = j * 2.8;
      box(0, 6.08, z, 11, 0.16, 0.22, 0x3e536a);
      for (const s of [-1, 1]) {
        box(s * 2.8, 5.96, z, 2.24, 0.085, 0.135, 0xffefae);
        box(s * 3.45, 6.13, z, 0.094, 0.127, 2.85, 0x304068);
      }
    }
    box(0, 6.32, -1, 13, 0.14, 17, 0x202e4c);
    for (const x of [-3.75, 3.75]) {
      box(x, 4.03, -8.26, 1.18, 1.18, 0.18, ink);
      for (let j = -2; j <= 2; j++)
        box(x + 0.22 * j, 4.04, -8.13, 0.04, 1.12, 0.056, 0x74919b);
    }
  }
  batch(a.scene);
  const board = clubLabel(a.scene, a.g.name.toUpperCase(), 4.62, 0.81);
  board.position.set(0, hoop ? 5.25 : 3.79, -8.28);
  if (hoop) {
    for (let i = 0; i < 90; i++)
      box(
        Math.random() * 16 - 8,
        Math.random() * 4,
        Math.random() * 16 - 8,
        0.012,
        0.18,
        0.011,
        0x829bbb,
      );
    a.rain = batch(a.scene);
    for (let i = 1; i < 3; i++) {
      const layer = a.rain.clone(false);
      layer.position.y = i * 4;
      a.rain.add(layer);
    }
  }
  if (!hoop) {
    a.fans = [-3.75, 3.75].map((x) => {
      box(0, -0.036, 0, 0.94, 0.072, 0.065, 0x7995a1);
      box(0, -0.47, 0, 0.072, 0.94, 0.065, 0x7995a1);
      const blades = batch(a.scene);
      blades.position.set(x, 4.62, -8.18);
      return blades;
    });
  }
  courtBall(a);
}
function trainCourt(a, dt) {
  const v = a.clock,
    arc = Math.abs(Math.sin(1.5 * v));
  a.camera.position.set(a.g.hoop ? 5.8 : 4, 2.8, 8);
  a.camera.lookAt(0, 1, -2.8);
  const u = (v % 3) / 3;
  a.orb.position.set(
    Math.sin(v),
    1.52 + arc * 2.05,
    -0.42 - 3.51 * Math.cos(1.5 * v),
  );
  if (a.g.hoop) {
    const q = Math.min(1, u / 0.55),
      pass = (u - 0.55) / 0.45;
    a.orb.position.set(0, 1.84 + 1.21 * q + 7 * q * (1 - q), 3.12 - 8.92 * q);
    if (u > 0.55)
      a.orb.position.set(
        0,
        3.05 -
          2.6 * Math.min(1, pass * 4) +
          Math.max(0, pass - 0.25) * 1.85 +
          0.8 * Math.abs(Math.sin(pass * 2 * Math.PI)),
        -5.8 + 8.92 * Math.max(0, (pass - 0.25) / 0.75),
      );
  }
  const beat = a.g.hoop ? Math.floor(v / 3) : Math.floor((1.5 * v) / Math.PI);
  if (beat !== a.lastBeat) {
    a.lastBeat = beat;
    sportSound(a.g.hoop ? 178 : 650);
  }
  if (!a.practice) {
    a.practice = [1, -1].map((s, i) =>
      createTraveler(
        { ...savedLook, top: 1, bottom: 2, extra: 5, upper: i ? 3 : 5 },
        a.scene,
        { racket: !a.g.hoop, kit: {} },
      ),
    );
    a.dispose = () => a.practice.forEach((actor) => actor.dispose());
  }
  a.practice.forEach((actor, i) =>
    actor(dt, dt * 0.75, i ? 0 : Math.PI, false, {
      x: a.g.hoop ? (i ? 1.55 : 0) : Math.sin(v) + (i ? 0.42 : -0.42),
      z: i ? -4.6 : 3.6,
      both: a.g.hoop,
      shot: a.g.hoop
        ? i
          ? 0
          : Math.max(0, 1 - 5 * Math.min(u, 1 - u))
        : Math.max(0, 1 - arc * 3),
    }),
  );
}
