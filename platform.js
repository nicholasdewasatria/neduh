// Platform 1 lies behind the historic eastern entrance. Keep the canopy separate
// so that the overhead view can see the people and platform furniture.
let stationRoof;
landmark(-31, 35, (g) => {
  const teal = 0x174350,
    wood = 0x985335;
  box(-32, 5.14, 36.75, 26, 0.22, 11.5, 0x24304a);
  for (let j = 0; j < 7; j++) {
    box(-20 - j * 4, 4.92, 36.75, 0.19, 0.23, 11.4, teal);
    for (const side of [-1, 1]) {
      box(-20 - j * 4, 4.82, 36.75 + side * 2.8, 2.82, 0.11, 0.27, lamp);
    }
  }
  stationRoof = batch(g);
  box(-32, 0.19, 36.75, 26, 0.06, 11.5, 0x615973);
  for (let i = 0; i < 26; i++) {
    const x = -44.5 + i;
    box(x, 0.25, 36.75, 0.978, 0.012, 11.45, i % 2 ? 0x746976 : 0x796e79);
    box(x, 0.2, 29.2, 0.35, 0.04, 2.8, 0x70504c);
    box(x, 0.27, 31.97, 0.94, 0.024, 0.28, gold);
    box(x, 0.26, 31.17, 0.97, 0.03, 0.21, i % 2 ? ink : cream);
  }
  box(-32, 0.19, 29.06, 26, 0.014, 3.86, 0x272537);
  for (const z of [28.31, 29.89]) box(-32, 0.24, z, 26, 0.11, 0.12, 0xb0b4ce);
  barrier(-32, 27.7, 26, 6.88);
  for (let i = 0; i < 7; i++) {
    const x = -20 - i * 4;
    box(x, 0.2, 25.8, 3.97, 3.76, 0.35, 0x50394c);
    box(x, 1.26, 26, 3.5, 1.87, 0.08, 0x172345);
    for (const a of [-1, 1])
      box(x + a, 1.34, 26.1, 0.38, 1.62, 0.12, i % 3 ? gold : 0x437297);
    box(x, 3.88, 25.8, 4, 0.29, 1.2, teal);
  }
  barrier(-32, 25.8, 26, 0.46);
  for (const x of [-44.65, -19.35]) {
    box(x, 0.2, 29, 0.52, 4.6, 3.96, ink);
    box(x, 4.8, 29, 0.65, 0.58, 4.46, teal);
  }
  for (const x of [-43, -37, -29, -21]) {
    box(x, 0.23, 39.93, 0.26, 4.79, 0.26, teal);
    box(x, 0.23, 39.93, 0.54, 0.87, 0.54, 0x345362);
    barrier(x, 39.93, 0.54, 0.54);
    box(x, 3, 39.93, 0.52, 0.65, 0.52, lamp);
    shine(x, 3.25, 39.93, "#ffa130", 2);
  }
  for (const x of [-39.5, -31.8, -24.7]) {
    for (let j = 0; j < 4; j++) {
      box(x, 0.7, 39 + j * 0.18, 3.34, 0.085, 0.16, wood);
      box(x, 0.86 + 0.16 * j, 39.6, 3.34, 0.13, 0.12, wood);
    }
    for (const a of [-1, 1])
      box(x + 1.36 * a, 0.24, 39.3, 0.11, 0.47, 0.72, ink);
    barrier(x, 39.31, 3.4, 0.82);
  }
  for (const x of [-43, -34.7, -21.3]) {
    planter(x, 38.9);
    barrier(x, 38.9, 0.75, 0.75);
  }
  for (const x of [-40, -25]) {
    box(x, 3.69, 31.7, 4.25, 0.77, 0.14, 0x162344);
    printBoard(
      g,
      x,
      4.07,
      31.8,
      0,
      4.15,
      0.69,
      "YOGYAKARTA",
      "#102c45",
      "#ffebac",
    );
    for (const a of [-1, 1])
      box(x + a * 1.6, 4.43, 31.7, 0.05, 0.64, 0.05, ink);
  }
  // Ticket counter, vending kiosk and wall map.
  for (const [x, z, c] of [
    [-21.4, 32.77, 0x255c7b],
    [-35.95, 39, 0xc3333e],
  ]) {
    box(x, 0.25, z, 1.25, 2.25, 0.83, c);
    barrier(x, z, 1.25, 0.83);
    const side = z > 35 ? -1 : 1;
    box(x, 1.05, z + 0.43 * side, 1, 0.99, 0.06, ink);
    for (let j = 0; j < 6; j++)
      box(
        x + ((j % 3) - 1) * 0.26,
        1.2 + 0.38 * Math.floor(j / 3),
        z + 0.47 * side,
        0.16,
        0.27,
        0.06,
        [gold, cyan, pink][j % 3],
      );
    box(x, 2.17, z + 0.43 * side, 0.92, 0.18, 0.1, lamp);
    box(x, 0.58, z + 0.43 * side, 0.69, 0.23, 0.1, ink);
  }
  printBoard(g, -21.4, 2.84, 32.85, 0, 2, 0.49, "TIKET", "#12274a", "#ffe598");
  box(-42.8, 0.25, 34, 1.8, 0.99, 0.9, wood);
  barrier(-42.8, 34, 1.8, 0.9);
  printBoard(g, -42.8, 0.81, 34.49, 0, 1.7, 0.46, "INFO", "#153847", "#ffe793");
});
const platformSpots = [
  [
    -23,
    37,
    "Peron 1",
    "Cek waktu kereta",
    "Di balik garis kuning, dua rel berkilau diterpa hujan.",
    0.71,
  ],
  [
    -21,
    34,
    "Mesin tiket",
    "Cetak tiket",
    "Tiket Peron 1 tersimpan di saku.",
    0.25,
  ],
  [
    -32,
    38,
    "Bangku peron",
    "Duduk menunggu",
    "Hujan menari di sepanjang rel.",
    0,
  ],
  [
    -36,
    38,
    "Mesin minuman",
    "Ambil minuman",
    "Teh hangat jatuh ke baki mesin.",
    Math.PI,
  ],
  [
    -43,
    36,
    "Loket informasi",
    "Tanya petugas",
    "Kereta malam berhenti di jalur satu.",
    0,
  ],
];
const railMemory = new Map();
function railAction(i) {
  const spot = railMemory.get(i);
  if (!spot) return false;
  if (spot === platformSpots[0] || spot === platformSpots[4]) {
    say("KA Neduh · Jalur 1 · " + railStatus());
    return true;
  }
  if (spot === platformSpots[2]) {
    if (fps) {
      aim = 0;
      pitch = 0.025;
    }
    relax();
  } else say(spot[4]);
  return true;
}
// Each coach is assembled in station coordinates. Clip its box extents at the
// two tunnel mouths on the CPU so no piece slides through the lobby or road.
const railCycle = 48;
let railTime = 0,
  railActive = false,
  railPhase = -1;
function railStatus() {
  if (railTime < 6) return "Masuk dalam " + Math.ceil(6 - railTime) + " dtk";
  if (railTime < 15) return "Kereta masuk";
  if (railTime < 31)
    return "Berangkat dalam " + Math.ceil(34 - railTime) + " dtk";
  if (railTime < 34) return "Pintu menutup";
  if (railTime < 43) return "Kereta berangkat";
  return "Masuk dalam " + Math.ceil(54 - railTime) + " dtk";
}
let ledStatus = "";
const railGroup = new T.Group();
cityGroup.add(railGroup);
const departureBoard = printBoard(railGroup, -32, 3.93, 31.88, 0, 6.3, 0.93);
box(-32, 3.44, 31.8, 6.48, 1, 0.1, 0x153041);
for (const x of [-34, -30]) box(x, 4.44, 31.8, 0.09, 0.73, 0.08, 0x184953);
batch(railGroup);
function displayDeparture() {
  const status = railStatus();
  if (ledStatus === status) return;
  ledStatus = status;
  const c = departureBoard.image.getContext("2d");
  c.fillStyle = "#111d36";
  c.fillRect(0, 0, 512, 128);
  c.textAlign = "center";
  c.fillStyle = "#94e2dc";
  c.font = "bold 36px monospace";
  c.fillText("1   •   KA NEDUH", 256, 43);
  c.fillStyle = "#ffca53";
  c.font = "bold 49px monospace";
  c.fillText(status.toUpperCase(), 256, 103, 485);
  departureBoard.needsUpdate = true;
}
const doorCenters = [-37.7, -26.3];
const sliding = new Map();
for (const center of doorCenters) {
  const z = 29.06;
  box(center, 0.53, z, 11.22, 0.54, 2.75, 0x24304a);
  box(center, 3.52, z, 11.2, 0.22, 2.83, 0x8994a5);
  box(center, 3.74, z, 10.91, 0.14, 2.55, cream);
  box(center, 3.88, z, 4, 0.18, 1.6, slate);
  box(center, 1, 27.82, 11.18, 2.54, 0.16, 0xffd695);
  box(center, 0.83, 29.4, 11.18, 0.26, 2.18, 0x68524d);
  for (const s of [-1, 1]) {
    const mid = center + s * 3.12;
    box(mid, 0.86, 30.34, 4.86, 2.68, 0.21, 0xf4ecde);
    box(mid, 1.18, 30.46, 4.86, 0.25, 0.08, 0xe44a23);
    box(mid, 1.49, 30.46, 4.86, 0.12, 0.08, 0x264369);
    box(mid, 3.23, 30.46, 4.86, 0.13, 0.08, 0xd64720);
    box(center + s * 5.51, 0.78, z, 0.18, 2.76, 2.8, ink);
    for (let j = 0; j < 3; j++) {
      const x = center + s * (1.5 + 1.59 * j);
      box(x, 1.86, 30.48, 1.42, 1.12, 0.06, 0x1e2840);
      box(x, 1.97, 30.52, 1.24, 0.89, 0.05, j === 0 ? 0xffde83 : 0xffedbc);
      box(x, 1.97, 30.56, 1.24, 0.17, 0.04, 0x865d55);
      if (j !== 1) {
        box(x, 2.1, 30.57, 0.59, 0.31, 0.03, 0x523e50);
        box(x, 2.36, 30.57, 0.36, 0.33, 0.03, 0x473149);
      }
    }
    for (let j = 0; j < 2; j++) {
      const x = center + s * (3.5 + j * 0.92);
      box(x, 0.33, z, 0.79, 0.81, 2.58, ink);
      box(x, 0.44, 30.38, 0.53, 0.53, 0.12, 0x4a5262);
    }
    const first = data.length;
    box(center + s * 0.35, 1.03, 30.35, 0.68, 2.15, 0.12, 0xed6226);
    box(center + s * 0.35, 2, 30.42, 0.49, 0.92, 0.06, ink);
    box(center + s * 0.35, 2.08, 30.455, 0.37, 0.76, 0.04, 0xffd68b);
    for (let k = first; k < data.length; k++) sliding.set(k, s);
  }
  box(center, 3.17, 30.32, 1.39, 0.36, 0.18, 0x142641);
  box(center, 3.27, 30.43, 1.1, 0.12, 0.07, gold);
  box(center, 0.65, 30.48, 1.45, 0.16, 0.68, slate);
  box(center, 0.39, 30.76, 1.45, 0.14, 0.57, cream);
}
// Sloped-looking front cab with a dark windshield and amber headlamps.
box(-20.8, 1, 29.06, 0.6, 2.51, 2.68, cream);
box(-20.43, 1.83, 29.06, 0.26, 1.32, 2.38, 0x16304c);
box(-20.45, 0.68, 29.06, 0.41, 0.8, 2.69, 0xe6411b);
for (const z of [28.16, 29.96]) box(-20.2, 1.13, z, 0.12, 0.32, 0.42, lamp);
const coachParts = data;
const express = batch(railGroup);
express.frustumCulled = false;
express.instanceMatrix.setUsage(T.DynamicDrawUsage);
let lastOffset, lastDoor;
function rollTrain(offset, door) {
  express.visible = Math.abs(offset) < 25;
  if (!express.visible || (offset === lastOffset && door === lastDoor)) return;
  lastOffset = offset;
  lastDoor = door;
  for (let i = 0; i < coachParts.length; i++) {
    const [x, y, z, w, h, d] = coachParts[i];
    const u = x + offset + (sliding.get(i) || 0) * door * 0.695;
    const a = Math.max(-44.45, u - w / 2),
      b = Math.min(-19.65, u + w / 2);
    if (b <= a) m.makeScale(0, 0, 0);
    else m.makeScale(b - a, h, d).setPosition((a + b) / 2, y, z);
    express.setMatrixAt(i, m);
  }
  express.instanceMatrix.needsUpdate = true;
}
function platformFrame(dt) {
  railGroup.visible =
    eventMode === 2 &&
    Math.abs(player.y - 35) < (low ? 21 : 30) &&
    player.x < (low ? 0 : 8);
  if (!railGroup.visible) {
    if(railActive)silencePA();
    railActive = false;
    return;
  }
  const inside =
    player.x < -10 && player.x > -46 && player.y > 24 && player.y < 46;
  if (inside && !railActive) {
    railTime = 0;
    railPhase = -1;paIndex=-1;
  }
  if(!inside&&railActive){silencePA();railTime=0;paIndex=-1}
  railActive = inside;
  if (inside && !panel.open && !stall.open)
    railTime = (railTime + dt) % railCycle;
  const offset =
    railTime < 15
      ? -25 * ((15 - railTime) / 9) ** 2
      : railTime > 34
        ? 25 * ((railTime - 34) / 9) ** 2
        : 0;
  const door = clamp(Math.min(railTime - 15, 33.5 - railTime) / 1.35, 0, 1);
  rollTrain(offset, door);
  displayDeparture();
  const phase =
    railTime < 6
      ? 0
      : railTime < 15
        ? 1
        : railTime < 31
          ? 2
          : railTime < 34
            ? 3
            : 4;
  if(railPhase!==phase){
    railPhase=phase;
    if(phase===3 && playing && paGain && inside)for(let i=0;i<4;i++)railTone(910,ac.currentTime+i*.38,.19,.11);
  }
  passengerFrame();
  const message=railTime<4?-1:railTime<15?0:railTime<27?1:2;
  if(inside&&message!==paIndex){
    paIndex=message;
    if(message>=0)announce(message)
  }
}
// Local voice clips are decoded only on a visit with sound enabled.
const announcements=[
 ["masuk","KA Neduh akan masuk di jalur 1. Berdirilah di belakang garis kuning."],
 ["tiba","Selamat datang di Yogyakarta. Periksa kembali barang bawaanmu."],
 ["berangkat","KA Neduh segera berangkat. Selamat menikmati perjalanan."]
];
let paGain,paVoice,paSerial=0,paIndex=-1;
const paBuffers=[];
function stationVolume(){
 if(paGain)paGain.gain.setTargetAtTime($("paVol").valueAsNumber*.007,ac.currentTime,.03)
}
$("paVol").oninput=stationVolume;
function silencePA(){
 paSerial++;
 if(paVoice){paVoice.stop();paVoice=null}
}
function railTone(hz,at,duration,volume){
 const osc=ac.createOscillator(),env=ac.createGain();
 osc.frequency.value=hz;osc.connect(env).connect(paGain);
 env.gain.setValueAtTime(.001,at);env.gain.linearRampToValueAtTime(volume,at+.018);
 env.gain.exponentialRampToValueAtTime(.0001,at+duration);
 osc.start(at);osc.stop(at+duration)
}
async function announce(index){
 silencePA();
 if(!rest)say(announcements[index][1],4300);
 if(!playing||!ac||!$("paVol").valueAsNumber)return;
 if(!paGain){paGain=ac.createGain();paGain.connect(ac.destination);stationVolume()}
 const serial=paSerial,at=ac.currentTime;
 [523.25,659.26,783.99].forEach((hz,i)=>railTone(hz,at+.19*i,.88,.16));
 try{
 const audio=/*PA_CLIPS*/;
 const clip=await(paBuffers[index]??=ac.decodeAudioData(Uint8Array.from(atob(audio[index]),c=>c.charCodeAt(0)).buffer));
 if(serial!==paSerial||!playing||!railActive)return;
 paVoice=ac.createBufferSource();paVoice.buffer=clip;
 paVoice.connect(paGain);paVoice.start(Math.max(ac.currentTime,at+.78))
 }catch{paBuffers[index]=null}
}
// Two-way flow: alight before boarding. All suitcases, bodies and legs
// live in a single instance buffer, including the passengers on the far side.
const riders=[];
for(let i=0;i<8;i++){
 const first=data.length,coat=[0x256787,0xba432a,0xe5a041,0x346454,0x743e84,0xff7844,0x378aa6,0xb66c35][i];
 box(0,.57,0,.49,.64,.34,coat);
 box(0,1.2,0,.45,.45,.47,0xeeb280);
 box(0,1.51,0,.5,.19,.49,i%3?0x302132:0x594535);
 box(0,1.31,-.215,.49,.27,.1,ink);
 box(0,.72,-.226,.4,.47,.18,0x513643);
 for(const side of [-1,1]){
 box(.302*side,.68,0,.116,.48,.27,coat);
 box(.302*side,.62,.01,.12,.14,.23,0xf2ad7b);
 box(.116*side,1.34,.244,.06,.07,.026,ink)
 }
 const bag=i%2?0xb4474e:0x197b84;
 box(.46,.075,-.26,.36,.54,.26,bag);box(.46,.59,-.22,.06,.25,.05,ink);
 box(.407,.81,-.22,.22,.06,.06,ink);box(.46,.21,-.4,.27,.055,.03,cream);
 for(const s of [-1,1])box(.46+s*.13,0,-.26,.064,.092,.083,ink);
 const legs=data.length;
 for(const s of [-1,1]){
 box(s*.13,.05,0,.205,.55,.24,0x2e314a);
 box(s*.13,0,.045,.224,.11,.32,ink)
 }
 riders.push({first,legs,end:data.length})
}
const riderParts=data,riderMesh=batch(railGroup),riderPose=new T.Matrix4(),riderBox=new T.Matrix4();
riderMesh.frustumCulled=false;
riderMesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
let riderTick=-1;
function passengerFrame(){
 const tick=Math.floor(railTime*(low?12:22));
 const count=low?4:8;
 if(tick===riderTick&&riderMesh.count===riders[count-1].end)return;
 riderTick=tick;
 riderMesh.count=riders[count-1].end;
 for(let i=0;i<count;i++){
 const {first,legs,end}=riders[i];
 const inbound=i%2===1, lane=(i>>1)%2, door=doorCenters[lane],late=i>=4;
 const waitX=door+(late?-1.65:1.75),waitZ=late?34.5:33.17;
 let x=waitX,z=waitZ,dir=Math.PI,walk=0,visible=railActive;
 if(inbound){
 const u=railTime-16.55-(late?1.8:0);
 const dest=late?35.9:35.02;
 visible=u>=0&&u<(dest-29.45)/1.92+(-9-door)/1.96;
 z=Math.min(dest,29.45+u*1.92);
 x=door+Math.max(0,u-(dest-29.45)/1.92)*1.96;
 dir=z<dest?0:Math.PI/2;
 walk=1;
 }else{
 const u=railTime-21.7-(late?2.32:0);
 if(u<0){
 const dx=waitX+11,dz=waitZ-35;
 const progress=clamp((railTime-lane*.96-(late?2.33:0))*1.82/Math.abs(dx),0,1);
 x=-11+dx*progress;z=35+dz*clamp((-x-18)/Math.max(1,-waitX-18),0,1);
 if(railTime<lane*.96+(late?2.33:0))visible=false;
 if(progress<1){dir=Math.atan2(dx,dz);walk=1}
 }else{
 x=waitX+(door-waitX)*clamp(u/1.21,0,1);
 z=waitZ-1.61*Math.max(0,u-1.21);
 visible=z>=29.54;dir=u<1.21?Math.sign(door-waitX)*Math.PI/2:Math.PI;walk=1;
 }
 }
 const stride=walk*Math.sin(railTime*11+i);
 riderPose.makeRotationY(dir).setPosition(x,.26+Math.max(0,31.3-z)*.46+.03*Math.abs(stride),z);
 for(let j=first;j<end;j++){
 const [a,b,c,w,h,d]=riderParts[j];
 if(!visible)riderBox.makeScale(0,0,0);
 else{
 const step=j>=legs?stride*(a<0?.19:-.19):0;
 riderBox.makeScale(w,h,d).setPosition(a,b+Math.max(0,step)*.29,c+step).premultiply(riderPose)
 }
 riderMesh.setMatrixAt(j,riderBox)
 }
 }
 riderMesh.instanceMatrix.needsUpdate=true
}
