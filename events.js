let eventMode = 0,
  energy = 0,
  releaseAt = -100,
  stamps = new Set();
try {
  stamps = new Set(
    JSON.parse(localStorage.getItem("neduh.festival.v1") || "[]"),
  );
} catch {}
const venues = $("venues"),
  queue = $("queue"),
  files = $("files"),
  stamp = $("stamp");
const venueNames = ["Konser Hujan", "Festival Lampion", "Tugu Jogja"];
const stalls = ["Sate", "Topeng", "Lampion"];
const stampLabel = () =>
  (stamp.textContent =
    "✦  " +
    stamps.size +
    " / 3 cap  ·  " +
    (stamps.size === 3 ? "Lengkap!" : "Cari stan"));
function showVenues() {
  pauseWalk();
  venues.showModal();
}
function showSongs() {
  pauseWalk();
  renderList();
  queue.showModal();
}
$("playlist").onclick = showSongs;
place.onclick = showVenues;
$("exitVenues").onclick = () => venues.close();
$("exitQueue").onclick = () => queue.close();
$("venueList")
  .querySelectorAll("button:not([id])")
  .forEach(
    (el, i) =>
      (el.onclick = () => {
        venues.close();
        changeEvent(i);
      }),
  );
function changeEvent(i) {
  eventMode = i;
  pauseWalk();
  near = -1;
  use.hidden = note.hidden = info.hidden = true;
  place.innerHTML = '<span id="pin"></span>' + venueNames[i];
  place.title = "Agenda malam";
  place.setAttribute("aria-label", venueNames[i] + " · Agenda malam");
  $("venueList")
    .querySelectorAll("button:not([id])")
    .forEach((b, k) => b.classList.toggle("active", i === k));
  stamp.onclick = agenda;
  stamp.style.cursor = "pointer";
  stamp.hidden = i !== 1;
  stampLabel();
  zoom.value = 100;
  releaseAt = -100;
  if (is3) {
    if (fps) perspective(false);
    tilt = i === 2 ? 0.66 : 0.4;
    player.x = i === 2 ? 2 : 0;
    player.y = i === 2 ? 6 : -4;
    angle = aim = i === 2 ? 0.69 : 0.13;
    heading = Math.PI;
    stage.visible = i === 0;
    fair.visible = i === 1;
  } else {
    city.src = plates[i];
    player.x = 835;
    player.y = 810;
    player.dy = -1;
  }
}
function agenda() {
  if (eventMode === 2) return menu(false);
  pauseWalk();
  options.hidden = true;
  entries.hidden = false;
  titleText.textContent = venueNames[eventMode];
  entries.innerHTML =
    eventMode === 1
      ? "<p>Datangi tiga stan dan kumpulkan cap untuk menerbangkan lampion. Pilih stan untuk berjalan otomatis.</p>"
      : "<p>Seret untuk bergerak di tengah penonton. Tekan tombol putar untuk mendengar musik, atau pilih lagu dari perangkatmu.</p>";
  function add(label, fn) {
    let b = document.createElement("button");
    b.textContent = label;
    b.onclick = () => {
      panel.close();
      fn();
    };
    entries.append(b);
  }
  if (sprint)
    entries.firstElementChild.textContent =
      "Ambil tiga cap berbeda sebelum waktu habis. Setiap cap bernilai 100 poin, setiap detik tersisa memberi bonus 5 poin. Waktu tetap berjalan di menu.";
  if (eventMode === 1)
    stalls.forEach((s, i) =>
      add((stamps.has(i) ? "★ " : "☆ ") + s + " →", () =>
        venueRoute(is3 ? (i - 1) * 5 : 390 + 450 * i, is3 ? -11 : 630),
      ),
    );
  else add("♫  Pilih lagu", showSongs);
  add("Lihat agenda malam", showVenues);
  panel.showModal();
}
book.onclick = agenda;
book.title = "Panduan acara dan kenangan";
function venueRoute(x, y) {
  const p = is3
    ? [clamp(x, -6, 6), clamp(y, -11, -3.3)]
    : [clamp(x, 190, 1480), clamp(y, eventMode === 1 ? 610 : 565, 892)];
  path = [p];
}
function eventNear() {
  near = -1;
  if (eventMode === 1) {
    const idx = is3
      ? Math.round(player.x / 5) + 1
      : Math.round((player.x - 390) / 450);
    if (idx >= 0 && idx < 3 && (is3 ? player.y < -8.3 : player.y < 700))
      near = idx;
  }
  use.hidden = near < 0;
  if (near >= 0) {
    use.style.top = "";
    use.style.bottom = "";
    use.textContent =
      (stamps.has(near)
        ? stamps.size === 3
          ? "Terbangkan lampion"
          : "Lihat cap"
        : "Ambil cap") +
      " · " +
      stalls[near];
  }
}
function eventAction() {
  if (eventMode === 0) {
    showSongs();
    return;
  }
  if (near < 0) return;
  if (sprint && performance.now() >= deadline) {
    endRound(false);
    return;
  }
  stamps.add(near);
  stampLabel();
  if (sprint && stamps.size === 3) {
    releaseAt = t;
    endRound(true);
    return;
  }
  if (!sprint)
    try {
      localStorage.setItem("neduh.festival.v1", JSON.stringify([...stamps]));
    } catch {}
  if (stamps.size === 3) {
    releaseAt = t;
    say("★ Tiga cap lengkap! Lampionmu terbang.", 2200);
  } else say("✦ Cap " + stalls[near] + " · " + stamps.size + "/3");
}
// A session playlist. File URLs never leave the device.
const list = [{ name: "Hujan di Ujung Gang" }, { name: "Kaset Gang Biru" }],
  deck = new Audio(),
  seek = $("seek");
let track = 0,
  repeat = false,
  analyser,
  level,
  fileGain;
const jogjaTitle = "Sesuatu di Jogja · Adhitia Sofyan";
const jogjaUrl = "https://www.youtube.com/watch?v=l2mI4vL95kU";
function jogjaLink() {
  const link = document.createElement("a");
  link.href = jogjaUrl;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = "Buka di YouTube";
  link.style.color = "#95eef7";
  return link;
}
const jogjaPlayer = document.createElement("section");
jogjaPlayer.id = "jogjaPlayer";
jogjaPlayer.hidden = true;
document.body.append(jogjaPlayer);
function closeJogja(resume = true) {
  if (jogjaPlayer.hidden) return;
  jogjaPlayer.hidden = true;
  jogjaPlayer.replaceChildren();
  mix();
  currentLabel();
  if (resume && playing && track > 1) playFile();
}
function openJogja() {
  queue.close();
  if (!jogjaPlayer.hidden) return;
  if (!navigator.onLine) {
    say("Sesuatu di Jogja perlu koneksi internet.");
    return;
  }
  deck.pause();
  const frame = document.createElement("iframe");
  frame.title = jogjaTitle;
  frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  frame.referrerPolicy = "strict-origin-when-cross-origin";
  frame.src =
    "https://www.youtube-nocookie.com/embed/l2mI4vL95kU?playsinline=1&autoplay=1";
  const close = document.createElement("button");
  close.textContent = "Tutup";
  close.onclick = () => closeJogja();
  const controls = document.createElement("div");
  controls.append(jogjaLink(), close);
  jogjaPlayer.append(frame, controls);
  jogjaPlayer.hidden = false;
  mix();
  currentLabel();
}
window.addEventListener("offline", () => {
  if (jogjaPlayer.hidden) return;
  closeJogja();
  say("Koneksi terputus. Kembali ke musik game.");
});
function renderList() {
  let rows = $("tracks");
  rows.replaceChildren();
  list.forEach((l, i) => {
    let b = document.createElement("button");
    b.className = jogjaPlayer.hidden && i === track ? "active" : "";
    b.textContent =
      (i === track ? "♫  " : String(i + 1).padStart(2, "0") + "   ") + l.name;
    b.onclick = () => {
      queue.close();
      selectTrack(i);
    };
    rows.append(b);
  });
  const official = document.createElement("button");
  official.id = "playJogja";
  official.classList.toggle("active", !jogjaPlayer.hidden);
  official.textContent = "♫ " + jogjaTitle + " · YouTube";
  official.onclick = openJogja;
  rows.append(official);
}
function currentLabel() {
  song.textContent = jogjaPlayer.hidden ? list[track].name : "Sesuatu di Jogja";
  music.title = (playing ? "Jeda · " : "Putar · ") + song.textContent;
  $("tagline").textContent =
    (playing ? "Diputar · " : "Jeda · ") + song.textContent;
  seek.hidden = !jogjaPlayer.hidden || !list[track].url;
  sound.textContent = playing ? "Jeda suara" : "Putar suara";
  music.classList.toggle("on", playing);
  if (!jogjaPlayer.hidden) {
    music.title = sound.textContent = "Kembali ke musik game";
    $("tagline").textContent = "YouTube · " + jogjaTitle;
  }
  music.setAttribute("aria-label", music.title);
  icon("play", playing ? "M5 3h5v18H5zm9 0h5v18h-5z" : "M6 3v18l15-9z");
}
function selectTrack(index) {
  closeJogja(false);
  deck.pause();
  track = (index + list.length) % list.length;
  seq = 0;
  alternate = track === 1;
  if (list[track].url) deck.src = list[track].url;
  seek.value = 0;
  playing = false;
  toggleAudio();
  renderList();
}
$("pick").onclick = () => files.click();
files.onchange = () => {
  const added = Array.from(files.files);
  if (!added.length) return;
  const start = list.length;
  for (let f of added) list.push({ name: f.name, url: URL.createObjectURL(f) });
  files.value = "";
  queue.close();
  selectTrack(start);
  say("♫ " + list[start].name);
};
$("skip").onclick = $("next").onclick = () => selectTrack(track + 1);
$("prev").onclick = () => selectTrack(track - 1);
$("loop").onclick = () => {
  repeat = !repeat;
  $("loop").textContent = repeat ? "Ulang satu" : "Ulang daftar";
};
deck.onended = () =>
  selectTrack(repeat ? track : track + 1 < list.length ? track + 1 : 2);
deck.ontimeupdate = () => {
  if (deck.duration) seek.value = (deck.currentTime / deck.duration) * 1000;
};
seek.oninput = () => {
  if (isFinite(deck.duration))
    deck.currentTime = (deck.duration * seek.value) / 1000;
};
function failed() {
  playing = false;
  deck.pause();
  if (ac) ac.suspend();
  currentLabel();
  say("Lagu tidak bisa diputar. Coba MP3 atau WAV.");
  $("tagline").textContent = "File tidak bisa diputar. Coba MP3 atau WAV.";
}
function playFile() {
  if (!jogjaPlayer.hidden) return;
  deck.play().catch((e) => {
    if (e.name !== "AbortError" && playing) failed();
  });
}
function linkAudio() {
  analyser = ac.createAnalyser();
  analyser.fftSize = 256;
  level = new Uint8Array(128);
  fileGain = ac.createGain();
  ac.createMediaElementSource(deck).connect(fileGain);
  fileGain.connect(analyser);
  bus.connect(analyser);
  analyser.connect(ac.destination);
}
function pulse() {
  if (playing && analyser) {
    analyser.getByteFrequencyData(level);
    let total = 0;
    for (let i = 0; i < 20; i++) total += level[i];
    energy += (Math.min(1, total / 2300) - energy) * 0.45;
  } else energy *= 0.8;
}
changeEvent(0);
currentLabel();
