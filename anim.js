"use strict";
/* Animowane postacie (mężczyzna / kobieta) pokazujące ćwiczenia.
   Szkielet: biodro + tułów + ręce i nogi z kątów (FK) albo z punktów oparcia (IK).
   Współrzędne: X w prawo, wysokość nad podłogą w górę. Postać patrzy w prawo. Kąty kończyn liczone od "w dół", dodatni = do przodu. */
const SEG = { torso:44, thigh:40, shin:40, ua:28, fa:26, foot:12, head:9, neck:10 };
const FLOOR = 150, STAND = { X:120, t:0, h:0, ua:0, fa:12, ul:0, ll:0, cv:0, fo:25 };
const rad = a => a * Math.PI / 180;
const limbDir = a => [Math.sin(rad(a)), -Math.cos(rad(a))];   // od "w dół", y w górę
const upDir = t => [Math.sin(rad(t)), Math.cos(rad(t))];       // od "w górę"
const add = (p, d, k) => [p[0] + d[0] * k, p[1] + d[1] * k];

function ik(S, T, a, b, bend){
  const dx = T[0] - S[0], dy = T[1] - S[1], d = Math.hypot(dx, dy) || 0.001;
  const dd = Math.min(Math.max(d, Math.abs(a - b) + 0.3), a + b - 0.3);
  const A = Math.acos(Math.max(-1, Math.min(1, (a * a + dd * dd - b * b) / (2 * a * dd))));
  const ang = Math.atan2(dy, dx) + A * bend;
  return { mid:[S[0] + a * Math.cos(ang), S[1] + a * Math.sin(ang)], end:[S[0] + dx / d * dd, S[1] + dy / d * dd] };
}
function lerpPose(A, B, u){
  const o = {}, keys = new Set(Object.keys(A).concat(Object.keys(B)));
  keys.forEach(k => {
    const a = A[k] !== undefined ? A[k] : B[k], b = B[k] !== undefined ? B[k] : A[k];
    o[k] = Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * u) : (typeof a === "number" ? a + (b - a) * u : b);
  });
  return o;
}
function poseAt(def, u){ // u w [0,1)
  const n = def.k.length - 1, f = (u % 1) * n, i = Math.min(n - 1, Math.floor(f));
  let s = f - i; if (!def.lin) s = (1 - Math.cos(Math.PI * s)) / 2;
  return lerpPose(def.k[i], def.k[i + 1], s);
}
function solve(p0, front){
  const p = Object.assign({}, STAND, p0);
  ["ul","ll","ua","fa","fo","ft","hd","kb","eb"].forEach(k => { if (p[k + "2"] === undefined) p[k + "2"] = p[k]; });
  const auto = p.H === undefined, hip = [p.X, auto ? 100 : p.H];
  const sh = add(hip, upDir(p.t), SEG.torso), hd = add(sh, upDir(p.t + p.h), SEG.neck + SEG.head);
  const ho = front ? 6 : 0, so = front ? 9 : 0, J = { hip, sh, head:hd, front };
  const leg = (sfx, off) => {
    const root = [hip[0] + off, hip[1]]; let knee, ank;
    const ft = p["ft" + sfx];
    if (ft) { const r = ik(root, ft, SEG.thigh, SEG.shin, p["kb" + sfx] || 1); knee = r.mid; ank = r.end; }
    else { knee = add(root, limbDir(p["ul" + sfx]), SEG.thigh); ank = add(knee, limbDir(p["ll" + sfx]), SEG.shin); }
    const fo = p["fo" + sfx], toe = [ank[0] + SEG.foot * Math.cos(rad(fo)), ank[1] - SEG.foot * Math.sin(rad(fo))];
    return { root, knee, ank, toe };
  };
  const arm = (sfx, off) => {
    const root = [sh[0] + off, sh[1]]; let el, hand;
    const h = p["hd" + sfx];
    if (h) { const r = ik(root, h, SEG.ua, SEG.fa, p["eb" + sfx] || -1); el = r.mid; hand = r.end; }
    else { el = add(root, limbDir(p["ua" + sfx]), SEG.ua); hand = add(el, limbDir(p["fa" + sfx]), SEG.fa); }
    return { root, el, hand };
  };
  J.near = { leg:leg("", ho), arm:arm("", so) };
  J.far = { leg:leg("2", -ho), arm:arm("2", -so) };
  J.cv = p.cv;
  if (auto) {
    let m = 1e9; const pts = [];
    [J.near, J.far].forEach(s => { pts.push([0, s.leg.ank[1] - 5], [0, s.leg.toe[1]], [0, s.leg.knee[1]], [0, s.arm.hand[1]], [0, s.arm.el[1]]); });
    pts.push([0, hip[1] - 6], [0, hd[1] - 9]); pts.forEach(q => m = Math.min(m, q[1]));
    const sub = q => { q[1] -= m; };
    [J.hip, J.sh, J.head].forEach(sub);
    [J.near, J.far].forEach(s => { [s.leg.root, s.leg.knee, s.leg.ank, s.leg.toe, s.arm.root, s.arm.el, s.arm.hand].forEach(sub); });
  }
  return J;
}
const COL = {
  m:{ skin:"#efc19b", hair:"#3f2d22", top:"#2f6fb0", pant:"#2d3b4d", shoe:"#f4f4f4" },
  f:{ skin:"#f2c9a8", hair:"#6a3b25", top:"#d9578f", pant:"#43365c", shoe:"#f4f4f4" }
};
function figureSVG(J, g){
  const c = COL[g], Y = y => (FLOOR - y).toFixed(1), P = q => q[0].toFixed(1) + "," + Y(q[1]);
  const line = (a, b, col, w, op) => `<line x1="${a[0].toFixed(1)}" y1="${Y(a[1])}" x2="${b[0].toFixed(1)}" y2="${Y(b[1])}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" ${op ? `opacity="${op}"` : ""}/>`;
  const limb = (s, far) => {
    const op = far ? 0.6 : 1, l = s.leg, a = s.arm;
    let h = "";
    h += line(l.root, l.knee, c.pant, 10.5, op) + line(l.knee, l.ank, g === "f" ? c.pant : c.skin, 9, op);
    h += line(l.ank, l.toe, c.shoe, 7.5, op);
    h += line(a.root, a.el, g === "f" ? c.skin : c.top, 8.5, op) + line(a.el, a.hand, c.skin, 7.5, op);
    h += `<circle cx="${a.hand[0].toFixed(1)}" cy="${Y(a.hand[1])}" r="4.2" fill="${c.skin}" ${far ? `opacity="${op}"` : ""}/>`;
    return h;
  };
  // tułów (krzywa dla kot–krowa)
  const hp = J.hip, sh = J.sh, dx = sh[0] - hp[0], dy = sh[1] - hp[1], L = Math.hypot(dx, dy) || 1;
  const nrm = [-dy / L, dx / L], ctrl = [(hp[0] + sh[0]) / 2 + nrm[0] * J.cv * 2, (hp[1] + sh[1]) / 2 + nrm[1] * J.cv * 2];
  const tw = J.front ? 21 : (g === "f" ? 14 : 16);
  const torso = `<path d="M${P(hp)} Q${P(ctrl)} ${P(sh)}" stroke="${c.top}" stroke-width="${tw}" stroke-linecap="round" fill="none"/>` +
    `<path d="M${P(hp)} L${P([hp[0] + (hp[0] - ctrl[0]) * 0, hp[1]])}" stroke="${c.pant}" stroke-width="${tw}" stroke-linecap="round"/>`;
  // głowa
  const axis = upDir(0), ax = [(J.head[0] - sh[0]) / (SEG.neck + SEG.head), (J.head[1] - sh[1]) / (SEG.neck + SEG.head)];
  const f = [ax[1], -ax[0]], hc = J.head, R = SEG.head;
  let hair = [];
  for (let i = 0; i <= 12; i++) { const ph = Math.PI * i / 12; hair.push(P([hc[0] + R * 1.08 * (Math.cos(ph) * ax[0] - Math.sin(ph) * f[0]), hc[1] + R * 1.08 * (Math.cos(ph) * ax[1] - Math.sin(ph) * f[1])])); }
  let head = line(sh, add(sh, ax, SEG.neck + 2), c.skin, 6);
  head += `<circle cx="${hc[0].toFixed(1)}" cy="${Y(hc[1])}" r="${R}" fill="${c.skin}"/>`;
  head += `<polygon points="${hair.join(" ")}" fill="${c.hair}"/>`;
  if (g === "f") { const p0 = [hc[0] - f[0] * R * 0.7 + ax[0] * R * 0.5, hc[1] - f[1] * R * 0.7 + ax[1] * R * 0.5];
    head += `<path d="M${P(p0)} Q${P([p0[0] - f[0] * 14 + ax[0] * 2, p0[1] - f[1] * 14 + ax[1] * 2])} ${P([p0[0] - f[0] * 12 - ax[0] * 12, p0[1] - f[1] * 12 - ax[1] * 12])}" stroke="${c.hair}" stroke-width="5" stroke-linecap="round" fill="none"/>`; }
  const eye = [hc[0] + f[0] * 4.2 + ax[0] * 1.5, hc[1] + f[1] * 4.2 + ax[1] * 1.5];
  head += `<circle cx="${eye[0].toFixed(1)}" cy="${Y(eye[1])}" r="1.3" fill="#2a2a2a"/>`;
  return limb(J.far, true) + torso + limb(J.near, false) + head;
}
function propsSVG(list){
  const Y = y => (FLOOR - y).toFixed(1);
  return (list || []).map(p => {
    if (p.r) return `<rect x="${p.r[0]}" y="${Y(p.r[3])}" width="${p.r[2] - p.r[0]}" height="${p.r[3] - p.r[1]}" fill="${p.c || "#b9a38a"}" rx="2"/>`;
    if (p.l) return `<line x1="${p.l[0]}" y1="${Y(p.l[1])}" x2="${p.l[2]}" y2="${Y(p.l[3])}" stroke="${p.c || "#b9a38a"}" stroke-width="${p.w || 4}" stroke-linecap="round"/>`;
    return "";
  }).join("");
}
const CHAIR = x => [{ l:[x + 2, 0, x + 2, 42], w:4 }, { l:[x + 48, 0, x + 48, 42], w:4 }, { r:[x, 42, x + 50, 46] }, { r:[x - 4, 46, x + 2, 88] }];
const WALL = x => [{ r:[x, 0, x + 8, 160], c:"#d3cdc4" }];
const SOFA = (x0, x1, h) => [{ r:[x0, 0, x1, h], c:"#c9b79f" }];

/* ===== definicje ===== */
const ST = (o) => Object.assign({}, o);
const PUSH_UP = { X:108.6, H:39.1, t:70.2, hd:[150, 0], ft:[33.3, 12], fo:80, eb:-1, kb:1 };
const PUSH_DN = { X:106, H:17.2, t:86.3, hd:[150, 0], ft:[26.2, 12], fo:80, eb:-1, kb:1 };
const LUNGE = { t:0, ul:80, ll:-5, ul2:-10, ll2:-100, fo2:70, ua:0, fa:10, ua2:0, fa2:10 };
const ANIM = {
  krazenia:{ T:3.2, lin:true, k:[0, 90, 180, 270, 360].map(a => ({ ua:a, fa:a, ua2:a, fa2:a })) },
  marsz:{ T:1.2, k:[
    { ul:85, ll:5, ul2:0, ll2:0, ua:-30, fa:70, ua2:35, fa2:100 },
    { ul:0, ll:0, ul2:85, ll2:5, ua:35, fa:100, ua2:-30, fa2:70 },
    { ul:85, ll:5, ul2:0, ll2:0, ua:-30, fa:70, ua2:35, fa2:100 }] },
  stepjack:{ front:true, T:1.6, k:[
    { ul:3, ll:3, ul2:-3, ll2:-3, ua:10, fa:10, ua2:-10, fa2:-10, fo:0, fo2:0 },
    { ul:24, ll:24, ul2:-24, ll2:-24, ua:150, fa:150, ua2:-150, fa2:-150, fo:0, fo2:0 },
    { ul:3, ll:3, ul2:-3, ll2:-3, ua:10, fa:10, ua2:-10, fa2:-10, fo:0, fo2:0 }] },
  przysiad:{ T:3, k:[
    { ua:0, fa:12 }, { t:40, ul:78, ll:-32, ua:90, fa:90, h:-20 }, { ua:0, fa:12 }] },
  przysiadpauza:{ T:5, k:[
    { ua:0, fa:12 }, { t:40, ul:78, ll:-32, ua:90, fa:90, h:-20 }, { t:40, ul:78, ll:-32, ua:90, fa:90, h:-20 }, { t:40, ul:78, ll:-32, ua:90, fa:90, h:-20 }, { ua:0, fa:12 }] },
  sumo:{ front:true, T:3, k:[
    { ul:14, ll:14, ul2:-14, ll2:-14, ua:12, fa:-5, ua2:-12, fa2:5, fo:0, fo2:0 },
    { ul:66, ll:-2, ul2:-66, ll2:2, ua:20, fa:-25, ua2:-20, fa2:25, fo:0, fo2:0 },
    { ul:14, ll:14, ul2:-14, ll2:-14, ua:12, fa:-5, ua2:-12, fa2:5, fo:0, fo2:0 }] },
  wykrokstat:{ T:3, k:[{ ua:0, fa:12 }, ST(LUNGE), { ua:0, fa:12 }] },
  wykroktyl:{ T:3, k:[{ ua:0, fa:12, ul:80, ll:-5, ul2:-10, ll2:-100, fo2:70 }, { ua:0, fa:12 }, { ua:0, fa:12, ul:80, ll:-5, ul2:-10, ll2:-100, fo2:70 }].map((p, i) => i === 1 ? p : p) },
  wykrokchodz:{ T:4, k:[ST(LUNGE), { ul:12, ll:5, ul2:-12, ll2:-5 }, { t:0, ul2:80, ll2:-5, ul:-10, ll:-100, fo:70, ua:0, fa:10 }, { ul:12, ll:5, ul2:-12, ll2:-5 }, ST(LUNGE)] },
  bulgar:{ T:3.4, props:[...CHAIR(40).map(q => q), ], k:[
    { X:120, H:85, t:0, ul:0, ll:0, ul2:-15, ll2:-94, fo2:60, ua:0, fa:12 },
    { X:120, H:54.5, t:12, ul:65, ll:-20, ul2:-35, ll2:-124, fo2:60, ua:20, fa:50 },
    { X:120, H:85, t:0, ul:0, ll:0, ul2:-15, ll2:-94, fo2:60, ua:0, fa:12 }] },
  pompkiściana:{ T:3, props:WALL(185), k:[
    { X:112, H:80, t:12, ul:-12, ll:-12, ua:90, fa:90, fo:80 },
    { X:127, H:74, t:30, ul:-30, ll:-30, ua:35, fa:100, fo:80 },
    { X:112, H:80, t:12, ul:-12, ll:-12, ua:90, fa:90, fo:80 }] },
  pompkikolana:{ T:3, k:[
    { X:115.3, H:26.9, t:52, hd:[150, 0], ft:[50, 18], fo:70, eb:-1, kb:1 },
    { X:112, H:12, t:82, hd:[150, 0], ft:[40, 20], fo:70, eb:-1, kb:1 },
    { X:115.3, H:26.9, t:52, hd:[150, 0], ft:[50, 18], fo:70, eb:-1, kb:1 }] },
  pompkistol:{ T:3, props:SOFA(138, 215, 40), k:[
    { X:98, H:70, t:49, hd:[160, 40], ft:[30, 12], fo:80, eb:-1, kb:1 },
    { X:92, H:44, t:68, hd:[160, 40], ft:[30, 12], fo:80, eb:-1, kb:1 },
    { X:98, H:70, t:49, hd:[160, 40], ft:[30, 12], fo:80, eb:-1, kb:1 }] },
  pompki:{ T:3, k:[ST(PUSH_UP), ST(PUSH_DN), ST(PUSH_UP)] },
  dipsy:{ T:3, props:CHAIR(35), k:[
    { X:97, H:53.6, t:0, hd:[80, 46], ft:[146, 5], fo:25, eb:-1, kb:1, h:-10 },
    { X:97, H:28, t:0, hd:[80, 46], ft:[146, 5], fo:25, eb:-1, kb:1, h:-10 },
    { X:97, H:53.6, t:0, hd:[80, 46], ft:[146, 5], fo:25, eb:-1, kb:1, h:-10 }] },
  mostek:{ T:3, k:[
    { X:105, H:11, t:-90, ft:[150, 5], fo:25, ua:90, fa:90, h:0 },
    { X:102, H:30, t:-118, h:28, ft:[150, 5], fo:25, ua:90, fa:90, h:0 },
    { X:105, H:11, t:-90, ft:[150, 5], fo:25, ua:90, fa:90, h:0 }] },
  mostekpauza:{ T:5, k:[
    { X:105, H:11, t:-90, ft:[150, 5], fo:25, ua:90, fa:90 },
    { X:102, H:31, t:-118, h:28, ft:[150, 5], fo:25, ua:90, fa:90 },
    { X:102, H:31, t:-118, h:28, ft:[150, 5], fo:25, ua:90, fa:90 },
    { X:102, H:31, t:-118, h:28, ft:[150, 5], fo:25, ua:90, fa:90 },
    { X:105, H:11, t:-90, ft:[150, 5], fo:25, ua:90, fa:90 }] },
  mostek1:{ T:4, k:[
    { X:102, H:31, t:-118, h:28, ft:[150, 5], ft2:[150, 5], fo:25, ua:90, fa:90 },
    { X:102, H:31, t:-118, h:28, ft:[176, 52], ft2:[150, 5], fo:25, ua:90, fa:90 },
    { X:102, H:31, t:-118, h:28, ft:[150, 5], ft2:[150, 5], fo:25, ua:90, fa:90 }] },
  wspiecia:{ T:2.4, k:[{ ua:0, fa:12, fo:25 }, { ua:0, fa:12, fo:90 }, { ua:0, fa:12, fo:25 }] },
  deadbug:{ T:3.2, k:[
    { X:104, H:11, t:-90, ua:180, fa:180, ua2:180, fa2:180, ul:180, ll:90, ul2:180, ll2:90, fo:0, fo2:0 },
    { X:104, H:11, t:-90, ua:270, fa:270, ua2:180, fa2:180, ul:180, ll:90, ul2:92, ll2:90, fo:0, fo2:0 },
    { X:104, H:11, t:-90, ua:180, fa:180, ua2:180, fa2:180, ul:180, ll:90, ul2:180, ll2:90, fo:0, fo2:0 }] },
  birddog:{ T:4, k:[
    { X:96, H:42, t:75, ua:0, fa:0, hd2:[138.5, 0], ft:[56, 6], ft2:[56, 6], fo:80, fo2:80, hd:[138.5, 0], h:-20 },
    { X:96, H:42, t:75, ua:0, fa:0, hd2:[138.5, 0], ft:[56, 6], ft2:[18, 40], fo:80, fo2:0, hd:[200, 56], h:-30 },
    { X:96, H:42, t:75, ua:0, fa:0, hd2:[138.5, 0], ft:[56, 6], ft2:[56, 6], fo:80, fo2:80, hd:[138.5, 0], h:-20 }] },
  deskakol:{ T:3, k:[
    { X:108.7, H:15.8, t:69.7, ua:0, fa:90, ua2:0, fa2:90, ft:[35, 12], fo:80 },
    { X:108.7, H:17.5, t:69.7, ua:0, fa:90, ua2:0, fa2:90, ft:[35, 12], fo:80 },
    { X:108.7, H:15.8, t:69.7, ua:0, fa:90, ua2:0, fa2:90, ft:[35, 12], fo:80 }] },
  deska:{ T:3, k:[
    { X:108, H:22, t:77, ua:0, fa:90, ft:[30, 12], fo:75 },
    { X:108, H:24, t:77, ua:0, fa:90, ft:[30, 12], fo:75 },
    { X:108, H:22, t:77, ua:0, fa:90, ft:[30, 12], fo:75 }] },
  deskabok:{ T:3.4, k:[
    { X:98, H:13, t:69, hd:[150, 0], eb:-1, ua2:170, fa2:170, hd2:null, ul:-75, ll:-120, fo:70, h:-5 },
    { X:98, H:26, t:84, hd:[150, 0], eb:-1, ua2:170, fa2:170, hd2:null, ul:-57, ll:-120, fo:70, h:-5 },
    { X:98, H:13, t:69, hd:[150, 0], eb:-1, ua2:170, fa2:170, hd2:null, ul:-75, ll:-120, fo:70, h:-5 }] },
  mountain:{ T:1.4, k:[
    Object.assign({}, PUSH_UP, { ft2:[128, 20], fo2:60 }),
    Object.assign({}, PUSH_UP, { ft:[128, 20], fo:60, ft2:[33.3, 12], fo2:80 }),
    Object.assign({}, PUSH_UP, { ft2:[128, 20], fo2:60 })] },
  superman:{ T:3.4, k:[
    { X:75, H:9, t:90, ua:90, fa:90, ul:-90, ll:-90, fo:60, h:-5 },
    { X:75, H:12, t:78, ua:108, fa:108, ul:-110, ll:-112, fo:60, h:-15 },
    { X:75, H:9, t:90, ua:90, fa:90, ul:-90, ll:-90, fo:60, h:-5 }] },
  burpeeleki:{ T:5, k:[
    { X:120, H:85, t:0, hd:[122, 40], ft:[120, 5], fo:25, h:0 },
    { X:100, H:32, t:55, hd:[146, 4], ft:[112, 5], fo:25, h:-15 },
    ST(PUSH_UP),
    { X:100, H:32, t:55, hd:[146, 4], ft:[112, 5], fo:25, h:-15 },
    { X:120, H:85, t:0, hd:[122, 40], ft:[120, 5], fo:25, h:0 }] },
  rotacje:{ front:true, T:2.4, k:[
    { ua:40, fa:-40, ua2:20, fa2:-60, fo:0, fo2:0, ul:6, ll:6, ul2:-6, ll2:-6 },
    { ua:-20, fa:60, ua2:-40, fa2:40, fo:0, fo2:0, ul:6, ll:6, ul2:-6, ll2:-6 },
    { ua:40, fa:-40, ua2:20, fa2:-60, fo:0, fo2:0, ul:6, ll:6, ul2:-6, ll2:-6 }] },
  roz_lydki:{ T:4, props:WALL(172), k:[
    { X:100, H:70, t:22, hd:[168, 108], ft:[128, 5], ft2:[55, 5], fo:25, fo2:25, eb:-1, kb:1, kb2:1, h:-10 },
    { X:106, H:66, t:30, hd:[168, 108], ft:[130, 5], ft2:[48, 5], fo:25, fo2:25, eb:-1, kb:1, kb2:1, h:-10 },
    { X:100, H:70, t:22, hd:[168, 108], ft:[128, 5], ft2:[55, 5], fo:25, fo2:25, eb:-1, kb:1, kb2:1, h:-10 }] },
  roz_uda:{ T:4, k:[
    { X:120, H:85, t:0, hd:[104, 80], ft:[104, 80], ft2:[120, 5], fo:90, fo2:25, eb:-1, kb:1, hd2:[122, 40], eb2:-1 },
    { X:120, H:85, t:6, hd:[100, 76], ft:[100, 76], ft2:[120, 5], fo:90, fo2:25, eb:-1, kb:1, hd2:[122, 40], eb2:-1 },
    { X:120, H:85, t:0, hd:[104, 80], ft:[104, 80], ft2:[120, 5], fo:90, fo2:25, eb:-1, kb:1, hd2:[122, 40], eb2:-1 }] },
  roz_posladki:{ T:4, k:[
    { X:104, H:11, t:-90, ft2:[132, 5], ft:[128, 48], hd:[108, 38], hd2:[108, 38], fo:0, fo2:25, kb:1, kb2:1, eb:-1 },
    { X:104, H:11, t:-90, ft2:[124, 22], ft:[122, 56], hd:[102, 46], hd2:[102, 46], fo:0, fo2:25, kb:1, kb2:1, eb:-1 },
    { X:104, H:11, t:-90, ft2:[132, 5], ft:[128, 48], hd:[108, 38], hd2:[108, 38], fo:0, fo2:25, kb:1, kb2:1, eb:-1 }] },
  roz_klatka:{ T:4, props:[{ r:[152, 0, 160, 160], c:"#d3cdc4" }], k:[
    { X:112, t:0, ua:90, fa:180, ul:-4, ll:-4, ul2:6, ll2:6, ua2:0, fa2:10 },
    { X:121, t:6, ua:90, fa:180, ul:-4, ll:-4, ul2:14, ll2:12, ua2:0, fa2:10 },
    { X:112, t:0, ua:90, fa:180, ul:-4, ll:-4, ul2:6, ll2:6, ua2:0, fa2:10 }] },
  kotkrowa:{ T:4, k:[
    { X:96, H:48, t:88, ua:0, fa:0, hd:[138, 0], hd2:[138, 0], ft:[56, 6], ft2:[56, 6], fo:80, fo2:80, cv:-12, h:55 },
    { X:96, H:38, t:62, ua:0, fa:0, hd:[138, 0], hd2:[138, 0], ft:[56, 6], ft2:[56, 6], fo:80, fo2:80, cv:12, h:-35 },
    { X:96, H:48, t:88, ua:0, fa:0, hd:[138, 0], hd2:[138, 0], ft:[56, 6], ft2:[56, 6], fo:80, fo2:80, cv:-12, h:55 }] }
};

/* ===== odtwarzanie ===== */
const ANIMS = new Set();
function figGender(){ return (S.settings && S.settings.fig) || (S.profile && S.profile.sex === "f" ? "f" : "m"); }
function animSVG(def, u, g){
  const J = solve(poseAt(def, u), !!def.front);
  return `<rect x="0" y="${FLOOR}" width="240" height="20" fill="#e9eee9"/><line x1="0" y1="${FLOOR}" x2="240" y2="${FLOOR}" stroke="#cdd6cf" stroke-width="2"/>` + propsSVG(def.props) + figureSVG(J, g);
}
function mountAnim(el, id){
  const def = ANIM[id]; if (!def) { el.innerHTML = ""; return; }
  el.innerHTML = `<svg viewBox="0 -26 240 196" width="100%" style="background:#f6f9f6;border-radius:12px;display:block"><g></g></svg>`;
  const g = el.querySelector("g"), t0 = performance.now(), rec = { el, stop:false };
  ANIMS.add(rec);
  const frame = now => {
    if (rec.stop || !el.isConnected) { ANIMS.delete(rec); return; }
    g.innerHTML = animSVG(def, ((now - t0) / 1000 / def.T) % 1, rec.g || figGender());
    requestAnimationFrame(frame);
  };
  rec.g = null; rec.redraw = () => {}; requestAnimationFrame(frame);
}
function mountAnims(root){ (root || document).querySelectorAll("[data-anim]").forEach(el => mountAnim(el, el.dataset.anim)); }
