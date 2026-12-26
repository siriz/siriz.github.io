// GLSL for the walls between the rooms, and for the years one walks through.
import { FIELD, OUT, PATH } from './shaders.js';

const PLACE = `${PATH}varying vec2 v;varying vec3 q;void main(){v=position.xy;q=path((modelMatrix*vec4(position,1.)).xyz);gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`;

// A wall with words cut out of it. Seen from the eye, every ray is followed through its thickness: it meets the inner side
// of a letter, or comes out in the room behind. WALL draws the wall itself; without it, the light that stands in the letters.
export const gateShader = {
  vertexShader: PLACE,
  fragmentShader: `uniform sampler2D map;uniform vec3 zoom;uniform float grow,glare,on,seen,dark,dim,fade;uniform vec3 bg,ink,hue,eye;varying vec2 v;varying vec3 q;
${FIELD('map')}
float line(float c){float w=fwidth(c),d=abs(fract(c-.5)-.5);return (1.-smoothstep(w*.15,w*1.05,d))*(1.-smoothstep(.22,.7,w));}
const float DEEP=.55;
void main(){
  // The ray moves on by as much as the nearest edge is away. low: how close it comes to one; hit: how deep it meets the inner side, or -1.
  vec3 ray=q-eye;vec2 slope=ray.xy/max(.05,abs(ray.z));float f=field(v,grow,zoom),px=max(fwidth(f),.001)*.8,low=f,hit=0.,run=max(length(slope),.02);
  if(f>0.){float u=0.,g=f;for(int i=0;i<12;i++){u+=max(g,px*.5)/run;hit=-1.;if(u>=DEEP)break;g=field(v+slope*u,grow,zoom);low=min(low,g);hit=u;if(g<0.)break;}if(hit<0.)low=min(low,field(v+slope*DEEP,grow,zoom));}
#ifdef WALL
  float front=1.-smoothstep(-px,px,f),alpha=max(front,step(0.,hit));if(alpha<.02&&low>px)discard;
  float u=hit<0.?DEEP:hit;vec2 p=v+slope*max(0.,u-.05/run),e=vec2(.055,0.),n=vec2(0.); // the direction of the side is taken just before it is met
  if(front<1.)n=normalize(vec2(field(p+e,grow,zoom)-field(p-e,grow,zoom),field(p+e.yx,grow,zoom)-field(p-e.yx,grow,zoom))+1e-5);
  vec3 face=mix(bg*mix(.975,1.,dark),ink,max(line(v.x),line(v.y))*step(max(abs(v.x)*.75,abs(v.y)),3.)*mix(.06,.022,dark)+.0012*dark);
  float k=(.1+.8*pow(u/DEEP,1.5))*(.6+.4*n.y)*mix(.12,1.,on); // the inner side is lit from behind, most where it faces up
  vec3 side=mix(mix(bg*.66,mix(bg*.6,hue*.86,on),smoothstep(.05,.8,u/DEEP))*(.9+.14*n.y),mix(bg,mix(ink,hue,.3),k*.8),dark);
  gl_FragColor=vec4(mix(bg,mix(side,face,front),dim*fade*seen),max(alpha,1.-smoothstep(0.,px*2.,low)));
#else
  gl_FragColor=vec4(mix(ink,hue,mix(1.-glare,.1,dark)),smoothstep(-px,px,low)*glare*on*.94*dim*fade*seen);
#endif
${OUT}}`,
};

// One year: a frame as large as the hall, and its number. The line gives way where the text of a job stands on the screen
// (words: left, right, bottom, top, from -1 to 1), the more the better it can be read.
export const frameShader = {
  vertexShader: `${PATH}varying vec4 at;void main(){gl_Position=at=projectionMatrix*viewMatrix*vec4(path((modelMatrix*vec4(position,1.)).xyz),1.);}`,
  fragmentShader: `uniform vec3 ink,hue;uniform vec4 words;uniform float dark,dim,fade,on,read,wide;varying vec4 at;void main(){
  vec2 p=at.xy/at.w,a=max(words.xz-p,p-words.yw)*vec2(wide,1.);float beside=length(max(a,0.))+min(max(a.x,a.y),0.);
  gl_FragColor=vec4(mix(mix(hue*.62,ink,.25),mix(hue,ink,.15),dark),on*dim*fade*(1.-.92*read*(1.-smoothstep(.03,.2,beside))));${OUT}}`,
};
export const numberShader = {
  vertexShader: `${PATH}varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*viewMatrix*vec4(path((modelMatrix*vec4(position,1.)).xyz),1.);}`,
  fragmentShader: `uniform sampler2D map;uniform vec3 ink;uniform float dim,fade,on;varying vec2 v;void main(){gl_FragColor=vec4(ink,texture2D(map,v).a*on*dim*fade);${OUT}}`,
};
