// A private star topology. Only the host assigns seats and advances the match.
let room = null;
const roomModes = new Map(),
  roomChars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const roomKey = () =>
  Array.from(
    crypto.getRandomValues(new Uint8Array(8)),
    (b) => roomChars[b % 32],
  ).join("");
function leaveMatch() {
  sportGame.cancel?.();
  const back = () => sportDialog.close();
  clubMenu(
    "Keluar laga?",
    room.host
      ? "Semua pemain akan kembali ke room."
      : "Temanmu tetap bisa melanjutkan permainan.",
    [
      ["netResume", "Lanjut", "", back],
      ["netExit", "Kembali ke room", "", roomReturn],
    ],
    back,
  );
}
function roomResults(title, summary) {
  sportGame.done = true;
  clubMenu(
    title,
    summary,
    [
      [
        "netExit",
        "Kembali ke room",
        room.host ? "Untuk semua pemain" : "",
        roomReturn,
      ],
    ],
    roomReturn,
    '<div id="netResults" class="seats"></div>',
  );
}
function challengeMode(mode, g) {
  roomModes.set(mode.id, {
    max: 10,
    title: mode.name,
    desc: "Adu skor · " + clubTitle(g),
    start(a) {
      const scores = {};
      function show() {
        if ($("netResults"))
          $("netResults").textContent = a.seats
            .slice()
            .sort((i, j) => (scores[j] ?? -1) - (scores[i] ?? -1))
            .map((i) => "P" + (i + 1) + " · " + (scores[i] ?? "…"))
            .join("   /   ");
      }
      a.tick = (s) => {
        if (Array.isArray(s) && s.length <= 10) {
          for (const i of a.seats)
            if (Number.isSafeInteger(s[i])) scores[i] = s[i];
          show();
        }
      };
      a.input = (i, v) => {
        if (!Number.isSafeInteger(v) || v < 0 || v > 1e6 || i in scores) return;
        scores[i] = v;
        show();
        roomCast(["tick", Array.from({ length: 10 }, (_, i) => scores[i])]);
      };
      enterCourt(g, mode);
      sportGame.online = true;
      a.result = (summary, v) => {
        roomResults("Adu skor", summary + " · Kamu P" + (room.me + 1));
        if (room.host) a.input(0, v);
        else roomCast(["input", v]);
        show();
      };
    },
  });
}
for (const m of clubPlays.flat())
  challengeMode(m, clubPlays[0].includes(m) ? gyms[0] : gyms[1]);
function roomMenu(note = "") {
  clubMenu(
    "Mabar",
    note ||
      "2–10 pemain · Bagikan kode hanya ke teman. Host harus tetap membuka game.",
    [
      ["makeRoom", "Buat room", "Jadi host", () => openRoom("")],
      [
        "joinRoom",
        "Gabung",
        "Masukkan kode di atas",
        () => {
          const key = $("roomCode").value.trim().toUpperCase();
          if (!/^[A-HJ-NP-Z2-9]{8}$/.test(key)) {
            $("roomCode").focus();
            $("roomCode").placeholder = "Perlu 8 karakter";
            return;
          }
          openRoom(key);
        },
      ],
    ],
    clubHome,
    '<input id="roomCode" maxlength="8" placeholder="Kode dari teman" aria-label="Kode room" autocomplete="off" spellcheck="false"><small class="roomInfo">Koneksi langsung WebRTC melalui PeerJS. Alamat IP bisa terlihat oleh teman satu room.</small>',
  );
  $("roomCode").onkeydown = (e) => {
    if (e.key === "Enter") $("joinRoom").click();
  };
}
function roomSend(c, p) {
  if (!c?.open) return;
  if (p[0] === "tick" && c.dataChannel?.bufferedAmount > 16384) return;
  try {
    c.send(p);
  } catch {
    c.close();
  }
}
function roomCast(msg) {
  if (room) for (const c of room.peers.values()) roomSend(c, msg);
}
function roomEnd(msg) {
  const r = room;
  if (!r) return;
  room = null;
  clearInterval(r.timer);
  r.peer?.destroy();
  r.active?.clear?.();
  if (sportGame?.online) leaveCourt();
  if (msg) roomMenu(msg);
  else clubHome();
}
function roomList() {
  const r = room;
  if (!r || r.active) return;
  const players = r.players;
  const seats = players
    .map(
      (n, i) =>
        '<b class="' +
        (i % 2 ? "coral" : "") +
        '">P' +
        (n + 1) +
        (n === r.me ? " · Kamu" : n === 0 ? " · Host" : "") +
        "</b>",
    )
    .join("");
  const opts = [];
  if (!r.me)
    for (const [id, m] of [...roomModes].sort(
      (x, y) =>
        Number(!!x[1].desc.startsWith("Adu")) -
        Number(!!y[1].desc.startsWith("Adu")),
    )) {
      if (players.length >= 2 && players.length <= m.max)
        opts.push([
          "net-" + id,
          m.title,
          m.desc,
          () => {
            const msg = ["go", id, players];
            roomCast(msg);
            roomStart(msg);
          },
        ]);
    }
  opts.push(
    [
      "copyRoom",
      "Salin kode",
      r.code,
      async () => {
        try {
          await navigator.clipboard.writeText(r.code);
          if ($("copyRoom")) $("copyRoom").firstChild.textContent = "Tersalin";
        } catch {
          if ($("invite")) window.getSelection().selectAllChildren($("invite"));
        }
      },
    ],
    [
      "quitRoom",
      "Keluar room",
      r.me ? "" : "Tutup untuk semua",
      () => roomEnd(),
    ],
  );
  if (opts.length > 5) opts.splice(3, 0, ...opts.splice(-2, 1));
  clubMenu(
    "Room · " + players.length + "/10",
    players.length < 2
      ? "Kirim kode ini ke teman untuk mulai."
      : r.me
        ? "Tunggu host memilih permainan."
        : "Pilih permainan untuk semua pemain.",
    opts,
    () => roomEnd(),
    '<strong id="invite">' +
      r.code +
      '</strong><div class="seats">' +
      seats +
      "</div>",
  );
}
function roomSync() {
  const r = room;
  r.players = [0, ...r.peers.keys()].sort((a, b) => a - b);
  for (const [n, c] of r.peers) roomSend(c, ["list", n, r.players]);
  if (!r.active) roomList();
  else r.active.drop?.(r.players);
}
function roomStart(msg) {
  const r = room;
  if (
    !r ||
    r.active ||
    !roomModes.has(msg[1]) ||
    r.players.length > roomModes.get(msg[1]).max
  )
    return;
  const a = (r.active = { id: msg[1], seats: [...r.players] });
  sportDialog.close();
  roomModes.get(a.id).start(a);
}
function roomReturn() {
  const r = room;
  if (!r?.active) return;
  if (!r.me) roomCast(["home"]);
  else roomSend(r.peers.get(0), ["away"]);
  const a = r.active;
  r.active = null;
  a.clear?.();
  if (sportGame?.online) leaveCourt();
  roomList();
}
function roomRead(r, n, d) {
  if (room !== r || !Array.isArray(d)) return;
  if (d[0] === "ping") return;
  if (r.host) {
    if (d[0] === "away") r.active?.drop?.(r.players.filter((i) => i !== n));
    else if (d[0] === "input") r.active?.input?.(n, d[1]);
  } else {
    if (d[0] === "busy")
      return roomEnd("Room penuh atau pertandingan sudah mulai.");
    if (
      d[0] === "list" &&
      Array.isArray(d[2]) &&
      d[2].length <= 10 &&
      d[2].every((i) => Number.isInteger(i) && i >= 0 && i < 10) &&
      d[2].includes(d[1]) &&
      d[1] !== 0 &&
      d[2][0] === 0 &&
      new Set(d[2]).size === d[2].length
    ) {
      r.me = d[1];
      r.players = d[2];
      r.ready = true;
      if (!r.active) roomList();
    } else if (d[0] === "go" && r.ready) roomStart(d);
    else if (d[0] === "home") roomReturn();
    else if (d[0] === "tick" || d[0] === "final") r.active?.tick?.(d[1]);
  }
}
function roomBind(r, c, n) {
  let last = Date.now(),
    at = 0,
    count = 0;
  c.on("open", () => {
    if (room !== r) return c.close();
    if (r.host) {
      n = 1;
      while (r.peers.has(n)) n++;
      if (n > 9 || r.active) {
        roomSend(c, ["busy"]);
        setTimeout(() => c.close(), 450);
        return;
      }
    }
    r.peers.set(n, c);
    last = Date.now();
    c.stale = () => Date.now() - last > 22000;
    if (r.host) roomSync();
  });
  c.on("data", (msg) => {
    if (r.peers.get(n) !== c) return;
    last = Date.now();
    if (last - at > 1000) {
      count = 0;
      at = last;
    }
    if (++count > 100) return;
    roomRead(r, n, msg);
  });
  const lost = () => {
    if (room !== r || r.peers.get(n) !== c) return;
    r.peers.delete(n);
    if (r.host) roomSync();
    else roomEnd("Koneksi ke host terputus. Coba gabung lagi.");
  };
  c.on("close", lost);
  c.on("error", lost);
  c.lost = lost;
}
async function openRoom(key) {
  const r = (room = {
    host: !key,
    code: key || roomKey(),
    peers: new Map(),
    players: [0],
    me: 0,
  });
  clubMenu(
    "Menyambungkan…",
    "Tunggu sebentar. Pastikan internet aktif.",
    [["abortRoom", "Batal", "", () => roomEnd()]],
    () => roomEnd(),
  );
  const start = Date.now();
  r.timer = setInterval(() => {
    if (!r.ready && Date.now() - start > 22000)
      return roomEnd("Belum tersambung. Cek kode, lalu coba jaringan lain.");
    for (const c of r.peers.values()) {
      if (c.stale()) {
        c.lost();
        c.close();
      } else roomSend(c, ["ping"]);
    }
  }, 2500);
  try {
    if (!window.Peer)
      await new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.onload = resolve;
        s.onerror = reject;
        s.src = "./peer-155.js";
        document.head.append(s);
      });
    if (room !== r) return;
    const id = "neduh-v16-" + r.code;
    const p = (r.peer = r.host
      ? new Peer(id, { secure: true })
      : new Peer({ secure: true }));
    p.on("error", (e) => {
      if (room !== r) return;
      if (!r.ready || p.destroyed)
        roomEnd(
          e.type === "peer-unavailable"
            ? "Kode belum ditemukan. Cek kode dan host."
            : "Gagal terhubung. Coba lagi atau ganti jaringan.",
        );
    });
    p.on("disconnected", () => {
      if (room === r && !p.destroyed)
        setTimeout(() => {
          if (room === r && p.disconnected && !p.destroyed) p.reconnect();
        }, 1800);
    });
    p.on("connection", (c) => {
      if (r.host) roomBind(r, c, -1);
      else c.close();
    });
    p.on("open", () => {
      if (room !== r || r.ready || r.dialing) return;
      if (r.host) {
        r.ready = true;
        roomList();
      } else {
        r.dialing = true;
        roomBind(
          r,
          p.connect(id, { serialization: "json", reliable: true }),
          0,
        );
      }
    });
  } catch {
    if (room === r) roomEnd("Koneksi online belum tersedia. Coba lagi.");
  }
}
