const audienceColors = [
  ["#b33274", "#ff75b0"],
  ["#353766", "#9686d3"],
  ["#167d88", "#49eeea"],
  ["#4a54ac", "#94baff"],
  ["#df553e", "#ffac72"],
  ["#20657c", "#7ddbcf"],
  ["#61358c", "#d070ff"],
];
let salt = 905;
const rng = () =>
  (salt = (Math.imul(1664525, salt) + 1013904223) >>> 0) / 4294967296;
const fans = [];
for (let j = 0; j < 7; j++)
  for (let i = -8; i <= 8; i++) {
    if (!i || rng() < 0.21 || Math.abs(i) > 6 + j * 0.35) continue;
    fans.push({
      x: 832 + i * (69 + j * 2) + rng() * 28,
      y: 585 + j * 52 + rng() * 30,
      p: rng() * 6.28,
      c: audienceColors[Math.floor(rng() * 7)],
    });
  }
function showSquare() {
  const live = eventMode === 0;
  if (live) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let j = 0; j < 6; j++) {
      let x = 607 + 92 * j,
        y = 224,
        z = x + 154 * Math.sin(t * 0.82 + j * 2),
        c = ["241,88,255", "52,187,255", "255,134,44"][j % 3];
      let grad = ctx.createLinearGradient(x, y, z, 670);
      grad.addColorStop(0, "rgba(" + c + "," + (0.34 + 0.25 * energy) + ")");
      grad.addColorStop(1, "rgba(" + c + ",0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(x - 5, y);
      ctx.lineTo(x + 6, y);
      ctx.lineTo(z + 98, 650);
      ctx.lineTo(z - 100, 650);
      ctx.fill();
    }
    for (let j = 0; j < 37; j++)
      box(
        645 + 10 * j,
        480,
        7,
        -(5 + energy * 23) * (1 + Math.sin(j * 0.63 + t * 5)),
        "#ac56dd",
      );
    ctx.restore();
  }
  const arr = [];
  for (let [i, f] of fans.entries()) {
    if (!live && i % 3) continue;
    let x =
        f.x +
        (live ? 4 * Math.sin(3 * t + f.p) : Math.sin(t * 0.6 + f.p) * 140),
      y =
        f.y +
        (live ? -Math.max(0, Math.sin(4 * t + f.p)) * (4 + 12 * energy) : 45);
    if (Math.abs(x - player.x) < 47 && Math.abs(y - player.y) < 60) continue;
    if (!live && y > 900) continue;
    arr.push([
      x,
      y,
      ...f.c,
      live ? 0.35 * Math.sin(f.p + t * 4) : t * 8,
      i % 2 ? 1 : -1,
      -1,
      false,
      i % 5 < 2,
    ]);
  }
  arr.push([
    player.x,
    player.y,
    "#ffb000",
    "#ffea69",
    player.phase,
    player.face,
    player.dy,
    true,
  ]);
  arr.sort((a, b) => a[1] - b[1]);
  for (let a of arr) {
    if (a[7]) oval(a[0], a[1] + 1, 31, 10, "#ffe49a", true);
    person(...a);
  }
  if (!live)
    for (let j = 0; j < 23; j++) {
      let u = (t - releaseAt) * 0.17 - j * 0.011;
      if (u < 0 || u > 1) continue;
      let x = player.x + Math.sin(j * 7.8 + u) * u * 560,
        y = player.y - u * (800 + 130 * Math.sin(j));
      ctx.save();
      ctx.shadowBlur = 19;
      ctx.shadowColor = "#ff6611";
      box(x, y, 17, 21, "#ff792b");
      box(x + 3, y + 4, 11, 15, "#ffdf68");
      ctx.restore();
    }
}
