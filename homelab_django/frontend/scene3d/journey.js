// "আপনার নমুনার যাত্রা": স্ক্রলের সাথে সংগ্রাহক বাসায় আসেন, নমুনা ল্যাবে যায়, রিপোর্ট ফোনে ফেরে।
import {T, C, at, group, bake, box, ball, cyl, ring, limb, plate, roundRect, drop, mesh, person, scooter, tree, phone, report, stage, sun, FONT, rr, tick} from "./kit.js";

const clamp = (v) => Math.max(0, Math.min(1, v));
const part = (p, a, b) => clamp((p - a) / (b - a));
const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a, b, t) => a + (b - a) * t;
const back = (t) => (t <= 0 ? 0 : 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2));
export const CUTS = [0, .2, .52, .76, 1];
const HOME = 1.1, LAB = 19.2, START = -9;

function screen(x, w, h, slot, ok, done) {
  x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); x.textBaseline = "middle"; x.textAlign = "left";
  x.fillStyle = done ? C.green : C.deep; x.fillRect(0, 0, w, 210); x.fillStyle = "#fff"; x.font = "600 54px " + FONT;
  x.fillText(done ? "রিপোর্ট প্রস্তুত" : "সময় বাছুন", 44, 130);
  if (done) {
    x.fillStyle = "#EFF7F7"; rr(x, 60, 270, w - 120, 420, 20);
    x.fillStyle = C.navy; rr(x, 100, 320, 190, 26, 13); x.fillStyle = "#B9C9CE"; [290, 250, 290, 180].forEach((k, i) => rr(x, 100, 390 + i * 54, k, 18, 9));
    x.fillStyle = C.green; x.beginPath(); x.arc(w - 120, 630, 42, 0, 7); x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 11; x.lineCap = x.lineJoin = "round"; tick(x, w - 120, 630, 17);
    x.fillStyle = C.deep; rr(x, 60, 750, w - 120, 110, 22); x.fillStyle = "#fff"; x.textAlign = "center"; x.font = "600 48px " + FONT; x.fillText("ডাউনলোড", w / 2, 809);
    return;
  }
  ["৮টা-১০টা", "১০টা-১২টা", "১২টা-২টা", "২টা-৪টা"].forEach((s, i) => {
    const on = i === 0 && slot; x.fillStyle = on ? C.teal : "#E6F0F0"; rr(x, 50, 260 + i * 116, w - 100, 92, 18);
    x.fillStyle = on ? C.navy : C.navy; x.font = (on ? "700" : "500") + " 44px " + FONT; x.fillText(s, 84, 309 + i * 116);
    if (on) { x.strokeStyle = C.navy; x.lineWidth = 10; x.lineCap = x.lineJoin = "round"; tick(x, w - 110, 306, 17); }
  });
  x.fillStyle = ok ? C.deep : "#C9D6D9"; rr(x, 50, 750, w - 100, 110, 22); x.fillStyle = "#fff"; x.textAlign = "center"; x.font = "600 48px " + FONT; x.fillText(ok ? "বুক হয়েছে" : "বুক করুন", w / 2, 809);
}

function house() {
  const g = group(at(box(4.2, 2.7, 3, .12, "#FFF3DD"), 0, 1.35, 0), at(box(4.5, .22, 3.3, .08, C.teal), 0, .1, 0));
  const tri = new T.Shape(); tri.moveTo(-2.1, 0); tri.lineTo(2.1, 0); tri.lineTo(0, 1.55); tri.closePath();
  g.add(at(plate(tri, 2.9, "#FFF3DD", "clay", .04), 0, 2.62, -1.45));
  const L = Math.hypot(2.55, 1.88), A = Math.atan2(1.88, 2.55);
  for (const s of [-1, 1]) g.add(at(box(L + .1, .2, 3.6, .08, C.deep), s * 1.27, 3.36, 0, 0, 0, -s * A));
  g.add(at(box(.5, 1.3, .5, .06, C.white), 1.25, 3.95, -.5), at(box(.64, .16, .64, .06, C.teal), 1.25, 4.6, -.5));
  g.add(at(box(1.0, 1.8, .14, .06, C.deep), 1.1, .98, 1.52), at(ball(.06, C.gold, "gloss"), 1.43, .95, 1.63), at(box(1.4, .16, .8, .06, C.white), 1.1, .12, 1.95), at(box(1.5, .12, .8, .05, C.mint), 1.1, 2.1, 1.8, .18));
  g.add(at(box(1.6, 1.35, .14, .06, C.white), -.85, 1.55, 1.5), at(box(1.36, 1.1, .14, .04, "#FFD98A", "glow"), -.85, 1.55, 1.52), at(box(1.9, .12, .34, .05, C.teal), -.85, .82, 1.62));
  g.add(at(cyl(.36, .36, .08, "#FFD98A", "glow"), 0, 3.35, 1.48, Math.PI / 2), at(ring(.38, .06, C.white), 0, 3.35, 1.52));
  for (const x of [-1.5, -.85, -.2]) g.add(at(ball(.2, C.leaf), x, .98, 1.68), at(ball(.08, x === -.85 ? C.gold : "#F0718A"), x + .08, 1.12, 1.82));
  // জানালায় দাদি
  const h = group(ball(.32, C.skin1), at(ball(.36, C.grey, "clay", 1, 1, .8), 0, .09, -.06), at(ball(.17, C.grey), 0, .43, -.05), at(ball(.4, C.green, "clay", 1, .7, .4), 0, -.5, -.05));
  for (const s of [-1, 1]) h.add(at(ball(.034, C.navy), s * .1, .02, .3), at(ring(.07, .012, C.navy), s * .1, .02, .325));
  h.add(at(ring(.07, .013, C.navy, "clay", Math.PI * .8), 0, -.09, .3, 0, 0, Math.PI * 1.1)); g.add(at(h, -.85, 1.6, 1.58));
  return g;
}
function lab() {
  const g = group(at(box(4.4, 5.4, 3.4, .14, C.white), 0, 2.7, 0), at(box(3, 3.8, 3, .14, C.blue), 3.5, 1.9, -.1), at(box(4.7, .26, 3.7, .1, C.teal), 0, 5.42, 0), at(box(3.2, .22, 3.2, .09, C.navy), 3.6, 3.85, -.1), at(box(8.6, .22, 4.1, .08, C.grey), 1.4, .08, 0));
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) g.add(at(box(.85, .8, .1, .05, "#8FD6E8", "gloss"), -1.35 + c * 1.35, 2.35 + r * 1.05 * 0 + r * 0, 1.7));
  for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) g.add(at(box(.8, .8, .1, .05, "#D8F2FA", "gloss"), 2.95 + c * 1.15, 1.25 + r * 1.25, 1.42));
  g.add(at(box(1.7, 1.55, .12, .06, C.navy), 0, .95, 1.7), at(box(.7, 1.35, .12, .04, "#8FD6E8", "gloss"), -.4, .9, 1.74), at(box(.7, 1.35, .12, .04, "#8FD6E8", "gloss"), .4, .9, 1.74), at(box(2.2, .16, 1, .06, C.teal), 0, 1.86, 2.0));
  // ফ্লাস্ক চিহ্ন
  const f = new T.Shape(); f.moveTo(-.2, .8); f.lineTo(-.2, .2); f.lineTo(-.72, -.62); f.quadraticCurveTo(-.8, -.85, -.55, -.85); f.lineTo(.55, -.85); f.quadraticCurveTo(.8, -.85, .72, -.62); f.lineTo(.2, .2); f.lineTo(.2, .8); f.closePath();
  const q = new T.Shape(); q.moveTo(-.44, -.22); q.quadraticCurveTo(-.15, -.05, .08, -.22); q.quadraticCurveTo(.25, -.34, .44, -.22); q.lineTo(.64, -.6); q.quadraticCurveTo(.68, -.76, .52, -.76); q.lineTo(-.52, -.76); q.quadraticCurveTo(-.68, -.76, -.64, -.6); q.closePath();
  const s = group(plate(f, .16, C.navy, "gloss", .05), at(plate(q, .12, C.mint, "gloss", .03), 0, 0, .13), at(box(.62, .16, .3, .06, C.navy, "gloss"), 0, .86, .08)); s.scale.setScalar(.95);
  g.add(at(s, 0, 4.05, 1.72));
  return g;
}

export function buildJourney(canvas, small) {
  const st = stage(canvas, {fov: 30}), {scene, cam} = st;
  scene.environmentIntensity = .55; scene.add(new T.HemisphereLight("#FFFFFF", "#BFE3D3", 1.1)); scene.fog = new T.Fog("#EFF7F7", 24, 46);
  const light = sun(scene, "#FFF4E2", 2.1, [6, 14, 11], small ? 9 : 14, small ? 1024 : 2048);

  const w = group(), far = group();
  const ground = at(box(140, 1, 60, .02, "#BFE3D3"), 10, -.5, -24); w.add(ground, at(box(140, 1.6, 4, .3, "#9FD2BF"), 10, -1.0, 4.4));
  w.add(at(box(140, .1, 2.5, .04, C.road), 10, .0, 2.9), at(box(140, .16, .7, .05, C.white), 10, .02, 1.25), at(box(140, .14, .35, .05, C.white), 10, .02, 4.3));
  for (let i = -24; i < 40; i++) w.add(at(box(.9, .02, .1, .01, C.white), i * 1.9, .055, 2.9));
  w.add(at(house(), 0, 0, -1.2), at(lab(), 19, 0, -1.4));
  [[-4.6, -1.6, 1.3], [-6.4, -.4, 1], [4, -2.2, 1.45], [5.8, -.5, .95], [8.8, -1.8, 1.4], [10.4, -.4, 1.05], [13.2, -1.6, 1.5], [14.9, -.2, .9], [25.4, -.8, 1.3], [28, -2, 1.6], [-10, -2, 1.5]].forEach(([x, z, s], i) => w.add(at(tree(s, i % 2 ? C.leaf : C.green), x, 0, z)));
  [[-3.2, .3], [3, .2], [7.3, .3], [11.9, .2], [24.3, .3]].forEach(([x, z], i) => w.add(at(ball(.34, i % 2 ? C.green : C.leaf, "clay", 1.3, .8, 1), x, .2, z)));
  // দূরের শহর
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 30; i++) {
    const x = -30 + i * 2.9 + rnd() * 1.2, z = -10 - rnd() * 7, h = 2.2 + rnd() * 3.6, b = 1.8 + rnd() * 1.4;
    far.add(at(box(b, h, 2, .12, ["#D3E8E6", "#DDEEF2", "#C7E2DF"][i % 3]), x, h / 2, z));
    for (let y = 1.2; y < h - .6; y += 1.1) for (const k of [-.28, .28]) far.add(at(box(b * .26, .5, .06, .03, "#F6FBFB"), x + k * b, y, z + 1.01));
  }
  w.add(far); scene.add(bake(w));
  const clouds = [[1.5, 9.4, -7, 1], [9.5, 8.6, -8, 1.3]].map(([x, y, z, k]) => { const c = bake(group(ball(.8, "#fff"), at(ball(.6, "#fff"), .85, -.1, 0), at(ball(.55, "#fff"), -.85, -.12, 0), at(ball(.5, "#fff"), .3, .4, .1))); at(c, x, y, z); c.scale.setScalar(k); c.userData.x = x; scene.add(c); return c; });

  const bike = scooter(); bike.scale.setScalar(1.12); scene.add(bike);
  const dr = bake(group(drop(1.1))), ph = phone(screen), pp = report(); scene.add(dr, ph, pp);
  const pin = bake(group(at(cyl(.5, 0, .75, C.blue, "gloss"), 0, .38, 0), at(ball(.52, C.blue, "gloss"), 0, .95, 0), at(ball(.24, C.white), 0, .98, .36))); scene.add(pin);

  let wide = true, asp = 1;
  function draw(p, t) {
    const toHome = ease(part(p, .18, .38)), toLab = ease(part(p, .52, .74)), home = ease(part(p, .79, .94));
    const x = lerp(lerp(START, HOME, toHome), LAB, toLab);
    bike.position.set(x, .06 + Math.abs(Math.sin(x * 2.2)) * .035, 2.9); bike.userData.wheels.forEach((k) => { k.rotation.z = -x / .33; });
    // ক্যামেরা
    const v = Math.tan(cam.fov * Math.PI / 360), ride = Math.sin(toLab * Math.PI);
    const tx = lerp(lerp(0, 19.9, toLab), 0, home), dist = wide ? 20 + ride * 5 + toLab * 1.5 * (1 - home) : 27 + ride * 3;
    const shift = wide ? dist * v * asp * .2 : -.6, up = wide ? 4.4 : 5.6;  // বাঁয়ে ও উপরে লেখার জায়গা ফাঁকা থাকে
    cam.position.set(tx - shift + 1.5 - ride * 5, up + 1.6 + ride * 1.6, dist); cam.lookAt(tx - shift, up, 0); cam.updateMatrixWorld();
    light.position.set(tx + 6, 14, 11); light.target.position.set(tx, 0, 0);
    clouds.forEach((c, i) => { c.visible = wide; c.position.x = tx + c.userData.x + Math.sin(t * .15 + i) * .8 - ride * 2; });
    // ফোন: শুরুতে ও শেষে সামনে
    const show = Math.max(1 - ease(part(p, .18, .28)), ease(part(p, .82, .92))), landed = p > .925, D = 11;
    const spot = (nx, ny) => cam.localToWorld(new T.Vector3(nx * v * asp * D, ny * v * D, -D)), sx = wide ? .7 : .42, sy = wide ? -.12 : -.3;
    ph.visible = show > .01; ph.scale.setScalar((wide ? 1.12 : .95) * Math.max(.01, show)); ph.position.copy(spot(sx, sy + Math.sin(t) * .012));
    ph.quaternion.copy(cam.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(-.05, -.3 + Math.sin(t * .7) * .1 + (1 - show) * 2.4, -.05 + Math.sin(part(p, .925, .97) * Math.PI) * .12)));
    ph.userData.paint(+(p > .06), +(p > .12), +landed);
    // নমুনা নেওয়া, ঠিকানার চিহ্ন
    const take = part(p, .4, .52), k = back(part(p, .39, .43)) * (1 - ease(part(p, .47, .52)));
    dr.visible = k > .01; dr.scale.setScalar(Math.max(.01, k)); dr.position.set(lerp(-.85, HOME - 1.03, ease(part(p, .45, .52))), lerp(4.3, 1.6, ease(part(p, .45, .52))) + Math.sin(t * 2) * .05, 3); dr.rotation.y = t + take * 5;
    const pk = p < .76 ? (toLab > .3 ? back(part(p, .64, .7)) : back(part(p, .22, .28)) * (1 - ease(part(p, .38, .42)))) : 1 - ease(part(p, .8, .84));
    pin.visible = pk > .01; pin.scale.setScalar(Math.max(.01, pk) * 1.1); pin.position.set(toLab > .3 ? 19 : 0, (toLab > .3 ? 6.3 : 5.6) + Math.sin(t * 2.2) * .15, .4);
    // রিপোর্ট উড়ে ফেরে
    const f = ease(part(p, .78, .88)), o = back(part(p, .76, .8));
    pp.visible = o > .01 && !landed; pp.scale.setScalar(Math.max(.01, o) * lerp(1.5, .8, f));
    pp.position.set(19, 4.4, 2.6).lerp(spot(sx, sy), f); pp.position.y += Math.sin(f * Math.PI) * 1.2; pp.rotation.set(Math.sin(f * Math.PI) * .5, f * Math.PI * 4 - .2, Math.sin(f * Math.PI) * .4);
    st.r.render(scene, cam);
  }
  function size(w, h) { asp = w / h; wide = asp > 1; cam.aspect = asp; cam.fov = wide ? 30 : 34; cam.updateProjectionMatrix(); }
  return {st, draw, size};
}
