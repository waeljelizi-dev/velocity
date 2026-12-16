// Demo catalog data (fictional products and prices).
export const COLORWAYS = {
  volt:   { n: 'Volt',     upper: '#ff5a1f', sole: '#f2efe9', laces: '#111111', accent: '#ff5a1f' },
  night:  { n: 'Nightfall', upper: '#2b2d33', sole: '#d8ff3e', laces: '#d8ff3e', accent: '#d8ff3e' },
  bone:   { n: 'Bone',     upper: '#e8e2d6', sole: '#1a1a1a', laces: '#ff5a1f', accent: '#ff5a1f' },
  ion:    { n: 'Ion',      upper: '#3b6cff', sole: '#f2efe9', laces: '#f2efe9', accent: '#3b6cff' },
};
export const DEFAULT = 'volt';
export const PRODUCTS = [
  { id: 'v1', name: 'VELOCITY ONE', price: 240, desc: 'The flagship. Knit-mesh upper, responsive foam core.', colors: ['volt', 'night', 'bone'] },
  { id: 'v2', name: 'AERO 02', price: 210, desc: 'Featherweight trainer built for daily miles.', colors: ['ion', 'bone'] },
  { id: 'v3', name: 'STRATA 03', price: 265, desc: 'Layered outsole, reinforced heel, city-proof stance.', colors: ['night', 'volt'] },
  { id: 'v4', name: 'APEX 04', price: 290, desc: 'Limited run. Carbon-reinforced shank, sculpted collar.', colors: ['bone', 'ion', 'night'] },
];
// Hotspots: a = anchor in normalized model space, c = camera position, t = camera target.
export const HOT = [
  { id: 'upper', label: 'Breathable mesh upper', txt: 'Open-knit mesh moves air where heat builds, without losing structure.', a: [0, .25, 0], c: [1.4, .9, 2], t: [0, .1, 0] },
  { id: 'laces', label: 'Locked-in lacing', txt: 'Flat laces and a reinforced throat hold the midfoot without pressure points.', a: [.2, .45, 0], c: [.6, 1.6, 1.6], t: [.2, .3, 0] },
  { id: 'heel',  label: 'Reinforced heel', txt: 'A molded heel counter keeps the foot centered through every push-off.', a: [-.7, .15, 0], c: [-2, .7, 1.2], t: [-.7, .1, 0] },
  { id: 'sole',  label: 'Lightweight outsole', txt: 'Responsive cushioning under a grippy, low-profile outsole.', a: [0, -.4, 0], c: [.8, -.6, 2.2], t: [0, -.35, 0] },
];
