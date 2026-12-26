// Draws the waiting time: six photos around a truck unfold into the street they were taken in.
// The last moment has the camera of the 3D view's first moment, so the one passes into the other.
import { pixels, truck, lines } from './shaders.js';
import { frames, rings, lookAt, perspective, path } from './space.js';

const COUNT = 192 * 3 * 108 * 2, NEAR = 4, FAR = 76, ORDER = [1, 2, 0, 4, 5, 3]; // which photo comes out when
const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (x * 6 - 15) + 10); };

export class View {
  constructor(canvas) {
    const g = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!g) throw new Error('no webgl2');
    this.canvas = canvas; this.g = g; this.pixels = this.program(pixels); this.truck = this.program(truck); this.lines = this.program(lines);
    this.buffer = g.createBuffer(); this.empty = g.createVertexArray(); this.wire = g.createVertexArray();
    g.bindVertexArray(this.wire); g.bindBuffer(g.ARRAY_BUFFER, this.buffer); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 4, g.FLOAT, false, 0, 0);
    g.clearColor(0.039, 0.051, 0.071, 1); g.blendFunc(g.ONE, g.ONE); this.coarse = 1;
  }

  program([vertex, fragment]) {
    const g = this.g, p = g.createProgram();
    for (const [kind, text] of [[g.VERTEX_SHADER, vertex], [g.FRAGMENT_SHADER, fragment]]) { const s = g.createShader(kind); g.shaderSource(s, text); g.compileShader(s); g.attachShader(p, s); }
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p) || 'shader');
    const at = {}; for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) { const n = g.getActiveUniform(p, i).name.replace('[0]', ''); at[n] = g.getUniformLocation(p, n); }
    return { p, at };
  }

  texture(unit, picture) {
    const g = this.g, t = g.createTexture(); g.activeTexture(g.TEXTURE0 + unit); g.bindTexture(g.TEXTURE_2D, t);
    g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.NONE); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, picture);
    for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, k, g.NEAREST);
    for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE);
  }

  // The pictures of one scene, and the truck.
  show(scene, body, { photo, depth, truck: picture }) {
    this.scene = scene; this.body = body; this.texture(0, photo); this.texture(1, depth); this.texture(2, picture);
    const g = this.g, { p, at } = this.pixels; g.useProgram(p); g.uniform1i(at.photo, 0); g.uniform1i(at.depth, 1);
    g.uniform3fv(at.at, scene.cams.flatMap((c) => c.at)); g.uniformMatrix3fv(at.turn, false, scene.cams.flatMap((c) => c.turn)); g.uniform4fv(at.lens, scene.cams.flatMap((c) => c.lens));
    const t = this.truck.at; g.useProgram(this.truck.p); g.uniform1i(t.body, 2); g.uniformMatrix3fv(t.car, false, scene.car); g.uniform3fv(t.low, body.low); g.uniform3fv(t.size, body.size); g.uniform1i(t.rows, body.h); g.uniform1f(t.grain, body.step * 1.02);
  }

  size(width, height, dpr) { this.canvas.width = Math.round(width * dpr); this.canvas.height = Math.round(height * dpr); this.dpr = dpr; }

  // since: seconds since the pictures arrived. done: 0 to 1, how much has been downloaded. wave: metres, a ring running outwards. gone: seconds since the 3D view took over.
  // lean: where the pointer is, -1 to 1 each way; the view turns a little with it.
  draw({ since, done, wave = -99, gone = 0, lean = [0, 0] }) {
    const g = this.g, w = this.canvas.width, h = this.canvas.height, aspect = w / h, tan = Math.max(Math.tan(25 * Math.PI / 180), Math.tan(18 * Math.PI / 180) / aspect);
    const shell = NEAR * Math.exp(done * Math.log(FAR / NEAR)), spread = ease(done / 0.2), shown = Array.from({ length: 6 }, (_, i) => { const x = Math.min(1, Math.max(0, (since - 0.25 - ORDER.indexOf(i) * 0.08) / 0.7)); return 1 - (1 - x) ** 3; });
    const { eye, target } = path(this.scene, { done, since, gone, lean, tan, aspect }), view = lookAt(eye, target), project = perspective(tan, aspect), px = h / (2 * tan), move = this.scene.move.map((v) => v * gone);
    g.viewport(0, 0, w, h); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.enable(g.DEPTH_TEST); g.bindVertexArray(this.empty);
    const set = ({ p, at }) => { g.useProgram(p); g.uniformMatrix4fv(at.view, false, view); g.uniformMatrix4fv(at.project, false, project); g.uniform1f(at.px, px); g.uniform1f(at.dot_, this.dpr); g.uniform1f(at.wave, wave); return at; };
    let at = set(this.pixels); g.uniform3fv(at.eye, eye); g.uniform1fv(at.shown, shown); g.uniform1f(at.shell, shell); g.uniform1f(at.spread, spread); g.uniform1i(at.coarse, this.coarse); g.drawArrays(g.POINTS, 0, COUNT / this.coarse ** 2);
    at = set(this.truck); g.uniformMatrix4fv(at.view, false, lookAt(eye.map((v, i) => v - move[i]), target.map((v, i) => v - move[i]))); g.uniform1f(at.rise, ease(since / 0.8)); g.drawArrays(g.POINTS, 0, this.body.n);
    const data = new Float32Array([...rings(shell, done, ease(since / 0.9)), ...frames(this.scene.cams, shell, spread, shown, 0.5 * (1 - ease(done / 0.45)))]);
    set(this.lines); g.enable(g.BLEND); g.depthMask(false); g.bindVertexArray(this.wire); g.bindBuffer(g.ARRAY_BUFFER, this.buffer); g.bufferData(g.ARRAY_BUFFER, data, g.DYNAMIC_DRAW); g.drawArrays(g.LINES, 0, data.length / 4); g.depthMask(true); g.disable(g.BLEND);
    this.fence = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0); g.flush();
  }

  // Whether the graphics card still works on the last picture. The next one waits for it, so that the 3D view never stands in a queue behind this one.
  get busy() {
    const g = this.g; if (!this.fence || g.getSyncParameter(this.fence, g.SYNC_STATUS) !== g.SIGNALED) return !!this.fence;
    g.deleteSync(this.fence); this.fence = null; return false;
  }

  close() { this.g.getExtension('WEBGL_lose_context')?.loseContext(); }
}
