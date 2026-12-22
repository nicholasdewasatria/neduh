// Local coordinates follow the uphill lane, positive lateral offsets face east.
const wayside = [
  [-140, -19, 1, "MADURA 24 JAM", 0xe34f43],
  [-140, -43, -1, "LAUNDRY", 0x288eb3],
  [-140, -79, 1, "PULSA", 0xeb472d],
  [-140, -90, -1, "KOS PUTRI", 0x9b5380],
  [-140, -103, 1, "TAMBAL BAN", 0x287259],
  [0, -81, 1, "KOPI JAKAL", 0xab6936],
  [0, -105, -1, "MINIMARKET", 0xd63856],
  [0, -129, 1, "NASI GORENG", 0xb6363d],
  [0, -228, -1, "PECEL LELE", 0x188e89],
  [0, -324, 1, "WARMINDO", 0x398368],
  [0, -1548, 1, "KOPI & ROTI", 0x865432],
  [0, -1578, 1, "AYAM REMPAH", 0xc53839],
  [0, -1805, 1, "JAGUNG BAKAR", 0xb6443a],
  [0, -612, -1, "POS RONDA", 0x216b51],
  [0, -3316, 1, "RETRIBUSI", 0x217a69],
  [0, -2450, 1, "SUSU JAHE", 0xab4837],
  [0, -2720, -1, "WISMA", 0x25374c],
  [0, -3070, 1, "VILA PINUS", 0x327b74],
  [0, -3220, -1, "PONDOK", 0x8a4658],
];
const shopBoards = [];
for (const [base, z, s, name, color] of wayside) {
  const y = elevation(z),
    x = base + ridge(z) + s * (base ? 8.9 : 6.65);
  sector(
    x,
    z,
    () => {
      if ([228, 1805, 612, 3316].includes(-z)) cabin(x + 6 * s, z, 0x605062);
      const day = z > -800;
      box(x + 1.3 * s, y + 2.63, z, 3.2, 0.19, 5.3, color);
      box(x + 0.3 * s, y + 2.46, z, 0.19, 0.12, 4.9, day ? lamp : gold);
      for (const end of [-1, 1]) {
        box(x + 0.15 * s, y - 0.48, z + end * 2.32, 0.11, 3.2, 0.11, ink);
        box(x + 2.5 * s, y + 0.35, z + end * 0.95, 0.16, 1.95, 1.72, lamp);
        box(x + 2.36 * s, y + 1.4, z + end * 0.95, 0.08, 0.08, 1.76, blue);
      }
      box(x + 1.46 * s, y - 0.16, z, 1, 0.97, 3.85, 0x704634);
      for (let k = -2; k <= 2; k++)
        box(
          x + 1.4 * s,
          y + 0.82,
          z + k * 0.61,
          0.45,
          0.21,
          0.36,
          k % 2 ? gold : cream,
        );
      if (day) {
        box(x + 0.23 * s, y + 0.32, z + 1, 0.42, 0.11, 2.5, 0xad6849);
        for (const end of [-1, 1])
          box(x + 0.23 * s, y, z + 1 + end, 0.33, 0.32, 0.35, ink);
      }
    },
    10,
  );
  stallBoard(x, y + 3.14, z, -s * 1.22, name, color);
}
for (const p of hillStalls) {
  stallBoard(
    p.x - p.s * 1.18,
    p.y + 4.16,
    p.z,
    -p.s * 1.28,
    p.name.toUpperCase(),
    p.color,
  );
}
function stallBoard(x, y, z, yaw, name, color) {
  const sheet = document.createElement("canvas");
  sheet.width = 384;
  sheet.height = 80;
  const pen = sheet.getContext("2d");
  pen.fillStyle = "#" + color.toString(16).padStart(6, "0");
  pen.fillRect(0, 0, 384, 80);
  pen.strokeStyle = pen.fillStyle = "#fff3bf";
  pen.lineWidth = 4;
  pen.strokeRect(4, 4, 376, 72);
  pen.textAlign = "center";
  pen.font = "900 41px sans-serif";
  pen.fillText(name, 192, 55, 355);
  const map = new T.CanvasTexture(sheet);
  map.colorSpace = T.SRGBColorSpace;
  const board = new T.Mesh(
    new T.PlaneGeometry(4.3, 0.91),
    new T.MeshBasicMaterial({ map }),
  );
  board.position.set(x, y, z);
  board.rotation.y = yaw;
  cityGroup.add(board);
  shopBoards.push(board);
}
function roadsideFrame() {
  for (const b of shopBoards)
    b.visible =
      Math.abs(player.y - b.position.z) < 57 &&
      Math.abs(player.x - b.position.x) < 53;
}
for (const x of [0, -140])
  sector(
    x,
    -105,
    () => {
      const a = x + (x ? 8.7 : -7.45);
      for (let k = 0; k < 5; k++) {
        if (x && k === 2) continue;
        box(a, 0, -142 + k * 16, 0.18, 6.4, 0.18, 0x3d4151);
        box(a, 5.8, -142 + k * 16, 2.1, 0.16, 0.14, ink);
      }
      for (const side of [-1, 1])
        box(a + side * 0.8, 5.95, -110, 0.045, 0.045, 64, ink);
    },
    42,
  );
for (const start of [264, 372, 480, 564]) {
  sector(
    ridge(-start),
    -start,
    () => {
      const x = ridge(-start);
      for (const s of [-1, 1]) {
        if (start === 564 && s === 1) continue;
        if (s > 0 && start === 372) {
          // Small prayer hall with a stepped roof and a lit minaret.
          box(x + 16, 0, -start, 11, 4, 14, 0x95aa96);
          for (let k = 0; k < 5; k++)
            box(
              x + 16,
              4 + k * 0.8,
              -start,
              13 - k * 2.6,
              0.8,
              15 - k * 3,
              0x24655d,
            );
          box(x + 12, 0, -start + 6, 1.65, 10, 1.65, cream);
          box(x + 12, 9, -start + 6, 2, 1.2, 2, gold);
          box(x + 12, 10.2, -start + 6, 1.4, 1, 1.4, 0x297570);
          continue;
        }
        for (let k = -3; k <= 3; k++) {
          const z = -start + k * 6,
            u = ridge(z);
          box(u + s * 22, 0.01, z, 27, 0.06, 0.4, 0x447447);
          for (let j = 0; j < 4; j++)
            box(u + s * (12 + j * 5), 0.02, z, 0.26, 0.27, 6.2, 0x517534);
          if (k % 3 === 0) {
            box(u + s * 11, 0, z, 0.32, 3, 0.29, 0x617044);
            for (let i = 0; i < 4; i++) {
              box(u + s * 11, 2.7 + i * 0.28, z, 4, 0.23, 0.78, 0x328550);
              data.at(-1)[7] = i * 0.83;
            }
          }
        }
      }
    },
    41,
  );
}
for (let i = 2210; i < 3250; i += 96) {
  const x = ridge(-i),
    h = elevation(-i),
    side = i % 192 ? 1 : -1;
  sector(
    x,
    -i,
    () => {
      for (let k = -4; k <= 4; k++) {
        const z = -i + k * 4,
          y = elevation(z),
          u = ridge(z),
          a = u + side * 9.75;
        if (
          nearStall(z, side, 9) ||
          wayside.some(([base, v]) => Math.abs(z - v) < 10) ||
          Math.abs(z + 2860) < 12
        )
          continue;
        const height = 3 + Math.cos(k * 0.6) * 1.5;
        box(a, y - 0.8, z, 4, height, 4.2, k % 2 ? 0x43485c : 0x454f5c);
        box(a, y + height - 0.8, z, 4.1, 0.28, 4.2, 0x3b7254);
        box(u - side * 6.3, y - 0.3, z, 0.14, 1.25, 0.17, slate);
        box(u - side * 6.3, y + 0.68, z, 0.22, 0.17, 4.1, 0x96a1a9);
        data.at(-1)[7] = Math.atan((ridge(z + 2) - ridge(z - 2)) / 4);
      }
      const a = x - side * 6.05;
      box(a, h, -i, 0.09, 3, 0.09, 0xe97535);
      box(a, h + 2.32, -i, 0.94, 0.94, 0.18, 0xe97535);
      box(a, h + 2.4, -i + 0.1, 0.78, 0.78, 0.09, 0x9fcce5);
    },
    28,
  );
}
