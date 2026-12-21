// Living Jogja: one nearby encounter, one shared marker, no world-wide entity loop.
const livingTypes = new Map(),
  livingSites = [];
let living = null,
  nextLiving = 0,
  livingScan = 0;
const livingRoot = new T.Group();
livingRoot.visible = false;
cityGroup.add(livingRoot);
const livingMark = makeBadge(0, 0, "✦", "#80f7de");
badges.pop();
account.living ??= {};
function livingAllowed() {
  return (
    eventMode === 2 &&
    !casualRideMode &&
    !startMenu.open &&
    !cruise &&
    cinemaAt === null &&
    !runBike &&
    !jobPin &&
    activeQuest < 0 &&
    !introActive() &&
    finaleAt === null &&
    account.livingEnabled !== false
  );
}
function registerLiving(def, sites) {
  livingTypes.set(def.id, def);
  for (const [x, z] of sites) livingSites.push({ def, x, z, retry: 0 });
}
function livingBook() {
  cityPanel(
    "Living Jogja",
    "<p>Dekati tanda bintang hijau, lalu berhenti. Semua kejadian boleh dilewati. Auto Ride dan Motoran Santai bebas kejadian.</p>",
  );
  for (const def of livingTypes.values()) {
    const row = document.createElement("p");
    row.textContent =
      (account.living[def.id] ? "✓ " : "✦ ") + def.name + " · " + def.hint;
    entries.append(row);
  }
  cityChoice(
    account.livingEnabled === false
      ? "Aktifkan kejadian"
      : "Nonaktifkan kejadian",
    () => {
      account.livingEnabled = account.livingEnabled === false;
      citySaveNow();
      panel.close();
    },
  );
}
function dropLiving(delay = 8) {
  if (!living) return;
  if (roadsideTarget === living) {
    roadsideTarget = null;
    roadsideAction.hidden = true;
  }
  livingRoot.clear();
  livingRoot.visible =
    livingMark.sprite.visible =
    livingMark.circle.visible =
      false;
  living = null;
  nextLiving = t + delay;
}
function finishLiving(e, text, bonus = 0) {
  if (e !== living) return;
  const first = !account.living[e.def.id];
  account.living[e.def.id] = (account.living[e.def.id] || 0) + 1;
  if (first && bonus) payment(bonus, e.def.name);
  else citySaveNow();
  panel.close();
  dropLiving(18);
  chime(true);
  say(text + (first && bonus ? " · +" + rupiah(bonus) : ""), 3200);
}
function livingChoice(e, label, fn, main = false) {
  cityChoice(
    label,
    () => {
      if (e === living && livingAllowed()) fn();
    },
    main,
  );
}
function startLiving(site) {
  const { def, x, z } = site;
  const e = (living = { def, x, z, start: t, action: def.action });
  livingRoot.position.set(x, elevation(z), z);
  livingRoot.visible = true;
  def.spawn(e);
  site.retry = t + 105;
}
function livingFrame(dt, allowed) {
  if (!allowed) {
    dropLiving();
    return;
  }
  if (
    panel.open ||
    drawer.open ||
    rest ||
    stall.open ||
    wardrobe.open ||
    venues.open ||
    queue.open
  ) {
    if (living) roadsideAction.hidden = true;
    return;
  }
  if (!living) {
    if (encounter || t < nextLiving || t < livingScan) return;
    livingScan = t + 0.65;
    const choices = livingSites.filter(
      (s) =>
        s.retry <= t &&
        Math.hypot(player.x - s.x, player.y - s.z) < (mounted ? 52 : 29) &&
        (!s.def.when || s.def.when()) &&
        (!missionPin ||
          Math.hypot(missionPin[0] - s.x, missionPin[1] - s.z) > 9),
    );
    if (!choices.length) return;
    const site = choices[Math.floor(Math.random() * choices.length)];
    if (Math.random() > (site.def.chance?.() ?? 0.8)) {
      site.retry = t + 15;
      return;
    }
    startLiving(site);
  }
  const e = living;
  if (
    t - e.start > 110 ||
    framingPhoto ||
    (missionPin && distanceTo(missionPin) < 6)
  )
    return dropLiving();
  e.def.frame?.(e, dt);
  if (!living) return;
  const d = Math.hypot(player.x - e.x, player.y - e.z);
  if (d > 65) return dropLiving();
  const y = elevation(e.z);
  livingRoot.position.set(e.x, y, e.z);
  livingMark.sprite.visible = livingMark.circle.visible = d < 46;
  livingMark.sprite.position.set(
    e.x,
    y + (e.def.height || 2.65) + 0.1 * Math.sin(t * 2),
    e.z,
  );
  livingMark.sprite.scale.setScalar(clamp(d * 0.11, 0.8, 2.6));
  livingMark.circle.position.set(e.x, y + 0.24, e.z);
  roadsideTarget = e;
  roadsideAction.hidden = d > (mounted ? 15 : 6);
  const label = Math.abs(speedBike) > 2 ? "↓ " + e.def.name : e.action;
  if (roadsideAction.textContent !== label) roadsideAction.textContent = label;
}
function livingAction() {
  if (!living || !livingAllowed()) return;
  if (Math.abs(speedBike) > 2) return say("Rem dulu untuk berhenti");
  living.def.open(living);
}
const shelterCat = roadsideCat.clone();
registerLiving(
  {
    id: "cat",
    name: "Kucing berteduh",
    hint: "Teras minimarket saat hujan",
    action: "Sapa kucing",
    when: () => roadRain > 0.22,
    chance: () => (roadRain > 0.7 ? 0.97 : 0.72),
    spawn() {
      livingRoot.add(shelterCat);
    },
    frame(e) {
      shelterCat.rotation.y = Math.atan2(player.x - e.x, player.y - e.z);
      shelterCat.position.y = 0.08 + 0.024 * Math.sin(t * 4);
    },
    open(e) {
      cityPanel(
        e.def.name,
        "<p>Kucing putih mundur saat didekati. Bagaimana kamu mengajaknya keluar?</p>",
      );
      livingChoice(e, "Dekati perlahan", () => {
        cityPanel("Kucing mulai mendekat", "<p>Ia mengendus tanganmu.</p>");
        livingChoice(
          e,
          "Elus kepalanya",
          () => {
            bikeTone(630, 0.33, 0.07);
            finishLiving(e, "Kucing mendengkur · jejak tersimpan");
          },
          true,
        );
      });
      livingChoice(e, "Panggil keras", () => {
        panel.close();
        say("Ia terkejut. Coba lebih pelan.");
      });
    },
  },
  [
    [-4.7, -101],
    [10, -7],
  ],
);
