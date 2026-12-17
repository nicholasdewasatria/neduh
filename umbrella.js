// The foreground has its own projection to keep the grip in reach on narrow screens.
const rigScene=new T.Scene(), rigCam=new T.OrthographicCamera(-1,1,1,-1,.1,8);
rigCam.position.z=4;
const canopy=new T.Group();
rigScene.add(canopy);
for(let i=0;i<8;i++){
  const a=(i-4)*.31, b=a+.31;
  const rim=x=>.829+x*x*.099;
  const panel=new T.BufferGeometry();
  const points=[a,rim(a),0,a+.155,rim(a+.155)+.021,0,b,rim(b),0,0,1.59,-.8];
  panel.setAttribute("position",new T.Float32BufferAttribute(points,3));
  panel.setIndex([0,1,3,1,2,3]);
  canopy.add(new T.Mesh(panel,new T.MeshBasicMaterial({color:[0xd07606,0xffad08,0xf89500,0xe48100][i%4],side:T.DoubleSide})));
  const rib=new T.Mesh(new T.BoxGeometry(.009,.72,.008),new T.MeshBasicMaterial({color:0x633318}));
  rib.rotation.z=Math.atan2(a,.76)*.68;
  rib.position.set(a-Math.sin(rib.rotation.z)*.36,rim(a)+Math.cos(rib.rotation.z)*.36,.02);
  canopy.add(rib);
  box(a,rim(a)-.015,.025,.018,.022,.02,0xffde80);
}
batch(canopy);
const grip=new T.Group();
rigScene.add(grip);
box(0,-.98,0,.044,2.14,.05,0x37212a);
box(-.021,-.98,.028,.008,2.14,.01,0xa06432);
box(.067,-1.26,.025,.26,.61,.29,0x26356b);
box(.067,-.84,.03,.27,.1,.3,0x435690);
box(.035,-.74,.01,.19,.295,.18,0xe28b55);
for(let i=0;i<4;i++)box(-.023,-.71+.066*i,.117,.153,.062,.092,0xf6aa65);
box(.06,-.622,.18,.09,.18,.084,0xffb66c);
batch(grip);
function drawUmbrella(){
  const stride=Math.sin(player.phase);
  const size=Math.min(1,W/H*1.32);
  rigCam.left=-W/H;rigCam.right=W/H;
  rigCam.updateProjectionMatrix();
  grip.scale.set(size,1,size);
  grip.position.x=W/H*.84+.012*stride;
  grip.rotation.z=.076;
  canopy.scale.x=W/H;
  canopy.position.y=.006*Math.sin(t*1.6)+.011*stride;
  renderer.autoClear=false;
  renderer.clearDepth();
  renderer.render(rigScene,rigCam);
  renderer.autoClear=true;
}
