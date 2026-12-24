function buildFive(a) {
  const line = 0xfff2cd;
  a.scene.fog = new T.Fog(0x1c2547, 25, 58);
  box(0, -0.23, 0, 50, 0.22, 58, 0x14233f);
  box(0, -0.105, 0, 17.8, 0.12, 28, 0x174062);
  for (let j = 0; j < 30; j++)
    box(j * 0.5 - 7.25, -0.05, 0, 0.5, 0.066, 24, j % 2 ? 0xc77b50 : 0xc37149);
  for (const s of [-1, 1]) {
    box(7.45 * s, 0.003, 0, 0.082, 0.02, 24, line);
    box(0, 0.003, 11.96 * s, 15, 0.02, 0.08, line);
    box(0, -0.015, s * 9.25, 4.6, 0.021, 5.4, s < 0 ? 0xa34346 : 0x106476);
    for (const k of [-1, 1]) {
      box(k * 2.32, 0.003, s * 9.25, 0.062, 0.018, 5.4, line);
      box(k * 6.51, 0.003, s * 11.2, 0.07, 0.018, 1.53, line);
      for (let j = 0; j < 4; j++)
        box(k * 2.5, 0.002, s * (7.3 + j * 1.12), 0.32, 0.02, 0.063, line);
    }
    box(0, 0, s * 6.54, 4.7, 0.02, 0.074, line);
    courtArc(0, 0, s * 6.54, 1.78, Math.PI * 2, line);
    const start = data.length;
    courtArc(0, 0.003, -10.5, 6.5, Math.PI, line, 0.07);
    if (s === 1)
      for (let i = start; i < data.length; i++) {
        data[i][2] *= -1;
        data[i][7] *= -1;
      }
    for (const k of [-1, 1]) {
      for (let j = 0; j < 6; j++) {
        let z = s * (j * 2 + 1);
        box(k * 8.5, 0.3, z, 1, 0.4, 1.97, j % 2 ? 0x39628f : 0x334778);
        box(k * 8, 0.45, z, 0.05, 0.075, 1.9, j % 3 ? 0x6beed9 : gold);
        clubFan(k * 8.6, 0.52, z, j % 3 ? 0x42869d : 0xf49259);
        box(k * 10, 0, z, 0.18, 8, 1.98, 0x223051);
        for (let l = 0; l < 6; l++)
          box(k * 9.9, 0.65 * l, z, 0.11, 0.035, 2, slate);
      }
      for (let j = 0; j < 4; j++) {
        const x = (j + 0.5) * k * 4,
          h = ((j * 17) % 7) + 4;
        box(x, 0, s * 21, 3.96, h, 5, 0x1e2d50);
        for (let u = 0; u < h; u += 1.45)
          for (let e = -1; e <= 1; e++)
            box(
              x + e,
              u,
              s * 18.46,
              0.6,
              0.55,
              0.06,
              (j + e) % 3 ? 0x406896 : 0xffc678,
            );
      }
      box(k * 5.8, 0, s * 13.4, 0.15, 6.4, 0.15, ink);
      box(k * 5.8, 6.4, s * 13.4, 2, 0.23, 0.17, white);
    }
    box(0, 0.1, s * 14.1, 16, 1.32, 0.14, 0x16314a);
    box(0, 1.38, s * 14, 16, 0.1, 0.1, s < 0 ? 0xff7266 : 0x76ffdc);
  }
  box(0, 0.003, 0, 14.95, 0.02, 0.07, line);
  courtArc(0, 0.006, 0, 1.97, 2 * Math.PI, line, 0.085);
  courtArc(0, 0.006, 0, 1.83, 2 * Math.PI, 0x91484a, 0.06);
  batch(a.scene);
  for (const s of [-1, 1]) {
    box(0, 0, s * 12.66, 0.45, 3.37, 0.45, ink);
    box(0, 0.02, s * 12.66, 0.66, 2.09, 0.64, 0x246089);
    box(0, 3.32, s * 11.9, 0.24, 0.2, 1.57, slate);
    for (const k of [-1, 1]) {
      box(1.25 * k, 2.85, s * 11.05, 0.09, 1.6, 0.11, white);
      box(0, 3.62 + k * 0.77, s * 11.05, 2.55, 0.085, 0.11, white);
      box(0.52 * k, 3.04, s * 11.05, 0.056, 0.7, 0.1, 0xffefda);
      box(0, 3.38 + k * 0.32, s * 11.05, 1.04, 0.062, 0.1, 0xffefda);
    }
    courtArc(0, 3.05, s * 10.5, 0.38, Math.PI * 2, 0xff471d, 0.084);
    for (let j = 0; j < 10; j++)
      box(
        0.31 * Math.sin(j * 0.628),
        2.61,
        s * 10.5 + 0.31 * Math.cos(j * 0.628),
        0.028,
        0.43,
        0.028,
        white,
      );
    for (let j = 0; j < 3; j++)
      courtArc(0, 2.65 + j * 0.12, s * 10.5, 0.31, Math.PI * 2, white, 0.021);
    batch(a.scene);
    const sign = clubLabel(
      a.scene,
      a.g.name.toUpperCase() + "   /   5V5",
      5.8,
      1.09,
    );
    sign.position.set(0, 4.97, s * 14);
    if (s > 0) sign.rotation.y = Math.PI;
  }
  courtBall(a);
}
