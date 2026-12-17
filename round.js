const startMenu = $("startMenu"),
  resultBox = $("resultBox");
let sprint = false,
  deadline = 0,
  best = 0;
try {
  best = Number(localStorage.getItem("neduh.best." + is3)) || 0;
} catch {}
function home() {
  if (rest) relax();
  for (let d of [panel, queue, venues, resultBox]) d.close();
  setChallenge(false);
  changeEvent(0);
  $("bestLine").textContent = best
    ? "Rekor festival · " + best + " poin"
    : "3 cap  ·  45 detik  ·  1 festival";
  startMenu.showModal();
}
const casualStamps = stamps;
function setChallenge(active) {
  sprint = active;
  stamps = active ? new Set() : casualStamps;
  idle.hidden = active;
}
function challenge() {
  for (let d of [resultBox, startMenu, venues, panel]) d.close();
  setChallenge(true);
  changeEvent(1);
  deadline = performance.now() + 45000;
  if (!playing) toggleAudio();
  say(
    "Kumpulkan 3 cap berbeda dalam 45 detik. Buka buku untuk memilih stan.",
    3400,
  );
  tickRound();
}
function tickRound() {
  if (!sprint) return;
  const secs = Math.max(0, Math.ceil((deadline - performance.now()) / 1000));
  stamp.textContent =
    "★ " +
    stamps.size * 100 +
    "  ·  " +
    stamps.size +
    "/3 cap  ·  " +
    secs +
    " dtk";
  if (!secs) endRound(false);
}
function endRound(won) {
  if (!sprint) return;
  const secs = won
    ? Math.max(0, Math.ceil((deadline - performance.now()) / 1000))
    : 0;
  const score = stamps.size * 100 + secs * 5;
  sprint = false;
  pauseWalk();
  if (is3) $("drawer").close();
  for (const d of [venues, panel, queue]) d.close();
  if (score > best) {
    best = score;
    try {
      localStorage.setItem("neduh.best." + is3, best);
    } catch {}
  }
  stamp.hidden = true;
  note.hidden = true;
  $("endTitle").textContent = won ? "Menang! Lampion terbang" : "Waktu habis";
  $("scoreText").textContent =
    stamps.size +
    "/3 cap  ·  " +
    score +
    " poin\n" +
    (won ? "Bonus waktu +" + secs * 5 + "  ·  " : "") +
    "Rekor " +
    best;
  resultBox.showModal();
}
startMenu.oncancel = resultBox.oncancel = (e) => e.preventDefault();
$("startLive").onclick = () => {
  startMenu.close();
  changeEvent(0);
  if (!playing) toggleAudio();
};
$("startTown").onclick = () => {
  startMenu.close();
  changeEvent(2);
  if (!playing) toggleAudio();
};
$("startFair").onclick = $("retry").onclick = challenge;
$("chill").onclick = () => {
  resultBox.close();
  setChallenge(false);
  changeEvent(1);
};
$("homeBtn").onclick = $("backHome").onclick = home;
$("tryRace").onclick = challenge;
$("venueList")
  .querySelectorAll("button:not([id])")
  .forEach(
    (b, i) =>
      (b.onclick = () => {
        venues.close();
        setChallenge(false);
        changeEvent(i);
      }),
  );
if (is3) {
  const enter = document.createElement("button");
  enter.id = "startFPS";
  enter.textContent = "Tugu Jogja · FPS";
  $("startTown").before(enter);
  enter.onclick = () => {
    $("startTown").click();
    perspective(true, true);
  };
}
home();
if (is3 && location.hash === "#fps") {
  startMenu.close();
  changeEvent(2);
  perspective(true, true);
  window.addEventListener("pointerdown", (event) => {
    if (!playing && !music.contains(event.target)) toggleAudio();
  }, { once: true });
}

if (new URLSearchParams(location.search).get("mode") === "lite")
  $("switcher").replaceWith("WebGL 2 tidak aktif. Mode 2.5D dipilih.");
