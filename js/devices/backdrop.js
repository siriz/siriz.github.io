// What lies behind the devices on the page: their shadow on light paper or a glow on dark, and each app's own motif.
// LiveBridge: five voices run through the phone, ragged before it and smooth after it.
// Tempo: a row of ticks; every beat a wave leaves the phone and reaches the watch, 62.5 ms from tick to tick.
import * as T from '../lib/three.module.min.js';

const FRAGMENT = `uniform vec2 size,phone,watch;uniform vec4 body;uniform vec3 ink,hue;uniform float time,dark,round,motif,line,cut,scale,spread,level;
float box(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
vec2 voices(vec2 q){ // strength of the middle voice, and of the others
  vec2 c=vec2(0.);float h=size.y*spread,x=(q.x-phone.x)/max(size.y,620.)*7.,rough=smoothstep(.6,-.6,x),e=smoothstep(.5,.36,abs(q.x)/size.x);
  for(int i=0;i<5;i++){float f=float(i),m=i==2?1.:0.,y=(f-2.)*.105+sin(x*(.62+f*.13)+time*(1.+f*.2)+f*1.3)*.028*(1.+m);
    y+=rough*sin(x*(2.1+f*.4)+time*2.1+f*2.)*(.024+.052*m)*(sin(x*9.+time*7.+f)+.6*sin(x*17.-time*5.));
    float d=abs(q.y-y*h)/max(1.,length(vec2(1.,dFdx(y*h)/max(dFdx(q.x),.0001)))),k=(1.-smoothstep(line*(.5+m*.7),line*(.5+m*.7)+scale,d))*e;
    if(m>.5)c.x=max(c.x,k);else c.y=max(c.y,k*.5);}
  return c;}
vec2 ticks(vec2 q){
  float gap=13.,n=floor(q.x/gap+.5),from=floor(phone.x/gap+.5),far=abs(n-from),age=time*2.-floor(time*2.),wave=exp(-abs(age*8.-far*.5)*1.1)*exp(-far*.035);
  float tall=9.+wave*17.,d=box(q-vec2(n*gap,0.),vec2(line*.55,tall),0.),e=smoothstep(.5,.4,abs(q.x)/size.x),k=(1.-smoothstep(-scale*.5,scale*.5,d))*e;
  return vec2(k*wave,k*.42);}
void main(){
  vec2 q=gl_FragCoord.xy*scale-size*.5,drop=vec2(.09,-.11)*body.y*(1.-dark);
  float a=box(q-phone-drop,body.xy,round),b=length((q-watch-drop*.8)/vec2(body.z,1.))-body.w,soft=body.y*mix(.34,.9,dark);
  float s=1.-smoothstep(-soft*.6,soft,a);if(body.w>0.)s=max(s,1.-smoothstep(-soft*.4,soft*.7,b));
  vec2 rest=size*.5-abs(q);s*=mix(.3,.2,dark)*s*smoothstep(0.,size.y*.09,min(rest.x,rest.y)); // gone before the canvas ends
  vec3 sc=mix(vec3(.05,.045,.05),hue,dark);
  float inside=step(abs(q.y),cut);vec2 at=q-vec2(0.,level),m=motif<.5?vec2(0.):motif<1.5?voices(at):ticks(at);m*=inside;
  float la=max(m.x,m.y);vec3 lc=mix(ink,hue,m.x/max(la,.001));
  float al=la+s*(1.-la);gl_FragColor=vec4((lc*la+sc*s*(1.-la))/max(al,.001),al);
  #include <colorspace_fragment>
  gl_FragColor.rgb*=al;
}`;

// Drawn before everything else on an empty canvas, so it is written as it is, alpha included.
export function backdrop() {
  const v = (value) => ({ value }), uniforms = { size: v(new T.Vector2()), phone: v(new T.Vector2()), watch: v(new T.Vector2()), body: v(new T.Vector4()), ink: v(new T.Color()), hue: v(new T.Color()), time: v(0), dark: v(1), round: v(10), motif: v(0), line: v(1), cut: v(9999), scale: v(1), spread: v(1), level: v(0) };
  const mesh = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms, blending: T.NoBlending, depthTest: false, depthWrite: false, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: FRAGMENT }));
  mesh.frustumCulled = false; mesh.renderOrder = -1; return { mesh, uniforms };
}
