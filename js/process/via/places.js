// Where things stand in the scene. The editor's windows are walls; at(px, py, off) gives the place of one of their 2560 x 1440 pixels,
// moved towards the visitor by off.
export const PX = 0.01517; // a pixel of the editor: her face there is then as large as the one in the scene
const room = (x, y, z) => ({ x, y, z, at: (px, py, off = 0) => [x + (px - 1280) * PX, y - (py - 720) * PX, z + off] });
export const EDITOR = room(-0.27, -0.77, -6), STAGE = room(52, -0.77, -6);
export const FACE = [EDITOR.at(792, 763, 3.2), EDITOR.at(1786, 763, 3.2)]; // left and right edge of the face in the editor, raised
export const SHOT = { at: STAGE.at(1985, 1000, 9), w: 17, h: (17 * 9) / 16 }; // what her camera sees; in the end this is the running app
// The two rows of mouths, and the two filmed ones at their end, which are larger in a small frame. pad: how far the rows make room for them
export const ROWS = { engine: 0.45, own: -1.05, pad: 1.05 }, CLIP = { x: 4.08, w: 1.96, h: 1.357, y: [ROWS.engine, ROWS.own] }, SMALL = { x: 3.86, w: 2.72, h: 1.883, y: [0.7, -1.3] };
export const clip = (small) => (small ? SMALL : CLIP), isSmall = (width) => width < 600; // the frame's width in CSS pixels

const corner = (i) => (small) => { const c = clip(small), k = small ? 1.5 : 1; return [c.x - c.w / 2 + 0.16 * k, c.y[i] + c.h / 2 - 0.3 * k, 0.1]; };
// Labels: place (or a function of whether the frame is small), height of the pole in pixels, between which places of the scroll they are seen,
// and where they stand in the still pictures, as a share of width and height
export const PLACES = {
  engine: [corner(0), 0, 2.62, 3.1, [0.802, 0.422]], via: [corner(1), 0, 2.75, 3.1, [0.801, 0.668]],
  preset: [EDITOR.at(160, 690, 6.1), 0, 3.9, 4.12, [0.168, 0.457]], mesh: [EDITOR.at(822, 296, 3.3), 0, 3.92, 4.12, [0.442, 0.168]], skin: [EDITOR.at(1520, 296, 3.3), 0, 3.92, 4.12, [0.681, 0.19]],
  lights: [STAGE.at(1080, 440, 1.8), 30, 4.55, 5.12, [0.45, 0.293]], camera: [STAGE.at(470, 590, 1.8), 40, 4.6, 5.12, [0.231, 0.391]], link: [(small) => STAGE.at(small ? 130 : 640, small ? 1110 : 950, 7.1), 22, 4.85, 5.12, [0.326, 0.667]], shot: [[SHOT.at[0] + 2, SHOT.at[1] + SHOT.h / 2, SHOT.at[2]], 24, 4.85, 5.12, [0.849, 0.446]],
};
