// The loading view in its own thread. All its parts are named here, so that they are asked for together and not one after the other.
import { run } from './runner.js';
import './view.js';
import './scenes.js';
import './shaders.js';
import './space.js';

let hear;
const say = (m) => postMessage(m), failed = (e) => say({ failed: String(e?.message ?? e) });
onmessage = ({ data }) => { try { hear ??= run(data.canvas, say); hear(data); } catch (e) { failed(e); } };
