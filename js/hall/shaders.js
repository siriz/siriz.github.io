// GLSL for the corridor. The hall is modelled straight and bent in the vertex shader;
// path() is the same curve for the camera and for hit tests.
import { Vector3 } from '../lib/three.module.min.js';
import { BEND } from './plan.js';

// Distance walked is -z. The curve turns each work's wall towards the visitor. bend: how much of it is left at a distance.
const [FROM, TO] = BEND;
export const bend = (s) => { const t = Math.min(1, Math.max(0, (s - FROM) / (TO - FROM))); return 1 - t * t * (3 - 2 * t); };
export const path = (x, y, z, out = new Vector3()) => { const k = bend(-z); return out.set(x + 2.2 * k * Math.cos(0.20944 * (-z - 14.5)), y - 0.8 * k * Math.cos(0.1 * (-z - 59)), z); };
export const PATH = `vec3 path(vec3 p){float k=1.-smoothstep(${FROM.toFixed(1)},${TO.toFixed(1)},-p.z);p.x+=2.2*k*cos(.20944*(-p.z-14.5));p.y-=.8*k*cos(.1*(-p.z-59.));return p;}`;
export const OUT = '\n#include <colorspace_fragment>\n';
// How far a place of a wall is from the edge of its letters (field.js). grow: their weight, 0 to 3, below 0 they close; zoom: the place that stays, and how much larger they are.
export const FIELD = (map) => `float field(vec2 p,float grow,vec3 zoom){vec4 s=texture2D(${map},(p/zoom.z+zoom.xy)/vec2(8.,6.)+.5);return (mix(mix(mix(s.x,s.y,clamp(grow,0.,1.)),s.z,clamp(grow-1.,0.,1.)),s.w,clamp(grow-2.,0.,1.))+min(grow,0.)*.3)*zoom.z;}`;

export const wallShader = (count, rooms, bare) => ({
  defines: { N: count, R: rooms, BARE: bare },
  vertexShader: `${PATH}
uniform vec3 centre[N],size[N],tint[N];uniform float lit[N],from;uniform vec4 room[R];attribute vec2 cell;
flat varying float own;varying vec2 g;varying vec3 glow,at;varying float sum;
void main(){at=position;at.z-=from;g=cell;glow=vec3(0.);sum=0.;
  // For each row of squares, half a unit long: how bright its room is there. -1: a gap, -2: the room of the years, which has no walls.
  float s=-at.z-.25;vec2 home=vec2(0.);own=-1.;
  for(int i=0;i<R;i++){vec4 r=room[i];if(s>r.x&&s<r.y){home=r.xy;own=i==BARE?-2.:r.z*smoothstep(0.,2.,r.w-s+r.x);}}
  for(int i=0;i<N;i++){float r=length(max(abs(at-centre[i])-size[i],0.)),k=(exp(-r*1.5)*.55+exp(-r*.5)*.3)*lit[i]*step(home.x,-centre[i].z)*step(-centre[i].z,home.y);glow+=tint[i]*k;sum+=k;}
  gl_Position=projectionMatrix*viewMatrix*vec4(path(at),1.);}`,
  fragmentShader: `uniform vec3 bg,ink,shape,zoom,shine;uniform float dark,camZ,dim,fade,reveal,lamp;uniform vec2 ring;uniform sampler2D word;
flat varying float own;varying vec2 g;varying vec3 glow,at;varying float sum;
${FIELD('word')}
float line(float c){float w=fwidth(c),d=abs(fract(c-.5)-.5);return (1.-smoothstep(w*.15,w*1.05,d))*(1.-smoothstep(.22,.7,w));}
void main(){
  if(own<-1.5)discard;
  float in_=step(0.,own),on=max(own,0.),l=max(line(g.x),line(g.y))*in_,d=max(0.,camZ-at.z),far=exp(-max(0.,d-6.)*.06);
  vec3 night=bg+(glow*.075+ink*.0035*on)*in_+l*(ink*mix(.028,.15,on)+glow*.5),hue=glow/max(sum,.001);
  vec3 day=mix(bg,bg*mix(vec3(1.),hue,.75),min(sum*.5,.5)*in_);day=mix(day,mix(ink,hue*.55,min(sum,.8)),l*mix(.13,.45,on));
  // Light falls through the letters of the next wall (shape: where it stands, their weight), from a lamp behind and above it.
  float a=shape.x+at.z;if(lamp>0.&&a>0.&&a<18.){float t=6./(6.+a),soft=.03+a*.03;vec2 p=vec2(at.x*t,7.+(at.y-7.)*t);
    float pool=smoothstep(-soft,soft,field(p,shape.y,zoom))*exp(-a*.12)*lamp*step(abs(p.x),4.)*step(abs(p.y),3.);night+=pool*(mix(ink,shine,.5)*.2+l*ink*.25);day=mix(day,shine*.8,pool*.4);}
  // The hall is drawn from the visitor outwards, with a bright leading edge.
  float edge=reveal*46.-3.,seen=1.-smoothstep(edge-2.,edge+1.,d),spark=exp(-abs(d-edge)*.55)*step(reveal,.999)*.75;
  spark+=exp(-abs(d-ring.x)*.7)*ring.y; // a ring of light walks ahead while the cue shows
  vec3 c=mix(day,night,dark);c=mix(bg,c,far*seen*dim*fade);
  gl_FragColor=vec4(mix(c,ink,l*min(spark,.9)),1.);${OUT}}`,
});

export const workShader = {
  vertexShader: `${PATH}
uniform vec4 front;uniform vec2 grip,tilt;uniform float lift,flex;varying vec2 v;varying vec3 q;varying float z,k;
void main(){
  v=uv;vec4 p=modelMatrix*vec4(position,1.);z=p.z;
  vec3 wall=(viewMatrix*vec4(path(p.xyz),1.)).xyz;
  // The gripped corner leaves first; the rest follows like cloth.
  k=smoothstep(0.,1.,clamp(lift*1.45-length(uv-grip)*.318,0.,1.));
  vec2 c=uv-.5;float air=sin(3.14159*k);
  vec3 near=vec3(front.xy+c*front.zw,-3.2);
  near.z+=c.x*front.z*tilt.x*.16-c.y*front.w*tilt.y*.12-dot(c,c)*flex*1.6;
  q=mix(wall,near,k);q.z+=air*(.45+.22*sin(uv.x*4.+uv.y*3.+lift*5.));
  gl_Position=projectionMatrix*vec4(q,1.);}`,
  fragmentShader: `uniform sampler2D map;uniform int mode;uniform float video,on,time,camZ,dim,fade,glowUp;uniform vec2 crop,whole;uniform vec3 bg,hue;
varying vec2 v;varying vec3 q;varying float z,k;
// LiveBridge: voices as lines. Where the sweep has passed, the middle line is rewritten: ragged before, smooth after.
vec3 wave(vec2 v,float t){
  float sweep=fract(t*.16)*1.5-.2,c=0.;
  for(int i=0;i<5;i++){float f=float(i),x=(v.x-.5)*7.,e=exp(-x*x*.13),m=i==2?1.:0.;
    float y=.5+(f-2.)*.16+sin(x*(1.7+f*.5)+t*(1.1+f*.25)+f)*sin(x*6.+t*2.+f*2.)*e*mix(.05,.15,m);
    y+=m*step(sweep,v.x)*(.036*sin(x*15.+t*6.)+.022*sin(x*27.-t*3.))*e;
    float h=v.y-y;c+=(1.-smoothstep(1.,2.4,abs(h)/max(fwidth(h),.0035)))*mix(.35,1.,m);}
  return vec3(.03,.022,.009)+vec3(1.,.68,.2)*c+vec3(.9,.7,.35)*smoothstep(.01,0.,abs(v.x-sweep));}
// Tempo: 120 ticks, two a second, around cells that swap 62.5 ms apart.
vec3 beat(vec2 v,float t){
  vec2 p=(v-.5)*2.15;float r=length(p),a=fract(atan(p.x,p.y)/6.28318+1.),n=floor(a*120.),f=abs(fract(a*120.)-.5);
  float hot=1.-step(.5,abs(n-mod(floor(t*2.),120.))),big=1.-step(.5,mod(n,10.));
  float tick=(1.-smoothstep(.16,.26,f))*step(.86-big*.08-hot*.16,r)*step(r,.96);
  vec2 g=p/.29,id=floor(g),e=abs(fract(g)-.5);float box=step(max(abs(g.x),abs(g.y)),2.)*step(max(e.x,e.y),.44);
  float turn=floor(t*.5)+step((id.x+2.+(1.-id.y)*4.)*.0625,fract(t*.5)*2.),h=fract(sin(dot(id,vec2(12.9,78.2))+turn*3.7)*43758.5);
  return vec3(.012,.03,.022)+box*mix(vec3(.1,.13,.12)*(.4+h),vec3(.04,.58,.34),step(.62,h))+tick*mix(vec3(.5,.56,.54),vec3(1.,.16,.1),hot);}
void main(){
  vec3 t=mode==1?wave(v,time):mode==2?beat(v,time):texture2D(map,(v-.5)*mix(crop,whole,k)+.5).rgb;
  if(video>.5)t=mix(pow((t+.055)/1.055,vec3(2.4)),t/12.92,vec3(lessThanEqual(t,vec3(.04045))));
  vec3 n=normalize(cross(dFdx(q),dFdy(q)));float shade=mix(1.,.5+.5*abs(n.z),sin(3.14159*k));
  float f=mix(exp(-max(0.,camZ-z-9.)*.045)*dim*fade,1.,k);
  t*=shade*(1.+glowUp*.18);t=mix(vec3(dot(t,vec3(.2126,.7152,.0722))),t,smoothstep(.1,.7,on)); // no colours in the dark
  gl_FragColor=vec4(mix(bg,mix(mix(bg,hue,on>0.?0.:.05),t,on),f),1.);${OUT}}`,
};

// The empty place a work leaves on its wall.
export const holeShader = {
  vertexShader: `${PATH}varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*viewMatrix*vec4(path((modelMatrix*vec4(position,1.)).xyz),1.);}`,
  fragmentShader: `uniform vec3 bg,hue;uniform float dark;varying vec2 v;void main(){gl_FragColor=vec4(mix(bg,hue,mix(.14,.022,dark)),1.);${OUT}}`,
};

// A figure of light: each quad is a plate with four corners, or a line that keeps its width in pixels.
export const strokeShader = {
  vertexShader: `attribute vec3 p0,p1,p2,p3,how;uniform vec2 px;uniform float hair;varying vec3 k;
vec4 at(vec3 p){return projectionMatrix*modelViewMatrix*vec4(p,1.);}
void main(){
  k=how;float c=position.x;
  if(how.y<=0.){gl_Position=at(c<.5?p0:c<1.5?p1:c<2.5?p2:p3);return;}
  vec4 a=at(p0),b=at(p1);if(min(a.w,b.w)<.12){gl_Position=vec4(2.,2.,2.,1.);return;}
  vec2 d=(b.xy/b.w-a.xy/a.w)*px;float l=length(d);d=l>.001?d/l:vec2(1.,0.);
  bool end=c>.5&&c<2.5;vec4 p=end?b:a;
  p.xy+=(vec2(-d.y,d.x)*(c<1.5?-1.:1.)+d*(end?.6:-.6))*max(how.y*hair,1.)*.5/px*p.w;gl_Position=p;}`,
  fragmentShader: `uniform vec3 bg,ink,hue;uniform float dark,seen;varying vec3 k;
void main(){vec3 line=mix(mix(ink,hue*.45,k.x),mix(ink*.94,hue,k.x),dark),plate=mix(bg,hue,k.x*mix(.16,.09,dark));
  gl_FragColor=vec4(k.y>0.?line:plate,k.z*seen);${OUT}}`,
};

// Words on a wall. They light up half a square per beat, from the visitor outwards, up to front.
const ON_WALL = `${PATH}varying vec2 v;varying vec3 q;void main(){v=uv;q=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(path(q),1.);}`;
const AIR = 'float d=max(0.,camZ-q.z),edge=reveal*46.-3.,air=exp(-max(0.,d-7.)*.05)*(1.-smoothstep(edge-2.,edge+1.,d))*dim*fade;';
export const wordShader = {
  vertexShader: ON_WALL,
  fragmentShader: `uniform sampler2D map;uniform vec3 bg,ink,hue,grip;uniform vec4 mine;uniform float dark,camZ,dim,fade,reveal,front;varying vec2 v;varying vec3 q;
void main(){${AIR}float s=-q.z,lit=step(floor(s*2.)*.5,front),own=step(mine.x,v.x)*step(v.x,mine.z)*step(mine.y,v.y)*step(v.y,mine.w);
  vec3 night=mix(hue,ink,.28),day=mix(ink,hue*.5,.6); // grip: how much the word inside mine stands out, how far the others step back, whether it has left the wall
  gl_FragColor=vec4(mix(mix(day,night,dark),ink,own*grip.x),texture2D(map,v).r*air*mix(.08,1.,lit)*mix(1.-grip.y,1.-grip.z,own));${OUT}}`,
};
