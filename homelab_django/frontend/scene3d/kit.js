// 3D মডেলের যন্ত্রপাতি: সব মডেল কোড দিয়েই বানানো, আলাদা কোনো মডেল ফাইল নেই।
import * as T from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {RoomEnvironment} from "three/examples/jsm/environments/RoomEnvironment.js";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";

export const C = {navy: "#131E3C", ink: "#22315C", teal: "#06A998", deep: "#04756A", mint: "#2CC9B5", blue: "#0586CB", sky: "#5DB9EA", green: "#17B47C", white: "#F7FBFB", mist: "#DCEBEB",
  wood: "#D9A46A", woodDark: "#A8713F", cream: "#FFEBC8", gold: "#FFC04D", skin1: "#A8704E", skin2: "#C98B62", grey: "#D5DCE4", orange: "#E8893A", road: "#33426B", leaf: "#2FBF85"};

const MATS = {
  clay: () => new T.MeshStandardMaterial({vertexColors: true, roughness: .62}),
  gloss: () => new T.MeshPhysicalMaterial({vertexColors: true, roughness: .28, clearcoat: .6, clearcoatRoughness: .25}),
  glow: () => new T.MeshBasicMaterial({vertexColors: true, toneMapped: false}),
  glass: () => new T.MeshPhysicalMaterial({vertexColors: true, roughness: .06, transparent: true, opacity: .3, depthWrite: false, envMapIntensity: 2.2}),
};
const cache = {};
const material = (k) => cache[k] || (cache[k] = MATS[k]());

export function mesh(geo, color, kind = "clay") {
  let g = geo.index ? geo.toNonIndexed() : geo;
  for (const n of Object.keys(g.attributes)) if (n !== "position" && n !== "normal") g.deleteAttribute(n);
  g.clearGroups();
  const c = new T.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.toArray(a, i * 3);
  g.setAttribute("color", new T.BufferAttribute(a, 3));
  const m = new T.Mesh(g, material(kind));
  m.userData.kind = kind;
  return m;
}
export function at(o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; }
export function group(...kids) { const g = new T.Group(); if (kids.length) g.add(...kids); return g; }

// স্থির অংশগুলো জোড়া দিয়ে একটি মেশ করে, ফোনে অনেক কম কাজ লাগে
export function bake(root) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(), by = {};
  root.traverse((o) => { if (o.isMesh) (by[o.userData.kind] ||= []).push(o.geometry.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld))); });
  root.clear();
  for (const k in by) {
    const m = new T.Mesh(mergeGeometries(by[k]), material(k));
    m.userData.kind = k; m.castShadow = k === "clay" || k === "gloss"; m.receiveShadow = m.castShadow;
    root.add(m);
  }
  return root;
}

export const box = (w, h, d, r, c, k) => mesh(new RoundedBoxGeometry(w, h, d, Math.min(w, h, d) < .16 ? 1 : 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), c, k);
export const ball = (r, c, k, sx = 1, sy = 1, sz = 1) => { const m = mesh(new T.SphereGeometry(r, ...(r < .1 ? [10, 8] : r < .25 ? [16, 12] : [26, 18])), c, k); m.scale.set(sx, sy, sz); return m; };
export const cyl = (r1, r2, h, c, k, n = 32) => mesh(new T.CylinderGeometry(r1, r2, h, n), c, k);
export const ring = (r, t, c, k, arc = Math.PI * 2) => mesh(new T.TorusGeometry(r, t, 8, r < .1 ? 14 : 32, arc), c, k);
export function limb(pts, r, c, k) {
  const v = pts.map((p) => new T.Vector3(...p)), g = group();
  if (v.length > 1) {
    const path = new T.CurvePath();
    if (v.length === 2) path.add(new T.LineCurve3(v[0], v[1]));
    else path.add(new T.CatmullRomCurve3(v, false, "catmullrom", .35));
    g.add(mesh(new T.TubeGeometry(path, v.length === 2 ? 1 : v.length * 6, r, 10), c, k));
  }
  for (const p of [v[0], v[v.length - 1]]) g.add(at(ball(r, c, k), p.x, p.y, p.z));
  return g;
}
export function plate(shape, depth, c, k, bevel = .03) {
  return mesh(new T.ExtrudeGeometry(shape, {depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 16}), c, k);
}
export function roundRect(w, h, r) {
  const s = new T.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}
export function drop(size, c = C.teal, k = "gloss") {
  const p = [];
  for (let i = 0; i <= 30; i++) { const t = i / 30 * Math.PI; p.push(new T.Vector2(Math.max(0, Math.sin(t) * Math.pow(Math.sin(t / 2), 1.6)) * .62 * size, Math.cos(t) * .62 * size)); }
  return mesh(new T.LatheGeometry(p.reverse(), 32), c, k);
}

export function person({top, pants, skin, legs, arms, hand, shoe = C.navy, sleeve = .45}) {
  const g = group();
  g.add(at(ball(.31, top, "clay", 1, 1.35, .86), 0, .46, 0), at(ball(.29, top, "clay", 1.05, .8, .95), 0, .16, .02), at(cyl(.1, .12, .2, skin), 0, .9, 0));
  for (const l of legs) { g.add(limb(l, .135, pants)); const f = l[l.length - 1]; g.add(at(box(.2, .15, .36, .07, shoe), f[0], f[1] - .09, f[2] + .08)); }
  for (const a of arms) {
    g.add(limb(a, .085, skin));
    const mid = a.length > 2 ? a[1] : a[0].map((v, i) => v + (a[1][i] - v) * sleeve);
    g.add(limb([a[0], mid], .115, top));
    g.add(at(ball(.105, hand || skin), ...a[a.length - 1]));
  }
  // মুখ
  const h = group(ball(.32, skin));
  for (const s of [-1, 1]) h.add(at(ball(.034, C.navy, "gloss"), s * .115, .02, .295), at(ball(.06, skin), s * .315, -.01, 0), at(ball(.05, "#D98B6E", "clay", 1, .6, .4), s * .185, -.075, .245));
  h.add(at(ball(.035, skin), 0, -.03, .32), at(ring(.075, .013, C.navy, "clay", Math.PI * .8), 0, -.07, .292, -.2, 0, Math.PI * 1.1));
  g.add(at(h, 0, 1.24, .02)); g.userData.head = h;
  return g;
}
const SIT = [-1, 1].map((s) => [[s * .15, .1, 0], [s * .17, .12, .5], [s * .17, -.5, .55]]);

export function grandmother() {
  const g = person({top: C.green, pants: C.green, skin: C.skin1, legs: SIT, shoe: C.white, arms: [[[-.3, .66, .02], [-.4, .36, .2], [-.18, .24, .45]], [[.3, .66, .02], [.38, .42, .3], [.24, .5, .82]]]});
  const h = g.userData.head;
  h.add(at(ball(.335, C.grey, "clay", 1.02, 1, .92), 0, .055, -.05), at(ball(.15, C.grey), 0, .14, -.38), at(ball(.315, C.skin1, "clay", .88, .92, .5), 0, -.045, .17));
  for (const s of [-1, 1]) h.add(at(ring(.075, .013, C.navy, "gloss"), s * .115, .02, .325));
  h.add(at(cyl(.012, .012, .08, C.navy), 0, .03, .33, 0, 0, Math.PI / 2));
  // ওড়না
  g.add(limb([[-.24, .74, .16], [.02, .5, .3], [.2, .16, .33], [.24, -.1, .46]], .09, C.mint), at(ball(.24, C.green, "clay", 1.45, .75, 1.3), 0, .06, .34));
  g.add(at(cyl(.1, .1, .09, C.white), .3, .47, .62, Math.PI / 2 - .2, 0, 0));
  return bake(g);
}
export function collector() {
  const g = person({top: C.teal, pants: C.ink, skin: C.skin2, legs: SIT, hand: C.white, arms: [[[-.3, .66, .02], [-.4, .4, .25], [-.2, .42, .68]], [[.3, .66, .02], [.4, .38, .22], [.12, .34, .66]]]});
  const h = g.userData.head;
  h.add(at(ball(.33, C.navy, "clay", 1, .95, .9), 0, .04, -.06), at(ball(.31, C.skin2, "clay", .9, .9, .5), 0, -.05, .165));
  const cap = mesh(new T.SphereGeometry(.355, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), C.deep); h.add(at(cap, 0, .09, -.02, -.08), at(cyl(.27, .27, .045, C.deep), 0, .115, .24, .12));
  h.add(at(drop(.13, C.white), 0, .25, .305, -.5));
  g.add(at(box(.17, .22, .03, .02, C.white), .1, .42, .285, -.1), at(box(.1, .05, .02, .01, C.blue), .1, .46, .305, -.1));
  g.add(limb([[-.14, .78, .16], [.1, .53, .28]], .013, C.white), limb([[.17, .78, .16], [.1, .53, .28]], .013, C.white));
  return bake(g);
}

export function scooter() {
  const g = group(), s = group(), wheels = [];
  s.add(at(ball(.45, C.teal, "gloss", 1, .66, .58), -.5, .58, 0), at(box(.85, .13, .42, .06, C.teal, "gloss"), .02, .34, 0), at(box(.13, .82, .5, .06, C.teal, "gloss"), .47, .7, 0, 0, 0, -.28));
  s.add(at(ball(.3, C.teal, "gloss", 1, .55, .55), .66, .47, 0), at(limb([[.56, .98, 0], [.52, 1.16, 0]], .05, C.navy), 0, 0, 0), limb([[.5, 1.17, -.32], [.52, 1.17, .32]], .045, C.navy), at(ball(.11, "#FFF1C4", "glow"), .66, 1.02, 0));
  s.add(at(box(.75, .14, .36, .07, C.navy), -.42, .89, 0), at(box(.05, .1, .2, .02, "#E5484D", "gloss"), -.95, .62, 0));
  // নমুনার বাক্স
  s.add(at(box(.62, .62, .62, .1, C.white, "gloss"), -.92, 1.26, 0), at(box(.64, .07, .64, .03, C.teal), -.92, 1.4, 0));
  for (const z of [-1, 1]) s.add(at(ball(.12, C.teal, "clay", 1, 1, .2), -.92, 1.17, z * .31), at(drop(.24, C.teal), -.92, 1.21, z * .31));
  // চালক
  const r = person({top: C.blue, pants: C.ink, skin: C.skin1, legs: [-1, 1].map((k) => [[k * .13, .08, 0], [k * .16, .1, .4], [k * .13, -.4, .5]]), arms: [-1, 1].map((k) => [[k * .28, .66, .05], [k * .36, .42, .34], [k * .28, .32, .74]])});
  const h = r.userData.head, hel = mesh(new T.SphereGeometry(.39, 30, 18, 0, Math.PI * 2, 0, Math.PI * .56), C.white, "gloss");
  h.add(at(hel, 0, .06, -.03, -.3), at(ring(.375, .028, C.teal), 0, .0, -.03, Math.PI / 2 - .3), at(box(.05, .3, .04, .02, C.navy), .27, -.16, .1), at(box(.05, .3, .04, .02, C.navy), -.27, -.16, .1));
  s.add(at(r, -.25, .93, 0, 0, Math.PI / 2, 0));
  g.add(bake(s));
  for (const x of [-.64, .68]) {
    const w = group(ring(.2, .095, C.navy), at(cyl(.13, .13, .12, C.grey, "gloss"), 0, 0, 0, Math.PI / 2), at(box(.3, .05, .14, .02, C.white), 0, 0, 0), at(box(.05, .3, .14, .02, C.white), 0, 0, 0));
    g.add(at(bake(w), x, .295, 0)); wheels.push(w);
  }
  g.userData.wheels = wheels;
  return g;
}

export function tree(s = 1, c = C.leaf) {
  const g = group(at(cyl(.09, .13, .9, C.woodDark), 0, .45, 0), at(ball(.52, c), 0, 1.25, 0), at(ball(.38, c), .32, 1.0, .12), at(ball(.36, c), -.34, 1.05, .05), at(ball(.33, c), .05, 1.65, -.05));
  g.scale.setScalar(s); return g;
}
export const plant = () => group(at(cyl(.24, .17, .38, C.white), 0, .19, 0), ...[0, 1, 2, 3, 4, 5].map((i) => at(ball(.3, i % 2 ? C.leaf : C.green, "clay", .32, 1, .16), Math.sin(i * 1.05) * .2, .68, Math.cos(i * 1.05) * .2, Math.cos(i * 1.05) * .5, -i * 1.05 * 0, -Math.sin(i * 1.05) * .5)));

export function testTube(fill = C.mint) {
  const g = group(), out = [], liq = [], R = .3;
  for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI / 2; out.push(new T.Vector2(Math.sin(a) * R, -Math.cos(a) * R)); liq.push(new T.Vector2(Math.sin(a) * R * .86, -Math.cos(a) * R * .86)); }
  out.push(new T.Vector2(R, 1.75)); liq.push(new T.Vector2(R * .86, .85), new T.Vector2(0, .85));
  g.add(mesh(new T.LatheGeometry(liq, 36), fill, "gloss"), mesh(new T.LatheGeometry(out, 36), "#DFF6FF", "glass"));
  g.add(at(cyl(.36, .36, .34, C.blue, "gloss"), 0, 1.86, 0), at(cyl(.33, .33, .1, C.navy), 0, 1.68, 0), at(cyl(.307, .307, .5, C.white), 0, 1.2, 0), at(box(.3, .06, .02, .01, C.navy), 0, 1.3, .31), at(box(.2, .05, .02, .01, C.grey), -.04, 1.17, .312));
  return bake(g);
}

// পর্দায় যা দেখাবে তা ক্যানভাসে আঁকা
export function phone(paint, w = 1.7, h = 3.3) {
  const g = group(), body = bake(group(at(plate(roundRect(w, h, .27), .14, C.navy, "gloss", .05), 0, 0, -.07), at(box(.05, .5, .08, .02, C.ink), w / 2 + .05, .5, 0)));
  const cv = document.createElement("canvas"), cw = 512, ch = Math.round(cw * (h - .12) / (w - .12)); cv.width = cw; cv.height = ch;
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
  const geo = new T.ShapeGeometry(roundRect(w - .12, h - .12, .22), 16), p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / (w - .12) + .5, p.getY(i) / (h - .12) + .5);
  const scr = new T.Mesh(geo, new T.MeshBasicMaterial({map: tex, toneMapped: false})); scr.position.z = .125;
  g.add(body, scr);
  let last;
  g.userData.paint = (...a) => { const k = a.join(); if (k === last) return; last = k; const x = cv.getContext("2d"); x.clearRect(0, 0, cw, ch); paint(x, cw, ch, ...a); tex.needsUpdate = true; };
  return g;
}
export function report() {
  const s = new T.Shape(); s.moveTo(-.5, -.68); s.lineTo(.2, -.68); s.lineTo(.5, -.38); s.lineTo(.5, .68); s.lineTo(-.5, .68); s.closePath();
  const f = new T.Shape(); f.moveTo(.2, -.68); f.lineTo(.5, -.38); f.lineTo(.2, -.38); f.closePath();
  const g = group(plate(s, .03, C.white, "clay", .012), at(plate(f, .03, C.teal, "clay", .008), 0, 0, .025));
  g.add(at(box(.5, .09, .02, .01, C.navy), -.12, .47, .05));
  [[.7, .24], [.7, .08], [.45, -.08]].forEach(([w, y]) => g.add(at(box(w, .055, .02, .01, "#B9C9CE"), -.36 + w / 2, y, .05)));
  g.add(at(ball(.12, C.green, "clay", 1, 1, .25), -.27, -.42, .05), limb([[-.32, -.42, .09], [-.28, -.46, .09], [-.21, -.37, .09]], .018, C.white));
  return bake(g);
}

export const FONT = '"Hind Siliguri", "Poppins", sans-serif';
export function rr(x, a, b, w, h, r) { x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); }
export function tick(x, a, b, s) { x.beginPath(); x.moveTo(a - s, b); x.lineTo(a - s * .25, b + s * .7); x.lineTo(a + s, b - s * .7); x.stroke(); }

export function stage(canvas, {fov = 28, shadow = 2048, exposure = 1} = {}) {
  const r = new T.WebGLRenderer({canvas, alpha: true, antialias: true, powerPreference: "high-performance"});
  r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = exposure;
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(fov, 1, .5, 120), pm = new T.PMREMGenerator(r);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  return {r, scene, cam, shadow, T};
}
export function sun(scene, color, power, from, half, size, target = [0, 0, 0]) {
  const l = new T.DirectionalLight(color, power); l.position.set(...from); l.target.position.set(...target); l.castShadow = true;
  Object.assign(l.shadow.camera, {left: -half, right: half, top: half, bottom: -half, near: 1, far: 60}); l.shadow.mapSize.set(size, size);
  l.shadow.bias = -.0004; l.shadow.normalBias = .03; l.shadow.radius = 5; scene.add(l, l.target); return l;
}
export {T};
