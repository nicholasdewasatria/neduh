// A single panorama, generated once. No extra geometry or render pass.
function nightPanorama() {
  const map = document.createElement("canvas");
  map.width = 2048;
  map.height = 512;
  const c = map.getContext("2d");
  let state = 874193;
  const next = () =>
    (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
  const air = c.createLinearGradient(0, 25, 0, 262);
  air.addColorStop(0, "#080d24");
  air.addColorStop(0.55, "#101738");
  air.addColorStop(0.83, "#253461");
  air.addColorStop(0.98, "#644e78");
  air.addColorStop(1, "#24335b");
  c.fillStyle = air;
  c.fillRect(0, 0, 2048, 512);
  for (let i = 0; i < 480; i++) {
    const x = next() * 2048,
      y = 135 + next() * 107,
      w = next() * 60 + 18;
    c.fillStyle = i % 3 ? "#060e300a" : "#8174b20a";
    for (const u of [x, x - 2048]) c.fillRect(u, y, w, 1 + next() * 5);
  }
  // Distant volcanic ridge and layered city silhouettes.
  for (let i = 0; i < 2048; i += 2) {
    const u = (i * Math.PI) / 1024;
    const peak = Math.pow(Math.max(0, Math.cos(u - 1.57)), 24);
    const h =
      18 +
      peak * 38 +
      Math.sin(u * 7) * 5 +
      Math.cos(u * 19) * 2 +
      next() * 1.4;
    c.fillStyle = "#1c2850";
    c.fillRect(i, 256 - h, 2, h + 5);
  }
  for (let l = 0; l < 2; l++)
    for (let x = 0; x < 2048;) {
      const w = 5 + Math.floor(next() * 11),
        h = Math.floor(8 + next() * 19 + next() ** 5 * 23);
      c.fillStyle = l ? "#101935" : "#202c54";
      c.fillRect(x, 256 - h, w, h + 2);
      c.fillRect(x + 2, 253 - h, w - 4, 4);
      if (h > 29) {
        c.fillRect(x + 3, 248 - h, 1, 7);
        c.fillStyle = "#ff3865";
        c.fillRect(x + 3, 247 - h, 1, 1.5);
      }
      const color = ["#61a8da", "#ffa068", "#f4c180", "#93b5fa"][
        Math.floor(next() * 4)
      ];
      for (let j = 3; j < h - 1; j += 3) {
        c.fillStyle = next() < 0.35 ? "#344674" : color;
        if (next() < 0.16) c.fillRect(x + 1, 256 - h + j, w - 2, 1);
        else
          for (let k = 1; k < w - 1; k += 3)
            if (next() < 0.38) c.fillRect(x + k, 256 - h + j, 1.5, 1);
      }
      x += w + Math.floor(next() * 6);
    }
  const tex = new T.CanvasTexture(map);
  tex.wrapS = T.RepeatWrapping;
  return tex;
}
