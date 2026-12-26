// The photo studio around the devices: what their metal and glass reflect, and their materials.
import * as T from '../lib/three.module.min.js';

// A room with soft boxes: [x, y, z, width, height, strength]. Dark pages get a dark room, light pages a bright one with dark flags.
const ROOMS = {
  dark: { wall: [0.03, 0.05], boxes: [[-6, 5, 5, 6, 3.2, 7], [7, 1, 2, 1.1, 9, 11], [-7.5, -1, -1, 0.8, 8, 7], [0, 8, -2, 9, 2, 5], [2, -7, 4, 7, 1.2, 1.2]] },
  light: { wall: [0.62, 1.05], boxes: [[-6, 5, 5, 6, 4, 4], [7, 1, 2, 1.4, 9, 4.5], [-7.6, 0, 0, 1.6, 9, 0.03], [6, -2, -4, 3, 8, 0.05], [0, 8, -2, 9, 2, 3]] },
};
export function room(renderer, dark) {
  const { wall, boxes } = ROOMS[dark ? 'dark' : 'light'], scene = new T.Scene(), ball = new T.SphereGeometry(20, 24, 16), shade = [];
  for (let i = 0; i < ball.attributes.position.count; i++) { const k = ball.attributes.position.getY(i) / 40 + 0.5, v = wall[0] + (wall[1] - wall[0]) * k; shade.push(v, v, v); }
  ball.setAttribute('color', new T.Float32BufferAttribute(shade, 3));
  scene.add(new T.Mesh(ball, new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true })));
  for (const [x, y, z, w, h, power] of boxes) {
    const box = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color().setScalar(power), side: T.DoubleSide }));
    box.position.set(x, y, z); box.lookAt(0, 0, 0); scene.add(box);
  }
  const maker = new T.PMREMGenerator(renderer), made = maker.fromScene(scene, 0.018, 0.1, 60).texture; maker.dispose(); return made;
}

// A device can sink into the page's background: seen 1 is fully there, 0 is gone.
export const veil = () => ({ behind: { value: new T.Color() }, seen: { value: 1 } });
const VEIL = '#include <tonemapping_fragment>\ngl_FragColor.rgb=mix(behind,gl_FragColor.rgb,seen);';
// Glass mirrors two lights beside the camera, at their true distance: they slide across it while the device turns.
const HUB = '#include <project_vertex>\nhub=vec4((modelViewMatrix*vec4(0.,0.,0.,1.)).xyz,1./length(modelViewMatrix[0].xyz));';
const GLINT = `{vec3 eye=normalize(vViewPosition),ray=reflect(-eye,normal),q=(-vViewPosition-hub.xyz)*hub.w;
if(ray.z>.04){vec2 s=q.xy+ray.xy*(430.-q.z)/ray.z;s.x+=s.y*.32;
vec2 a=smoothstep(vec2(0.),vec2(26.),vec2(92.,150.)-abs(s-vec2(-268.,95.))),b=smoothstep(vec2(0.),vec2(14.),vec2(16.,260.)-abs(s-vec2(190.,30.)));
outgoingLight+=glint*(a.x*a.y*(.55+.45*smoothstep(-60.,240.,s.y))+b.x*b.y*.7)*(.05+.95*pow(1.-max(dot(normal,eye),0.),5.));}}
#include <opaque_fragment>`;
const LIT = `vec2 spot=vEmissiveMapUv;vec3 picture=texture2D(emissiveMap,part.xy+spot*part.zw).rgb;
if(video>.5)picture=mix(pow((picture+.055)/1.055,vec3(2.4)),picture/12.92,vec3(lessThanEqual(picture,vec3(.04045))));
if(disc>.5){float d=length(spot-.5);picture*=1.-smoothstep(.5-fwidth(d),.5,d);}
totalEmissiveRadiance*=picture*power;`;

export function materials(cover) {
  const list = [], glint = { value: 1.5 };
  const add = (options, { glass, own } = {}) => {
    const m = new T.MeshStandardMaterial(options); list.push(m);
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, cover, own, { glint });
      s.vertexShader = `varying vec4 hub;\n${s.vertexShader.replace('#include <project_vertex>', HUB)}`;
      let f = s.fragmentShader.replace('#include <tonemapping_fragment>', VEIL);
      if (glass) f = f.replace('#include <opaque_fragment>', GLINT); if (own) f = f.replace('#include <emissivemap_fragment>', LIT);
      s.fragmentShader = `uniform vec3 behind;uniform float seen,glint,video,power,disc;uniform vec4 part;varying vec4 hub;\n${f}`;
    };
    m.customProgramCacheKey = () => `${!!glass}${!!own}`; return m;
  };
  const blank = new T.DataTexture(new Uint8Array([9, 9, 10, 255]), 1, 1); blank.needsUpdate = true;
  return {
    metal: add({ metalness: 1, roughness: 0.2 }), dull: add({ metalness: 0.2, roughness: 0.55 }), cover: add({ roughness: 0.4 }), rubber: add({ roughness: 0.74 }),
    glass: add({ color: '#040405', roughness: 0.08 }, { glass: true }), lens: add({ color: '#05060c', roughness: 0.05 }),
    // A display: black glass that shines by itself, in the colours of its picture. show() gives it another one.
    // part: which piece of the picture is its own, as x, y, width and height from the lower left corner.
    display(part = [0, 0, 1, 1], round = false) {
      const own = { video: { value: 0 }, power: { value: 1 }, part: { value: new T.Vector4(...part) }, disc: { value: round ? 1 : 0 } }, m = add({ color: '#000', roughness: 0.08, emissive: '#fff', emissiveMap: blank, toneMapped: false }, { glass: true, own });
      return { show(map, isVideo) { m.emissiveMap = map; own.video.value = isVideo ? 1 : 0; }, power(v) { own.power.value = v; }, m };
    },
    light(env, strength, shine) { glint.value = shine; for (const m of list) { m.envMap = env; m.envMapIntensity = strength; } },
    dispose() { for (const m of list) m.dispose(); blank.dispose(); },
  };
}
// Light devices stand out on dark pages, dark ones on light pages.
export function dress(mat, dark) {
  mat.metal.color.set(dark ? '#d9d6cf' : '#5c5e64'); mat.metal.roughness = dark ? 0.2 : 0.24;
  mat.dull.color.set(dark ? '#8d8a84' : '#26272a'); mat.cover.color.set(dark ? '#e6e2d9' : '#26272a'); mat.rubber.color.set(dark ? '#d3cec3' : '#1d1e21');
}
