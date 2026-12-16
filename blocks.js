const avenues=[-52,0,52],crossroads=[-52,0,52,104]
const tiles=[]
const offset=q=>Math.abs(q-52*Math.round(q/52))
const edge=(x,z)=>Math.abs(x)>71||z< -71||z>123
function localTile(x,z){
 const start=data.length
 box(x,0,z,40,.19,40,0x393856)
 for(let a of [-1,1]){
  box(x+19.9*a,.15,z,.2,.08,40,slate)
  box(x,.15,z+19.9*a,40,.08,.2,slate)
  for(let b of [-1,1]){
   const u=x+a*12,v=z+b*12
   if(Math.abs(u)<20&&Math.abs(v)<20)continue
   let h=4+Math.floor(rand()*4)*2
   box(u,.2,v,12,h,12,rand()<.5?0x323657:0x2f2947)
   box(u,h+.2,v,12.4,.32,12.4,slate);box(u+2,h+.52,v-1,3,.85,2.2,blue)
   for(let f of [-1,1]){
    for(let i=-4;i<6;i+=2)for(let y=1;y<h;y+=3){
     box(u+i,y,v+f*6,1,1.25,.08,rand()<.42?gold:dark)
     box(u+f*6,y,v+i,.08,1.25,1,rand()<.42?lamp:dark)
    }
    box(u+f*6,2.7,v,.24,.12,12,cyan)
    box(u,2.7,v+f*6,12,.12,.24,cyan)
   }
  }
 }
 const geometry=batch()
 tiles.push({x,z,geometry})
}
for(let x=-78;x<=78;x+=52)for(let z=-78;z<=130;z+=52)localTile(x,z)
for(const x of avenues)for(const z of crossroads){
 for(const a of [-1,1])for(let i=-5;i<=5;i++){
  roadMark(x+i,z+7.5*a,.54,1.65);roadMark(x+7.5*a,z+i,1.65,.54)
 }
 for(let j=11;j<=41;j+=3){
  roadMark(x,z+j,.11,1.45);roadMark(x+j,z,1.45,.11)
 }
}
batch()
function streamCity(){
 for(const tile of tiles)tile.geometry.visible=Math.hypot(player.x-tile.x,player.y-tile.z)<(low?79:101)
}
