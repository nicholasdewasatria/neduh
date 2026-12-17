// One point cloud, interleaved so eco mode still lights every spot.
const sparks = new T.BufferGeometry(),
  seeds = [],
  phases = [];
const pools = [
  [0, 0, 5, 6],
  [15.5, 18, 3, 3],
  [0, 0, 4, 9],
  [-9.2, 15, 1, 1.8],
  [8, -13, 1.8, 2.3],
  [-11, -10, 1.9, 4.6],
];
for (let i = 0; i < 96; i++) {
  const [x, z, r, h] = pools[i % pools.length],
    a = i * 2.39996;
  seeds.push(
    x + r * Math.cos(a),
    0.67 + (h * ((i * 37) % 97)) / 97,
    z + r * Math.sin(a),
  );
  phases.push(i * 1.713);
}
sparks.setAttribute("position", new T.Float32BufferAttribute(seeds, 3));
sparks.setAttribute("phase", new T.Float32BufferAttribute(phases, 1));
const sparkleTime = { value: 0 },
  sparkleSize = { value: 1 };
const wisps = new T.Points(
  sparks,
  new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { time: sparkleTime, scalePx: sparkleSize },
    vertexShader: `
  uniform float time,scalePx;
  attribute float phase;
  varying float pulse;
  varying vec3 tint;
  void main(){
    vec3 p=position+.39*vec3(sin(time*.61+phase),sin(time*.94+phase*4.),cos(time*.37+phase*2.));
    vec4 eye=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*eye;
    float a=.5+.5*sin(phase+time*(1.2+fract(phase)));
    pulse=a*a*a*a;
    if(projectionMatrix[3][3]==0.)pulse*=smoothstep(.9,3.,-eye.z)*(1.-smoothstep(24.,48.,-eye.z));
    tint=mix(vec3(1.,.66,.18),vec3(.35,.94,1.),step(.66,fract(phase)));
    gl_PointSize=scalePx*(.24+.76*pulse);
  }`,
    fragmentShader: `
  varying float pulse;
  varying vec3 tint;
  void main(){
    vec2 p=abs(gl_PointCoord-.5)*2.;
    float d=length(p);
    float star=max(0.,1.-min(p.x,p.y)*11.)*pow(max(0.,1.-d),2.);
    float halo=max(0.,1.-d);
    gl_FragColor=vec4(tint+.6*star,pulse*(.34*halo*halo+1.7*star));
  }`,
  }),
);
scene.add(wisps);
function sparkleFrame() {
  if (
    t >= nextChime &&
    eventMode === 2 &&
    !panel.open &&
    !venues.open &&
    !queue.open &&
    (charmToggle.checked || Math.hypot(player.x, player.y) < 23) &&
    !stall.open
  )
    chime();
  const elapsed = t - lastChime;
  const resonance =
    Math.exp(-elapsed * 6) + Math.exp(-Math.abs(elapsed - 0.32) * 8);
  charmFrame(resonance);
  wisps.visible = eventMode === 2 && Math.hypot(player.x, player.y) < 42;
  sparks.setDrawRange(0, low ? 42 : 96);
  sparkleTime.value = t;
  sparkleSize.value =
    (1 + resonance * 0.52) * clamp(view.height * (fps ? 0.044 : 0.031), 12, 42);
}

let chimeBus,
  lastChime = -100,
  nextChime = 0,
  phrase = 0;
function chime(discovery = false) {
  if (
    !playing ||
    !chimeBus ||
    document.hidden ||
    ac.state !== "running" ||
    eventMode !== 2 ||
    t - lastChime < 1.55 ||
    !$("chimeVol").valueAsNumber
  )
    return;
  lastChime = t;
  nextChime = t + 23 + Math.random() * 14;
  // A pair of soft strikes. The slightly inharmonic overtone dies first.
  const notes = discovery
    ? [987.77, 1479.98]
    : [
        [739.99, 1108.73],
        [659.26, 987.77],
        [830.61, 1244.51],
      ][phrase++ % 3];
  notes.forEach((hz, i) => {
    const at = ac.currentTime + i * 0.32;
    for (const partial of [1, 2.73]) {
      const oscillator = ac.createOscillator(),
        envelope = ac.createGain();
      oscillator.frequency.value = hz * partial;
      const tail = partial === 1 ? 2.05 : 0.49;
      const peak =
        (partial === 1 ? 0.09 : 0.015) *
        (i ? 0.73 : 1) *
        (discovery ? 1 : 0.68);
      envelope.gain.setValueAtTime(0, at);
      envelope.gain.linearRampToValueAtTime(peak, at + 0.014);
      envelope.gain.exponentialRampToValueAtTime(0.00001, at + tail);
      oscillator.connect(envelope).connect(chimeBus);
      oscillator.start(at);
      oscillator.stop(at + tail + 0.01);
    }
  });
}

// A single camera-facing glass charm, unlocked at the shop.
const charmToggle = $("wearStar");
try {
  $("starOption").hidden = localStorage.getItem("neduh.star") === null;
  charmToggle.checked = localStorage.getItem("neduh.star") === "on";
} catch {}
function saveCharm() {
  try {
    localStorage.setItem("neduh.star", charmToggle.checked ? "on" : "off");
  } catch {}
}
charmToggle.onchange = saveCharm;
const starGeometry = new T.BufferGeometry();
starGeometry.setAttribute(
  "position",
  new T.Float32BufferAttribute([0, 0, 0], 3),
);
const starCharm = new T.Points(
  starGeometry,
  new T.ShaderMaterial({
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    uniforms: { sizePx: { value: 50 } },
    vertexShader: `
 uniform float sizePx;
 void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=sizePx;}`,
    fragmentShader: `
 void main(){
   vec2 p=abs(gl_PointCoord-.5)*2.;
   float core=1.-smoothstep(.57,.67,sqrt(p.x)+sqrt(p.y));
   float halo=exp(-length(p)*4.7);
   float glint=max(0.,1.-min(p.x,p.y)*32.)*max(0.,1.-length(p)*1.1);
   gl_FragColor=vec4(vec3(.45,.85,1.)+vec3(.65,.25,0.)*core,core+glint+halo*.84);
 }`,
  }),
);
scene.add(starCharm);
function charmFrame(resonance) {
  starCharm.visible =
    charmToggle.checked && !stall.open && eventMode === 2 && !rest;
  if (!starCharm.visible) return;
  if (fps)
    starCharm.position
      .set(0.39 + 0.05 * Math.sin(t), 0.31 + 0.08 * Math.sin(t * 1.76), -0.18)
      .unproject(eye);
  else
    starCharm.position.set(
      player.x + 0.91,
      3.5 + 0.22 * Math.sin(t * 1.76),
      player.y + 0.4,
    );
  starCharm.material.uniforms.sizePx.value =
    clamp(view.height * 0.085, 28, 72) * (1 + resonance * 0.38);
}
