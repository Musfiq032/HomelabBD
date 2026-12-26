// প্রশ্নোত্তরের পাশের স্থির 3D ছবি। একবার রেন্ডার করে static/img/3d-এ রাখা, সাইটে এই ফাইল লোড হয় না।
import {T, C, at, group, bake, box, ball, cyl, ring, limb, plate, roundRect, drop, mesh, tree, stage, sun, testTube} from "./kit.js";
const pose = (deg, r, z) => [Math.sin(deg * Math.PI / 180) * r, Math.cos(deg * Math.PI / 180) * r, z];
function clock() {
  const g = group(at(cyl(3, 3, .55, C.white, "gloss", 72), 0, 0, 0, Math.PI / 2), at(ring(2.95, .3, C.mist, "gloss"), 0, 0, .2));
  // ৯টা থেকে ৮টা: ঘড়ির কাঁটার দিকে ৩৩০ ডিগ্রি
  g.add(at(mesh(new T.TorusGeometry(2.95, .33, 20, 90, Math.PI * 330 / 180), C.teal, "gloss"), 0, 0, .24, 0, 0, Math.PI * 210 / 180));
  for (let i = 0; i < 12; i++) { const p = pose(i * 30, 2.3, .3); g.add(at(box(.1, i % 3 ? .2 : .36, .08, .03, i % 3 ? C.grey : C.navy), ...p, 0, 0, -i * Math.PI / 6)); }
  const m = group(ball(.62, C.navy, "gloss")); const cr = new T.Shape(); cr.absarc(0, 0, .33, .9, 5.4, false); cr.absarc(.2, .02, .27, 5.0, 1.2, true); m.add(at(plate(cr, .08, C.gold, "clay", .02), 0, 0, .56)); g.add(at(m, ...pose(270, 2.95, .55)));
  g.add(at(group(ball(.62, C.gold, "gloss"), at(drop(.62, C.deep), 0, .02, .5)), ...pose(240, 2.95, .55)));
  return g;
}
function calendar() {
  const g = group(at(plate(roundRect(5, 4.4, .45), .5, C.white, "gloss", .07), 0, 0, -.25), at(plate(roundRect(5, 1.1, .45), .56, C.blue, "gloss", .08), 0, 1.68, -.27));
  for (const x of [-1.4, 1.4]) g.add(limb([[x, 1.9, .35], [x, 2.75, .1], [x, 1.9, -.5]], .12, C.navy, "gloss"));
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) g.add(at(box(.78, .68, .16, .1, r === 1 && c === 2 ? C.teal : C.mist), -1.65 + c * 1.1, .55 - r * .95, .36));
  g.add(limb([[.3, -.4, .55], [.5, -.6, .55], [.86, -.18, .55]], .07, C.white));
  const k = group(at(cyl(1.15, 1.15, .4, C.navy, "gloss", 48), 0, 0, 0, Math.PI / 2), at(cyl(.95, .95, .42, C.white, "clay", 48), 0, 0, .03, Math.PI / 2), limb([[0, 0, .3], [0, .62, .3]], .06, C.navy), limb([[0, 0, .3], [.4, -.22, .3]], .07, C.teal)); g.add(at(k, 2.3, -1.9, .9));
  return g;
}
function map() {
  const g = group(at(plate(roundRect(6, 5, .7), .4, C.green, "clay", .08), 0, -1.6, 0, -Math.PI / 2), at(box(6, .06, .7, .02, C.road), 0, -1.08, 1.1), at(box(.7, .06, 5, .02, C.road), -1.3, -1.075, 0));
  g.add(at(limb([[3, 0, -1.6], [1.6, 0, -1.2], [.6, 0, -2.4]], .28, C.sky), 0, -1.27, 0));
  [[-2.3, -1.4, 1.5], [-2.3, 0, 1], [.2, -1.2, 1.1], [1.4, .1, .8], [2.4, 0, 1.3], [-2.3, 2.0, .7], [.4, 2.0, .7]].forEach(([x, z, h], i) => g.add(at(box(.9, h, .8, .08, [C.white, C.cream, "#D8F2FA"][i % 3]), x, -1.1 + h / 2, z), at(box(1, .12, .9, .04, [C.teal, C.blue, C.navy][i % 3]), x, -1.1 + h, z)));
  g.add(at(tree(.7), 2.2, -1.1, 2), at(tree(.6, C.green), -.4, -1.1, .1));
  const pin = group(at(cyl(1.2, .02, 2.1, C.teal, "gloss", 48), 0, 1.05, 0), at(ball(1.3, C.teal, "gloss"), 0, 2.55, 0), at(cyl(.72, .72, .3, C.white, "clay", 48), 0, 2.6, 1.22, Math.PI / 2), at(ring(.72, .07, C.white), 0, 2.6, 1.37), at(drop(.85, C.teal, "clay"), 0, 2.6, 1.32));
  g.add(at(pin, .6, -1.05, .9, -.25, .55, 0)); return g;
}
function pay() {
  const g = group(), taka = (c) => group(cyl(.85, .85, .22, C.gold, "gloss", 48), at(ring(.72, .06, "#E89B1C", "gloss"), 0, .11, 0, Math.PI / 2));
  for (let i = 0; i < 5; i++) g.add(at(taka(), -2 + (i % 2) * .07, -1.9 + i * .24, 1.2)); for (let i = 0; i < 3; i++) g.add(at(taka(), -.4 - (i % 2) * .08, -1.9 + i * .24, 1.9));
  const ph = group(at(plate(roundRect(2.6, 4.7, .42), .2, C.navy, "gloss", .07), 0, 0, 0), at(plate(roundRect(2.35, 4.45, .34), .02, C.white, "clay", .005), 0, 0, .27), at(plate(roundRect(2.35, 1.3, .34), .02, C.deep, "clay", .005), 0, 1.575, .28), at(box(1.8, .5, .06, .12, C.teal), 0, -1.7, .3), at(cyl(.62, .62, .1, C.green, "clay", 48), 0, .1, .32, Math.PI / 2), limb([[-.28, .1, .42], [-.08, -.12, .42], [.3, .32, .42]], .07, C.white));
  g.add(at(ph, 1.1, .3, 0, -.05, -.25, -.1));
  const note = (c, x, y, r) => at(group(box(3, .08, 1.45, .03, c), at(cyl(.42, .42, .1, C.white, "clay", 32), 0, .01, 0), at(box(2.6, .1, 1.1, .03, c), 0, -.004, 0)), x, y, 0, .9, 0, r); g.add(note(C.green, -1.7, 1.1, .25), note(C.mint, -1.5, .75, .12));
  return g;
}
export const stills = {
  render(name, canvas, w, h) {
    const st = stage(canvas, {fov: 24}); st.r.setSize(w, h, false);
    const o = {clock, calendar, map, pay}[name](); st.scene.add(bake(o)); st.scene.environmentIntensity = .55;
    sun(st.scene, "#FFF6E8", 2.5, [5, 9, 9], 6, 2048);
    const a = {clock: [0, 0, 0, 19], calendar: [-.35, .1, 0, 17.5], map: [-.55, 0, .55, 19.5], pay: [.15, .05, 0, 17.5]}[name];
    o.rotation.y = a[0]; st.cam.aspect = w / h; st.cam.position.set(0, a[3] * Math.sin(a[2] || .12), a[3] * Math.cos(a[2] || .12)); st.cam.lookAt(0, name === "map" ? .5 : 0, 0); st.cam.updateProjectionMatrix(); st.r.render(st.scene, st.cam);
  }
};
