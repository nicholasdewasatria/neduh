function free(x,z){
 if(edge(x,z))return false
 const a=offset(x),b=offset(z)
 if(a>7.5&&a<20.5&&b>7.5&&b<20.5)return false
 if(Math.abs(z+24)<1.05&&Math.abs(x)<43&&Math.abs((x+40)%8-4)<1.05)return false
 if(Math.abs(x)>22||Math.abs(z)>22)return true
 if(Math.max(Math.abs(x),Math.abs(z))<2.85)return false
 if(lights.some(([a,b,c])=>b===3.45&&Math.hypot(x-a,z-c)<.76))return false
 if(Math.hypot(Math.abs(x)-8,Math.abs(z)-18.6)<.8||Math.hypot(Math.abs(x)-20,Math.abs(z)-8)<.8)return false
 return !((x< -6.65&&z>9.2&&z<15.25&&x> -9)||(x>9.8&&x<13.75&&z< -6.45&&z> -9))
}
const cols=145,rows=197,cells=cols*rows
const wx=k=>k%cols-72,wz=k=>Math.floor(k/cols)-72
const grid=Uint8Array.from({length:cells},(_,k)=>Number(free(wx(k),wz(k))))
const back=new Int32Array(cells),frontier=new Int32Array(cells)
function route(x,z){
 const start=Math.round(player.x)+72+(Math.round(player.y)+72)*cols
 back.fill(-1);back[start]=start;frontier[0]=start
 let count=1,best=Infinity,target=start
 for(let i=0;i<count;i++){
  const k=frontier[i],d=(wx(k)-x)**2+(wz(k)-z)**2
  if(d<best){target=k;best=d;if(d<.25)break}
  for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
   let j=k+dx+dy*cols
   if(!grid[j]||back[j]>=0)continue
   if(dx&&dy&&(!grid[k+dx]||!grid[k+dy*cols]))continue
   back[j]=k;frontier[count++]=j
  }
 }
 path=[]
 while(target!==start){path.push([wx(target),wz(target)]);target=back[target]}
}
