// Generate reusable clips once, with no audio requests or per-drop nodes.
let canopyGain,
  stepGain,
  footClips,
  underCanopy = false,
  pace = 0,
  lastFoot = 0;
function makeAmbience() {
  const rate = 24000;
  function clip(duration, fill) {
    const buffer = ac.createBuffer(1, Math.floor(rate * duration), rate);
    fill(buffer.getChannelData(0));
    return buffer;
  }
  const patter = clip(6, (samples) => {
    for (let i = 0; i < 520; i++) {
      const start = Math.floor(Math.random() * samples.length);
      const strength = 0.035 + Math.pow(Math.random(), 4) * 0.26;
      const tone = 370 + Math.random() * 920;
      for (let j = 0; j < 1200; j++) {
        const x = j / rate;
        const tap =
          Math.sin(6.283 * tone * x) * 0.65 + (Math.random() - 0.5) * 1.35;
        samples[(start + j) % samples.length] +=
          tap * strength * Math.exp(-110 * x);
      }
    }
  });
  const source = ac.createBufferSource();
  source.buffer = patter;
  source.loop = true;
  canopyGain = ac.createGain();
  canopyGain.gain.value = 0;
  source.connect(canopyGain).connect(rainBus);
  source.start();
  stepGain = ac.createGain();
  stepGain.connect(ac.destination);
  footClips = [false, true].map((wet) =>
    clip(0.23, (samples) => {
      let smooth = 0;
      for (let i = 0; i < samples.length; i++) {
        const x = i / rate;
        const noise = Math.random() * 2 - 1;
        smooth += 0.17 * (noise - smooth);
        const heel =
          Math.sin(6.283 * x * (110 - 140 * x)) * 0.47 * Math.exp(-29 * x);
        const scuff = smooth * 1.35 * Math.exp(-21 * x);
        const splash = wet
          ? noise * 0.12 * Math.exp(-24 * Math.abs(x - 0.052))
          : 0;
        samples[i] = (heel + scuff + splash) * Math.min(1, x * 300);
      }
    }),
  );
}
function streetSound(distance) {
  if (!ac) return;
  const covered =
    fps && eventMode === 2 && !stall.open && !sheltered(player.x, player.y);
  if (covered !== underCanopy) {
    canopyGain.gain.setTargetAtTime(covered ? 1.42 : 0, ac.currentTime, 0.12);
    underCanopy = covered;
  }
  if (!playing || eventMode !== 2 || !distance || ac.state !== "running") {
    pace = 0;
    return;
  }
  const stride = running || keys.shift ? 2.55 : 1.75;
  pace += distance;
  if (pace < stride || ac.currentTime - lastFoot < 0.19) return;
  pace %= stride;
  lastFoot = ac.currentTime;
  const step = ac.createBufferSource();
  const wet = !onPavement(player.x, player.y);
  step.buffer = footClips[Number(wet)];
  step.playbackRate.value = 0.89 + 0.22 * Math.random();
  step.connect(stepGain);
  step.start();
}
