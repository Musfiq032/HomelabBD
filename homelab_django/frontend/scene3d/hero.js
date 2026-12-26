// ব্যানারের দৃশ্য: ভাসমান দ্বীপে একটি ঘর, ভেতরে নমুনা নেওয়া হচ্ছে, বাইরে স্কুটার ঘুরছে।
import {T, C, at, group, bake, box, ball, cyl, ring, limb, plate, roundRect, drop, mesh, grandmother, collector, scooter, tree, plant, testTube, phone, report, stage, sun, FONT, rr, tick} from "./kit.js";

const STEPS = ["বুকিং", "নমুনা নেওয়া", "ল্যাবে পরীক্ষা", "রিপোর্ট"];
function screen(x, w, h, done) {
  x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); x.fillStyle = C.deep; x.fillRect(0, 0, w, 250);
  x.fillStyle = "#fff"; x.textBaseline = "middle"; x.font = "600 54px " + FONT; x.fillText("আপনার অর্ডার", 44, 130);
  x.fillStyle = C.mint; rr(x, 44, 188, 424, 16, 8); x.fillStyle = "#fff"; rr(x, 44, 188, 106 * done + 10, 16, 8);
  STEPS.forEach((s, i) => {
    const y = 350 + i * 168, on = i < done;
    if (i < 3) { x.fillStyle = i < done - 1 ? C.green : "#D6E1E4"; x.fillRect(77, y, 10, 168); }
    x.fillStyle = on ? C.green : "#D6E1E4"; x.beginPath(); x.arc(82, y, 38, 0, 7); x.fill();
    if (on) { x.strokeStyle = "#fff"; x.lineWidth = 10; x.lineCap = x.lineJoin = "round"; tick(x, 82, y, 16); }
    x.fillStyle = on ? C.navy : "#7D8AA0"; x.font = (on ? "600" : "500") + " 50px " + FONT; x.fillText(s, 146, y + 4);
  });
}

function room() {
  const g = group();
  const W = 5.7, D = 4.5, H = 3.15;
  g.add(at(box(W, .22, D, .08, C.wood), 0, .11, 0));
  for (let i = 1; i < 8; i++) g.add(at(box(W - .2, .012, .025, .005, C.woodDark), 0, .222, -D / 2 + i * D / 8));
  g.add(at(box(W, H, .2, .07, C.cream), 0, H / 2, -D / 2 + .1), at(box(.2, H, D, .07, "#FFDFAE"), -W / 2 + .1, H / 2, 0));
  g.add(at(box(W + .16, .2, .36, .08, C.teal), 0, H + .06, -D / 2 + .1), at(box(.36, .2, D + .16, .08, C.teal), -W / 2 + .1, H + .06, 0));
  // জানালা ও পর্দা
  g.add(at(box(1.5, 1.35, .1, .05, C.white), .3, 1.95, -2.02), at(box(1.28, 1.13, .1, .04, "#1E2F5B"), .3, 1.95, -1.99), at(ball(.15, "#FFF6DA", "glow", 1, 1, .2), .62, 2.2, -1.94), at(box(.07, 1.2, .08, .02, C.white), .3, 1.95, -1.94), at(box(1.3, .07, .08, .02, C.white), .3, 1.95, -1.94));
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) g.add(at(limb([[0, .72, 0], [0, -.72, 0]], .085, C.mint), .3 + s * (.72 + i * .13), 1.94, -1.9));
  g.add(limb([[-.75, 2.74, -1.9], [1.35, 2.74, -1.9]], .035, C.navy));
  // ছবি, ঘড়ি
  g.add(at(box(.07, .8, 1.05, .03, C.navy), -2.62, 2.15, .35), at(box(.07, .66, .91, .02, C.white), -2.6, 2.15, .35), at(ball(.24, C.green, "clay", .1, 1, 1), -2.55, 1.98, .5), at(ball(.17, C.leaf, "clay", .1, 1, 1), -2.55, 1.95, .15), at(ball(.08, C.gold, "clay", .15, 1, 1), -2.55, 2.32, .1));
  g.add(at(cyl(.3, .3, .1, C.navy), 1.95, 2.35, -2.0, Math.PI / 2), at(cyl(.25, .25, .1, C.white), 1.95, 2.35, -1.98, Math.PI / 2), limb([[1.95, 2.35, -1.9], [1.95, 2.5, -1.9]], .018, C.navy), limb([[1.95, 2.35, -1.9], [2.05, 2.29, -1.9]], .022, C.navy));
  // কার্পেট
  g.add(at(cyl(1.55, 1.55, .05, C.blue), .05, .24, .25), at(cyl(1.32, 1.32, .05, C.sky), .05, .25, .25), at(cyl(1.2, 1.2, .05, C.blue), .05, .258, .25));
  // সোফা (ডান দিকে মুখ)
  const s = group(at(box(1.05, .42, 2.3, .14, C.blue), 0, .33, 0), at(box(.36, 1.05, 2.3, .16, C.blue), -.45, .72, 0), at(box(1.1, .62, .34, .15, C.blue), .02, .52, 1.12), at(box(1.1, .62, .34, .15, C.blue), .02, .52, -1.12), at(box(.8, .2, .92, .09, C.sky), .12, .6, .47), at(box(.8, .2, .92, .09, C.sky), .12, .6, -.47), at(box(.2, .5, .5, .1, C.gold), -.16, .92, -.62, .3, .1, -.25));
  g.add(at(s, -1.75, .2, .15));
  // টেবিল, নমুনার বাক্স
  const t = group(at(box(1.15, .09, .72, .04, C.wood), 0, .72, 0)); for (const x of [-1, 1]) for (const z of [-1, 1]) t.add(at(cyl(.04, .03, .7, C.woodDark), x * .48, .36, z * .27));
  t.add(at(box(.6, .5, .44, .08, C.white, "gloss"), -.12, 1.03, 0), at(box(.62, .07, .46, .03, C.teal), -.12, 1.18, 0), at(ring(.12, .028, C.navy, "clay", Math.PI), -.12, 1.28, 0), at(drop(.24), -.12, 1.0, .21));
  [C.mint, C.blue, "#E5484D"].forEach((c, i) => t.add(at(limb([[0, 0, 0], [0, .2, 0]], .04, C.white), .32 + i * .1, .82, .12), at(cyl(.05, .05, .07, c), .32 + i * .1, 1.08, .12)));
  g.add(at(t, 1.95, .2, -1.45));
  // টুল
  g.add(at(cyl(.36, .36, .13, C.white), .81, .74, .3), at(cyl(.06, .06, .5, C.navy), .81, .46, .3), at(cyl(.3, .32, .07, C.navy), .81, .26, .3));
  g.add(at(plant(), -2.2, .22, -1.65));
  // বাতি
  g.add(at(cyl(.24, .26, .06, C.navy), -1.25, .25, -1.75), limb([[-1.25, .25, -1.75], [-1.25, 1.95, -1.75]], .03, C.navy), at(cyl(.18, .32, .42, "#FFE3A3", "glow"), -1.25, 2.1, -1.75));
  // বিড়াল
  g.add(at(ball(.25, C.orange, "clay", 1.25, .8, 1), .1, .42, 1.45), at(ball(.17, C.orange), .38, .52, 1.55), at(cyl(.001, .06, .12, C.orange), .32, .69, 1.52), at(cyl(.001, .06, .12, C.orange), .45, .69, 1.55), limb([[-.2, .38, 1.4], [-.38, .34, 1.55], [-.25, .32, 1.72]], .05, C.orange), at(ball(.018, C.navy), .44, .55, 1.7), at(ball(.018, C.navy), .5, .55, 1.64));
  return g;
}

export function buildHero(canvas, small) {
  const st = stage(canvas, {fov: 26, exposure: 1.02}), {scene, cam} = st;
  const world = group(); scene.add(world); scene.environmentIntensity = .36;
  sun(scene, "#FFF0DA", 2.7, [7, 11, 6], 7.5, small ? 1024 : 2048);
  const rim = new T.DirectionalLight("#2CC9B5", 1.6); rim.position.set(-8, 5, -7); scene.add(rim);
  const lamp = new T.PointLight("#FFC56B", 9, 6, 1.6); lamp.position.set(-1, 2.3, -1.2); world.add(lamp);

  const X = 4.3, Z = 3.75, R = 1.5, isl = group();
  const flat = (w, d, r, h, y, c, b = .06) => at(plate(roundRect(w, d, r), h, c, "clay", b), 0, y, 0, -Math.PI / 2);
  isl.add(flat(10.1, 9, 2, .3, -.42, "#119A69"), flat(9.5, 8.4, 1.8, .55, -1.05, C.deep), flat(7.9, 6.8, 1.6, .5, -1.6, "#0A5C58"));
  const road = roundRect(X * 2 + .95, Z * 2 + .95, R + .47); road.holes.push(roundRect(X * 2 - .95, Z * 2 - .95, R - .47));
  isl.add(at(plate(road, .03, C.road, "clay", .01), 0, -.06, 0, -Math.PI / 2));
  const loop = new T.CurvePath(), corner = (cx, cz, a) => new T.CubicBezierCurve3(...[0, 1, 2, 3].map((i) => { const k = .5523, q = [[1, 0], [1, k], [k, 1], [0, 1]][i], c = Math.cos(a), s = Math.sin(a); return new T.Vector3(cx + R * (q[0] * c - q[1] * s), 0, cz + R * (q[0] * s + q[1] * c)); }));
  const cs = [corner(-X + R, Z - R, Math.PI / 2), corner(-X + R, -Z + R, Math.PI), corner(X - R, -Z + R, -Math.PI / 2), corner(X - R, Z - R, 0)];
  cs.forEach((c, i) => { loop.add(c); loop.add(new T.LineCurve3(c.v3, cs[(i + 1) % 4].v0)); });
  const len = loop.getLength();
  for (let i = 0; i < 34; i++) { const p = loop.getPointAt(i / 34), t = loop.getTangentAt(i / 34); isl.add(at(box(.34, .02, .06, .01, C.white), p.x, -.012, p.z, 0, -Math.atan2(t.z, t.x), 0)); }
  isl.add(at(tree(.8), 3.35, 0, -2.6), at(tree(.62, C.green), 3.3, 0, -1.5), at(ball(.3, C.leaf, "clay", 1.2, .8, 1), 3.3, .15, 1.2), at(ball(.22, C.green), 3.32, .12, 1.65), at(ball(.2, C.leaf), -3.2, .1, 2.1));
  const lp = group(limb([[0, 0, 0], [0, 2.1, 0], [-.35, 2.3, 0]], .05, C.navy), at(ball(.15, "#FFE9A8", "glow"), -.42, 2.2, 0)); isl.add(at(lp, -3.35, 0, -2.6, 0, Math.PI, 0));
  isl.add(room()); world.add(bake(isl));

  const gran = at(grandmother(), -1.55, .98, .3, 0, Math.PI / 2, 0), col = at(collector(), .78, .9, .3, 0, -Math.PI / 2, 0); world.add(gran, col);
  const bike = scooter(); bike.scale.setScalar(.72); world.add(bike);

  const float = group(); scene.add(float);
  const ph = phone(screen), tb = testTube(), pp = report(), d1 = bake(group(drop(.95, C.teal))), d2 = bake(group(drop(.5, C.sky)));
  float.add(ph, tb, pp, d1, d2);

  function draw(t, mx = 0, my = 0, sc = 0) {
    world.rotation.y = -.3 + Math.sin(t * .35) * .07 + mx * .32 + sc * .8; world.rotation.x = my * .08; world.position.y = Math.sin(t * .8) * .07 - .35;
    const u = ((t * .85 / len) + .955) % 1, p = loop.getPointAt(u), q = loop.getTangentAt(u);
    bike.position.set(p.x, -.02, p.z); bike.rotation.y = -Math.atan2(q.z, q.x); bike.userData.wheels.forEach((w) => { w.rotation.z = -t * 4; });
    gran.rotation.z = Math.sin(t * 1.1) * .012; col.rotation.z = Math.sin(t * 1.3 + 1) * .018;
    const put = (o, x, y, z, rx, ry, rz, a, f, k) => { o.position.set(x + mx * k, y + Math.sin(t * a + f) * .13 - my * k * .5 + sc * k * 1.4, z); o.rotation.set(rx + Math.sin(t * a * .8 + f) * .05, ry + Math.sin(t * a * .6 + f) * .14 + mx * .3, rz); };
    put(ph, 3.45, .55, 6.2, -.1, -.34, -.08, .9, 0, .7); put(tb, -4.1, 2.75, 1.5, .15, .3, .42, 1.1, 2, .5);
    put(pp, 3.9, 4.15, -.6, -.1, -.35, .14, 1, 4, .35); put(d1, -3.0, 5.15, -1.5, 0, 0, .1, 1.2, 1, .3); put(d2, -4.9, .1, 2.4, 0, 0, -.12, 1.4, 3, .8);
    ph.userData.paint(1 + Math.floor(t / 2.2 + 1) % 4);
    st.r.render(scene, cam);
  }
  function size(w, h) {  // মাঝের বর্গাকার অংশ সব মাপে দেখা যায়, স্থির ছবিও সেই মাপে তোলা
    cam.aspect = w / h; const base = 26 * Math.PI / 180;
    cam.fov = (w >= h ? base : 2 * Math.atan(Math.tan(base / 2) * h / w)) * 180 / Math.PI;
    cam.position.set(0, 9.2, 25.5); cam.lookAt(0, 1.0, 0); cam.updateProjectionMatrix();
  }
  return {st, draw, size};
}
