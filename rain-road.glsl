uniform sampler2D tex;
uniform vec2 sz;
uniform float tick;
uniform bool street;
uniform sampler2D roadMap;
uniform float haze, fogRange, wetness;
varying vec3 pos;
varying vec2 road;
float hash(vec2 p){
  vec3 v=fract(p.xyx*.1031);
  v+=dot(v,v.yzx+33.33);
  return fract((v.x+v.y)*v.z);
}
float noise(vec2 p){
  vec2 a=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),
             mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);
}
void main(){
  vec2 uv=gl_FragCoord.xy/sz;
  vec2 p=pos.xz;
  float dist=length(cameraPosition.xz-p);
  float fade=street ? 1.-smoothstep(9.,34.,dist) : 1.;
  float pool=noise(p*.73);
  float wave=noise(p*vec2(3.,10.)+vec2(0.,tick*.75));
  float fine=sin(p.y*52.+wave*7.+tick*2.);
  float shift=(wave-.5)*.035+fine*.003;
  float ripple=0.;
  if(street && dist<17.){
    vec2 cell=p*.78;
    float seed=hash(floor(cell));
    float age=fract(tick*(.82+.61*seed)+seed*31.);
    vec2 center=.25+.5*vec2(seed,fract(seed*19.));
    float delta=length(fract(cell)-center)-age*(.16+.09*seed);
    float ring=min(abs(delta),abs(delta+.041)+.007);
    ripple=(1.-smoothstep(.001,.016,ring))*(1.-age)*smoothstep(0.,.06,age);
  }
  vec2 st=uv+fade*vec2(.002*(pool-.5),shift+ .018*ripple);
  vec2 dy=vec2(.001,.009+.012*pool);
  vec3 ref=texture2D(tex,st).rgb*.34;
  ref+=(texture2D(tex,st+dy).rgb+texture2D(tex,st-dy).rgb)*.23;
  ref+=(texture2D(tex,st+dy*2.).rgb+texture2D(tex,st-dy*2.).rgb)*.10;
  vec3 base=vec3(.035,.047,.109)+pool*.028;
  base+=(hash(floor(p*64.))-.5)*.036*fade;
  vec3 light=sqrt(max(ref-.009,vec3(0.)));
  vec3 c=base+light*(.39+.205*wetness+.32*pool+.09*wave)*mix(.35,1.,fade);
  c+=vec3(.46,.21,.04)*exp(-.54*length(abs(p)-6.55));
  c+=vec3(.38,.13,.01)*exp(-1.55*abs(length(p)-4.55));
  // Long glints in the shallows, aligned with the island and lanterns.
  if(street && length(p)<24.){
    vec2 dir=normalize(cameraPosition.xz+vec2(.0001));
    float across=dot(p,vec2(dir.y,-dir.x)) + (wave-.5)*.38;
    float strip=exp(-abs(across)*1.6);
    float lamps=exp(-abs(abs(across)-3.5)*4.);
    float streak=(.38+.62*wave+.13*fine)*(1.-smoothstep(4.,24.,length(p)));
    c+=vec3(.76,.35,.025)*streak*(strip+lamps);
  }
  c+=vec3(.31,.45,.62)*ripple*fade*wetness;
  if(p.x>6.&&p.x<14.&&p.y>=30.&&p.y<72.){
    vec2 seam=fract(p*vec2(1.25,1.9));
    c=(c*1.12+vec3(.17,.135,.126)+vec3(.31,.17,.035)*wave*exp(-abs(p.x-10.75)*1.5))*mix(.71,1.,step(.026,min(seam.x,seam.y)));
  }
  if(p.y < -161. && p.y > -3770.){
    float d=-p.y;
    float base=min(780.,max(0.,(d-154.)*.565))+max(0.,d-2080.)*.15;
    float u=2.*(160.+p.x-base);
    float side=texture2D(roadMap,vec2((u+.5)/640.,(d+.5)/3771.)).r*12.75;
    if(u<0.||u>639.)side=15.;

    float verge=smoothstep(road.y-.15,road.y,side);
    if((abs(p.x-910.)<10.&&abs(d-3711.)<13.)||(abs(p.x-1078.)<8.&&abs(d-3716.)<7.))verge=0.;
    if(abs(d-1642.)<6.&&p.x>776.&&p.x<road.x)verge=0.;
    if(abs(p.y+2860.)<4.&&p.x>road.x&&p.x<road.x+35.)verge=0.;
    bool shops=abs(p.y+270.)<25.||abs(p.y+370.)<25.||abs(p.y+520.)<55.||(p.x>0.&&abs(p.y+645.)<20.);
    float stripe=abs(side-road.y+.48);
    float mark=1.-smoothstep(.045,.1+min(.3,dist*.005),stripe);
    if(mod(-p.y,6.)<2.8)mark+=1.-smoothstep(.08,.48,side);
    float lightPool=exp(-.22*length(vec2(p.x-road.x+(mod(-p.y+12.,48.)<24.?road.y:-road.y),mod(p.y+12.,24.)-12.)));
    c=mix(c,vec3(.055,.16,.145)*(.6+pool*.6),verge)+vec3(.98,.65,.27)*lightPool*.82+vec3(.47,.43,.36)*mark;
    if(shops && side>road.y && side<road.y+4.){
      vec2 paving=fract(p*vec2(1.5,1.));
      vec3 brick=vec3(.15,.14,.20)+.095*light+vec3(.31,.18,.07)*smoothstep(6.,10.,side)*(.46+.54*pool);
      c=mix(brick*.76,brick,smoothstep(.0,.035,min(paving.x,paving.y)));
    }
  }
  if(abs(p.y+2860.)<18.&&p.x>road.x+25.){
 float shore=length((p-vec2(road.x+42.,-2860.))/vec2(10.,16.));
 if(shore<1.)c=vec3(.03,.16,.19)+light*.55+wave*.09+ripple*.46;
 }
 if(p.y < -3680.){
   float pond=length((p-vec2(1099.,-3704.))/vec2(13.,17.));
   if(pond<1.)c=base+light*(.7+wave*.4)+vec3(.03,.12,.17)+ripple*.42;
  }
  if(street&&haze>0.){
    float fog=smoothstep(8.+45.*(1.-haze),fogRange,dist);
    c=mix(c,vec3(.376,.498,.588),fog*min(1.,haze*3.));
  }
  if(p.y>124.){
    float side=abs(p.x);
    if(p.y<360.){
      float w=(p.y>198.&&p.y<262.)?15.:6.;
      if(side>w)c=vec3(.065,.16,.125)*(.74+.4*pool);
      if(abs(side-w+.28)<.075)c=vec3(.51,.48,.38);
    }else{
      float surf=p.y-398.+sin(tick*.9+pool*.65)*1.55+pool*.65;
      c=mix(c,vec3(.33,.255,.21)*(.86+.3*pool),.78);
      if(surf>0.)c=vec3(.04,.13,.22)+wave*.09+light*.38+vec3(.31,.33,.4)*pow(max(0.,cos(surf*1.26+wave*2.2+tick*1.2)),12.);
      if(abs(surf)<.36)c+=vec3(.46,.53,.6);
    }
  }
  gl_FragColor=vec4(c,1.);
}
