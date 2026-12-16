const districts=['Tugu Jogja','Prambanan','Stasiun Utara','Gang Sela','Malioboro','Little Tokyo','Kali Code','Monas']
function region(x,z){
 if(z< -26)return x< -18?1:2
 if(z<26)return x< -26?3:0
 if(z<70)return x<26?4:5
 return z<86?6:7
}
const accents=[0x2ad6ff,0xffc066,0xeb4647,0xfe9851,0xff9742,0xff2683,0x3dd6b9,0x65cfff]
function neighborhood(u,v){
 let k=region(u,v),color=accents[k],home=k===1||k===3||k===4
 let h=home?3.6+Math.floor(rand()*2)*2:k===7?7+Math.floor(rand()*4)*1.75:5+Math.floor(rand()*4)*2.5
 if(k===7&&Math.abs(u)<23){box(u,.19,v,12,.43,12,0x294638);for(let a of [-1,1])for(let b of [-1,1])tree(u+4*a,v+4*b);box(u,.6,v,6,.45,6,slate);box(u,1.06,v,5.5,.1,5.5,0x1c82ab);box(u,1.17,v,.39,2,.39,cyan);return} if(k===1){
 box(u,.2,v,12,.39,12,0x283d3c)
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(i||j)tree(u+4*i,v+4*j)
 for(let j=0;j<6;j++)box(u,.6+.45*j,v,4-j*.48,.45,4-j*.48,j%2?0x66526b:0x8e6947)
 box(u,3.3,v,.45,1,.45,gold)
 return
 }
 box(u,.2,v,12,h,12,home?0x58434c:k===7?0x232b48:0x31294c)
 box(u,h+.2,v,12.4,.32,12.4,home?0x743338:slate)
 if(home){
  for(let j=0;j<6;j++)box(u,h+.51+j*.38,v,12.3-j*1.72,.4,12.3-j*1.72,j%2?0x873b41:0x9c4943)
 }else{
  box(u+2,h+.52,v-1,3,.85,2.2,blue)
  box(u-3,h+.52,v,.14,1.7,.14,dark);box(u-3,h+2.22,v,.22,.21,.22,pink)
 }
 for(let f of [-1,1]){
  for(let i=-4;i<6;i+=2)for(let y=1;y<h-.8;y+=2.6){
   let c=rand()<.53?(k===7&&rand()<.55?0x6b99c7:gold):ink
   box(u+i,y,v+f*6,1.16,1.2,.08,c);box(u+f*6,y,v+i,.08,1.2,1.16,rand()<.55?lamp:ink)
  }
  box(u+f*6,2.7,v,.55,.15,12,color);box(u,2.7,v+f*6,12,.15,.55,color)
  if(home||k===5){
   for(let j=-5;j<=5;j++){
    box(u+j,2.63,v+f*6.3,.98,.33,1,j%2?color:0x8b3441)
    if(k===5&&j%2){box(u+j,1.8,v+f*6.58,.44,.63,.44,pink);box(u+j,2,v+f*6.58,.46,.15,.46,lamp)}
   }
   box(u,.2,v+f*6,1.4,2.35,.12,ink)
  }
 }
 if(k===5){
  for(let j=0;j<3;j++)box(u+6.09,3.35+j*.45,v,.13,.19,11,j===2?cyan:pink)
  sign(u,3,v+6.08,'RAMEN',0xda1752,.19)
 }else if(k===4||k===3)sign(u,2.99,v+6.09,k===3?'KOS':'SATE',0x975126,.14)
}
function districtDetails(){
 // Six-sided street blocks surround a continuous canal with three crossings.
 for(let x=-81;x<=81;x+=2){
  if(offset(x)<6)continue
  box(x,.19,78,2,.06,11.8,0x124360)
  for(let j=0;j<6;j++)box(x+rand()*1.6-.8,.25,73+rand()*10,rand()*1.4,.035,.12,j%3?0x2c7190:0x589bac)
  for(let z of [72.4,83.6]){
   box(x,.22,z,2,.34,.39,slate);box(x,.48,z,.23,.8,.23,blue);box(x,1.21,z,2,.12,.18,0xa69181)
   if(x%8===0)box(x,1.33,z,.38,.46,.38,lamp)
  }
 }
 for(let x of avenues){
  box(x,0,78,10,.32,12,0x624349)
  for(let a of [-1,1]){
   for(let j=0;j<=6;j++){
    box(x+4.8*a,.29,72+2*j,.31,1.6,.3,0xaa3535)
    box(x+4.8*a,1.9,72+2*j,.41,.22,.4,j%3?ink:gold)
   }
   for(let h of [.83,1.48])box(x+4.8*a,h,78,.18,.15,12,0xe74a33)
  }
  for(let j=0;j<23;j++)box(x,.32,72+j*.53,9.5,.025,.045,dark)
 }
 // Monas, lit from the base.
 for(let i=0;i<4;i++)box(0,i*.27,104,9-i*.8,.27,9-i*.8,cream)
 for(let j=0;j<6;j++)box(0,1.08+j*.28,104,3.8+j*.8,.28,3.8+j*.8,j===5?gold:white)
 for(let j=0;j<15;j++)box(0,2.76+j*.96,104,2.1-j*.055,.96,2.1-j*.055,cream)
 box(0,17.15,104,3.7,.54,3.7,white);box(0,17.69,104,2.3,.69,2.3,0x544963)
 box(0,18.38,104,3,.18,3,gold)
 for(let j=0;j<8;j++)box(Math.sin(j*.85)*.27,18.55+j*.31,104,1.52-j*.16,.32,1.5-j*.16,j%2?gold:0xff8124)
 for(let a of [-1,1])for(let b of [-1,1])box(a*3.8,1.1,104+b*3.8,.48,.48,.48,lamp)
 // Temple complex
 for(let q of [-1,0,1]){
  let x=-52+q*7,z=-52-Math.abs(q)*5
  for(let i=0;i<19;i++){
   let w=6.1-i*.3,dh=q?.47:.71
   box(x,i*dh,z,w,dh,w,i%2?0x594256:0x896655)
   for(let a of [-1,1])for(let b of [-1,1])box(x+w*.46*a,i*dh,z+w*.46*b,.35,.74,.35,i%4?0x553d50:0xba8251)
  }
  box(x,0,z+2.74,1.63,3.4,.46,ink)
  for(let i of [-1,1])box(x+i*1.47,.45,z+3,.35,.91,.37,gold)
 }
 // Railway concourse
 for(let j of [-1,1])for(let l of [-1,1])box(52+j*5,0,-52+l*2,.5,5,.5,blue)
 box(52,5,-52,13,.38,6,slate);box(52,5.39,-52,13,.21,6,pink)
 sign(52,4.08,-49,'STASIUN',0x21479b,.162)
 for(let a of [-1,1])box(52+a*4.1,0,-52,1.4,2.2,1.4,0x39869a)
 // Malioboro food market
 for(let n=0;n<5;n++){
  let x=-38+n*7,z=47.3
  box(x,0,z,4,1.2,1.87,0x8d4928)
  for(let a of [-1,1])box(x+a*1.92,0,z,.15,3,.15,0x583532)
  for(let j=-4;j<=4;j++)box(x+j*.52,3,z,.52,.24,2.9,j%2?0xff6544:cream)
  for(let j=-2;j<=2;j++)box(x+j*.67,1.22,z,.49,.29,.6,j%2?gold:pink)
  box(x,2.32,z,.48,.52,.48,lamp)
 }
 // Torii gateway
 for(let a of [-1,1]){box(52+4.4*a,0,52,.67,6,.67,0xeb392e);box(52+4.4*a,0,52,.88,1,.88,ink)}
 box(52,4,52,10.5,.55,.53,0xd52f31);box(52,5.88,52,12,.48,.9,0xf5442e);box(52,6.36,52,13,.35,1.14,ink)
 for(let x=-4;x<=4;x+=2){box(52+x,3,52,.64,.92,.56,roseTint());box(52+x,3.22,52,.66,.28,.57,lamp)}
 function roseTint(){return 0xdb173c}
}
districtDetails()
batch()

