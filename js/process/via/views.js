// Where the visitor stands. target: the point that is looked at; yaw and pitch in radians; far: the distance to it.
// tall: what differs on upright screens, where the picture has no words beside it.
import { EDITOR, STAGE, SHOT } from './places.js';

export const FOV = 35, fill = (h) => h / 2 / Math.tan((FOV * Math.PI) / 360); // the distance from which something h high fills the frame
export const VIEWS = {
  layers: { target: [-1.6, -0.9, -2], yaw: 0.46, pitch: 0.03, far: 15.5, tall: { target: [-1.6, -0.6, -2] } },
  answer: { target: [0, 0.75, 0], yaw: 0, pitch: 0, far: 13.4 },
  voice: { target: [0.6, 0.35, 0], yaw: 0.62, pitch: 0.12, far: 12 },
  lips: { target: [0, 0.35, 0], yaw: 0, pitch: 0.02, far: 9.2, tall: { far: 9.75 } },
  face: { target: [-0.1, -0.5, -6], yaw: 0, pitch: 0, far: 17 },
  editor: { target: EDITOR.at(1130, 800, 2), yaw: -0.36, pitch: 0.07, far: 34, tall: { target: EDITOR.at(1010, 780, 2), far: 37 } },
  stage: { target: STAGE.at(1180, 790, 2), yaw: -0.4, pitch: 0.1, far: 38.4, tall: { target: STAGE.at(1230, 780, 2), far: 40 } },
  app: { target: SHOT.at, yaw: 0, pitch: 0, far: fill(SHOT.h) },
};
export const PATH = [['layers'], ['answer', 0.1, 0.5], ['voice', 1.12, 1.7], ['lips', 2.05, 2.55], ['face', 3.02, 3.3], ['editor', 3.25, 3.85], ['stage', 4.05, 4.65], ['app', 5.08, 5.72]];
