"use strict";
/* Kalorie i Forma – rdzeń: dane, obliczenia, widok „Dziś”, dodawanie jedzenia, zdjęcie talerza, skan kodów. */
const KEY = "kf1";
const MEALS = [["sniadanie","Śniadanie","🥣"],["obiad","Obiad","🍲"],["kolacja","Kolacja","🥪"],["przekaska","Przekąski","🍎"]];
const DEFAULT_MODEL = "gemini-3.8-flash";
const FALLBACK_MODELS = ["gemini-3.6-flash", "gemini-3.5-flash-lite", "gemini-2.5-flash"];

/* ---------- dane ---------- */
const defaults = () => ({ v:1, profile:null, log:{}, water:{}, coffee:{}, weights:[], waist:[], pantry:[], custom:[], recent:[],
  plan:{ start:null }, done:[], settings:{ key:"", model:DEFAULT_MODEL }, ui:{ tab:"dzis", date:null } });
let S = load();
function load(){
  let j = null;
  try { j = JSON.parse(localStorage.getItem(KEY)); } catch(e) {}
  const d = defaults();
  const s = Object.assign(d, j || {});
  s.settings = Object.assign(d.settings, (j && j.settings) || {});
  s.plan = Object.assign({ start:null }, s.plan || {});
  return s;
}
function save(){ try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e) { toast("Nie mogę zapisać danych (brak miejsca w telefonie)"); } }

/* ---------- narzędzia ---------- */
const $ = (s, e = document) => e.querySelector(s);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
const z2 = n => String(n).padStart(2, "0");
const fmtD = d => d.getFullYear() + "-" + z2(d.getMonth() + 1) + "-" + z2(d.getDate());
const today = () => fmtD(new Date());
const parseD = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return fmtD(d); };
const diffDays = (a, b) => Math.round((parseD(a) - parseD(b)) / 86400000);
const r0 = n => Math.round(n), r1 = n => Math.round(n * 10) / 10;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const norm = s => String(s).toLowerCase().replace(/ł/g, "l").normalize("NFD").replace(/[̀-ͯ]/g, "");
const num = v => { const n = parseFloat(String(v).replace(",", ".")); return isFinite(n) ? n : 0; };
const MONTHS = ["sty","lut","mar","kwi","maj","cze","lip","sie","wrz","paź","lis","gru"];
const DAYS = ["niedziela","poniedziałek","wtorek","środa","czwartek","piątek","sobota"];
const prettyD = s => { const d = parseD(s); return DAYS[d.getDay()] + ", " + d.getDate() + " " + MONTHS[d.getMonth()]; };
function toast(t){ let e = $("#toast"); if (!e) { e = document.createElement("div"); e.id = "toast";
  e.style.cssText = "position:fixed;left:50%;bottom:92px;transform:translateX(-50%);background:#1b2a22;color:#fff;padding:10px 16px;border-radius:12px;z-index:50;font-size:14px;max-width:90%;text-align:center";
  document.body.appendChild(e); }
  e.textContent = t; e.style.display = "block"; clearTimeout(toast.t); toast.t = setTimeout(() => e.style.display = "none", 2600); }

/* ---------- obliczenia: kalorie, makro, woda ---------- */
function targets(p = S.profile){
  if (!p) return null;
  const bmr = 10 * p.weight + 6.25 * p.height - 5 * p.age + (p.sex === "m" ? 5 : -161); // Mifflin–St Jeor
  const tdee = bmr * p.act;
  const wantDef = p.pace * 1100;                  // 1 kg tłuszczu ≈ 7700 kcal
  const floor = p.sex === "m" ? 1500 : 1200;
  let kcal = Math.max(tdee - wantDef, tdee * 0.75, floor), note = "";
  if (kcal > tdee - wantDef + 1) note = "Wybrane tempo było zbyt agresywne – podniosłem limit do bezpiecznego (max 25% deficytu i nie mniej niż " + floor + " kcal).";
  kcal = Math.round(kcal / 10) * 10;
  if (p.kcalOverride > 0) kcal = Math.round(p.kcalOverride);
  const ref = p.goal > 0 ? Math.min(p.goal, p.weight) : p.weight;
  const protein = Math.round(1.8 * ref);
  const fat = Math.round(kcal * 0.27 / 9);
  const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
  const water = Math.min(3500, Math.round(p.weight * 35 / 50) * 50);
  const realPace = Math.max(0, (tdee - kcal) * 7 / 7700);
  return { bmr:Math.round(bmr), tdee:Math.round(tdee), kcal, protein, fat, carbs, water, note, deficit:Math.round(tdee - kcal), realPace:Math.round(realPace * 100) / 100 };
}
const dayLog = d => S.log[d] || [];
function totals(d){ return dayLog(d).reduce((a, e) => ({ kcal:a.kcal + e.kcal, p:a.p + e.p, f:a.f + e.f, c:a.c + e.c }), { kcal:0, p:0, f:0, c:0 }); }
const waterOf = d => (S.water[d] || []).reduce((a, b) => a + b, 0);
const coffeeOf = d => (S.coffee && S.coffee[d]) || [];
const fluidOf = d => waterOf(d) + coffeeOf(d).reduce((x, c) => x + c.ml, 0);
const burnedOf = d => S.done.filter(x => x.d === d).reduce((a, x) => a + (x.kcal || 0), 0);
const scale = (f, g) => ({ kcal:Math.round(f.kcal * g / 100), p:r1(f.p * g / 100), f:r1(f.f * g / 100), c:r1(f.c * g / 100) });
function addEntry(d, meal, e){ (S.log[d] = S.log[d] || []).push(Object.assign({ id:uid(), meal, t:Date.now() }, e)); save(); }
const allFoods = () => FOODS.concat(S.custom);
function searchFoods(q){
  const toks = norm(q).split(/\s+/).filter(Boolean);
  if (!toks.length) return [];
  const out = allFoods().filter(f => { const n = norm(f.name); return toks.every(t => n.includes(t)); });
  const first = norm(q);
  out.sort((a, b) => (norm(a.name).startsWith(first) ? 0 : 1) - (norm(b.name).startsWith(first) ? 0 : 1) || a.name.length - b.name.length);
  return out.slice(0, 40);
}
function matchFood(name){ // dopasowanie nazwy z AI do bazy: zwraca produkt lub null
  const n = norm(name); let best = null, bs = 0;
  const toks = n.split(/[\s,\/()-]+/).filter(t => t.length > 2);
  for (const f of FOODS) {
    const fn = norm(foodKey(f.name)); let s = 0;
    if (fn === n) s = 100; else if (n.includes(fn) || fn.includes(n)) s = 60;
    else toks.forEach(t => { if (fn.includes(t.slice(0, Math.max(4, t.length - 2)))) s += 40; });
    if (s > bs) { bs = s; best = f; }
  }
  return bs >= 40 ? best : null;
}

/* ---------- modal ---------- */
function openModal(h){ $("#sheet").innerHTML = h; $("#modal").classList.add("on"); $("#sheet").scrollTop = 0; }
function closeModal(){ $("#modal").classList.remove("on"); $("#sheet").innerHTML = ""; stopScan(); if (window.stopPlayer) window.stopPlayer(true); }
function askConfirm(text, yes, label){ M.confirmYes = yes;
  openModal(`<h2>Na pewno?</h2><p>${esc(text)}</p><div class="row"><button class="btn rd grow" data-act="confirmyes">${esc(label || "Tak")}</button><button class="btn gr grow" data-act="closemodal">Anuluj</button></div>`); }
const M = {};

/* ---------- zdarzenia ---------- */
const ACT = {}, IN = {};
document.addEventListener("click", e => {
  if (e.target.id === "modal") { if (!window.modalLocked) closeModal(); return; }
  const a = e.target.closest("[data-act]");
  if (a && ACT[a.dataset.act]) { e.preventDefault(); ACT[a.dataset.act](a); }
});
document.addEventListener("input", e => { const t = e.target; if (t.dataset && t.dataset.in && IN[t.dataset.in]) IN[t.dataset.in](t); });
ACT.closemodal = () => closeModal();
ACT.confirmyes = () => { const f = M.confirmYes; closeModal(); if (f) f(); };

/* ---------- nawigacja ---------- */
const TABS = [["dzis","Dziś","📅"],["lodowka","Lodówka","🥕"],["woda","Woda","💧"],["cwicz","Ćwiczenia","💪"],["postepy","Postępy","📈"],["ust","Ustawienia","⚙️"]];
const TITLES = { dzis:"Dziennik", lodowka:"Co mam do jedzenia", woda:"Woda i płyny", cwicz:"Ćwiczenia w domu", postepy:"Postępy", ust:"Ustawienia" };
function render(){
  if (!S.ui.date) S.ui.date = today();
  if (!S.profile) { $("#nav").innerHTML = ""; $("#ttl").textContent = "Kalorie i Forma"; $("#sub").textContent = "Zacznijmy od kilku danych"; $("#view").innerHTML = VIEWS.start(); return; }
  $("#nav").innerHTML = TABS.map(t => `<button class="${S.ui.tab === t[0] ? "on" : ""}" data-act="tab" data-t="${t[0]}"><span>${t[2]}</span>${t[1]}</button>`).join("");
  $("#ttl").textContent = TITLES[S.ui.tab];
  const T = targets();
  $("#sub").textContent = "Cel dzienny: " + T.kcal + " kcal · woda " + (T.water / 1000).toFixed(1).replace(".", ",") + " l";
  $("#view").innerHTML = VIEWS[S.ui.tab]();
  if (VIEWS["after_" + S.ui.tab]) VIEWS["after_" + S.ui.tab]();
}
ACT.tab = a => { S.ui.tab = a.dataset.t; save(); render(); window.scrollTo(0, 0); };

/* ---------- start: pierwsze uruchomienie ---------- */
const ACTIVITY = [[1.2,"Siedząca praca, mało ruchu"],[1.375,"Trochę ruchu / praca stojąca"],[1.55,"Praca fizyczna lub ruch codziennie"],[1.725,"Bardzo aktywny tryb życia"]];
const PACES = [[0.25,"Spokojnie – 0,25 kg tygodniowo"],[0.5,"Zalecane – 0,5 kg tygodniowo"],[0.75,"Szybciej – 0,75 kg tygodniowo"],[1,"Agresywnie – 1 kg tygodniowo (nie polecam)"]];
function profileForm(p){
  p = p || { sex:"m", age:"", height:"", weight:"", goal:"", act:1.375, pace:0.5 };
  return `<label>Płeć (do wzoru na spalanie)</label>
  <select id="p_sex"><option value="m" ${p.sex === "m" ? "selected" : ""}>Mężczyzna</option><option value="f" ${p.sex === "f" ? "selected" : ""}>Kobieta</option></select>
  <div class="row"><div class="grow"><label>Wiek (lata)</label><input id="p_age" inputmode="numeric" value="${esc(p.age)}"></div>
  <div class="grow"><label>Wzrost (cm)</label><input id="p_height" inputmode="numeric" value="${esc(p.height)}"></div></div>
  <div class="row"><div class="grow"><label>Waga teraz (kg)</label><input id="p_weight" inputmode="decimal" value="${esc(p.weight)}"></div>
  <div class="grow"><label>Waga docelowa (kg)</label><input id="p_goal" inputmode="decimal" value="${esc(p.goal)}"></div></div>
  <label>Jak ruchliwy jesteś na co dzień (bez ćwiczeń)?</label>
  <select id="p_act">${ACTIVITY.map(a => `<option value="${a[0]}" ${+p.act === a[0] ? "selected" : ""}>${a[1]}</option>`).join("")}</select>
  <label>Tempo chudnięcia</label>
  <select id="p_pace">${PACES.map(a => `<option value="${a[0]}" ${+p.pace === a[0] ? "selected" : ""}>${a[1]}</option>`).join("")}</select>`;
}
function readProfile(){
  const p = { sex:$("#p_sex").value, age:num($("#p_age").value), height:num($("#p_height").value), weight:num($("#p_weight").value),
    goal:num($("#p_goal").value), act:+$("#p_act").value, pace:+$("#p_pace").value };
  if (p.age < 14 || p.age > 100) return "Podaj wiek 14–100 lat.";
  if (p.height < 120 || p.height > 230) return "Podaj wzrost w cm (120–230).";
  if (p.weight < 35 || p.weight > 300) return "Podaj wagę w kg (35–300).";
  if (p.goal && (p.goal < 35 || p.goal >= p.weight)) return "Waga docelowa musi być mniejsza niż obecna (i co najmniej 35 kg).";
  return p;
}
const VIEWS = {};
VIEWS.start = () => `<div class="card"><h2>Cześć! 👋</h2>
  <p class="sm-t">Podaj kilka danych. Na ich podstawie policzę Twój dzienny limit kalorii, białka i wody. Dane zostają <b>tylko w tym telefonie</b>.</p>
  ${profileForm()}<div id="p_err" class="err" style="display:none;margin-top:10px"></div>
  <button class="btn full" style="margin-top:14px" data-act="saveprofile">Policz mój plan</button></div>
  <p class="xs mu">To aplikacja pomocnicza, nie porada lekarska. Przy chorobach (cukrzyca, nadciśnienie, choroby serca, nerek) lub dużej nadwadze skonsultuj plan z lekarzem lub dietetykiem.</p>`;
ACT.saveprofile = () => {
  const r = readProfile();
  if (typeof r === "string") { const e = $("#p_err"); e.textContent = r; e.style.display = "block"; return; }
  const first = !S.profile;
  if ($("#p_ko")) r.kcalOverride = num($("#p_ko").value) || 0;
  S.profile = Object.assign(S.profile || {}, r);
  if (first) S.seenVer = APP_VERSION;
  if (first || !S.weights.length) { S.weights = S.weights.filter(w => w.d !== today()); S.weights.push({ d:today(), kg:r.weight }); }
  save(); render(); toast(first ? "Gotowe! Twój plan jest policzony." : "Zapisano dane");
};

/* ---------- widok: DZIŚ ---------- */
VIEWS.dzis = () => {
  const d = S.ui.date, T = targets(), tot = totals(d), left = T.kcal - tot.kcal;
  const pct = Math.min(1, tot.kcal / T.kcal), C = 2 * Math.PI * 64;
  const over = left < 0;
  const mac = (n, v, goal, col) => `<div><div class="xs mu">${n}</div><b>${r0(v)}</b><span class="xs mu"> / ${goal} g</span><div class="bar"><i style="width:${Math.min(100, v / goal * 100)}%;background:${col}"></i></div></div>`;
  const w = fluidOf(d), burn = burnedOf(d);
  let h = `<div class="row sp" style="margin-bottom:10px"><button class="btn sec sm" data-act="dprev">◀</button>
    <b>${d === today() ? "Dziś" : d === addDays(today(), -1) ? "Wczoraj" : prettyD(d)}</b>
    <button class="btn sec sm" data-act="dnext" ${d >= today() ? "disabled" : ""}>▶</button></div>
  <div class="card"><div class="ring"><svg width="150" height="150"><circle cx="75" cy="75" r="64" fill="none" stroke="#e7ece9" stroke-width="13"/>
    <circle cx="75" cy="75" r="64" fill="none" stroke="${over ? "#d64545" : "#1f7a4d"}" stroke-width="13" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct)}"/></svg>
    <div class="c"><div class="big" style="color:${over ? "var(--rd)" : "var(--tx)"}">${Math.abs(r0(left))}</div><div class="xs mu">${over ? "kcal ponad limit" : "kcal zostało"}</div></div></div>
    <div class="row sp sm-t" style="margin:10px 0"><span>Zjedzone <b>${r0(tot.kcal)}</b></span><span>Limit <b>${T.kcal}</b></span></div>
    <div class="mac">${mac("Białko", tot.p, T.protein, "#3b82c4")}${mac("Tłuszcz", tot.f, T.fat, "#e8833a")}${mac("Węglowodany", tot.c, T.carbs, "#f2b94b")}</div>
    ${burn ? `<p class="xs mu" style="margin:10px 0 0">Ćwiczenia dziś: ok. ${burn} kcal spalone. Nie doliczam ich do limitu – to Twój zapas na redukcję.</p>` : ""}
  </div>
  <div class="card row sp"><div class="grow"><b>💧 Płyny</b> <span class="sm-t mu">${w} / ${T.water} ml</span><div class="bar" style="margin-top:6px"><i style="width:${Math.min(100, w / T.water * 100)}%;background:var(--bl)"></i></div></div>
    <button class="btn sec sm" data-act="wadd" data-ml="250">+250</button></div>
  <button class="btn full" style="margin-bottom:12px" data-act="photo">📷 Zdjęcie talerza – policz kalorie</button>`;
  MEALS.forEach(m => {
    const items = dayLog(d).filter(e => e.meal === m[0]);
    const k = items.reduce((a, e) => a + e.kcal, 0);
    h += `<div class="card"><div class="row sp"><h2 style="margin:0">${m[2]} ${m[1]} <span class="mu sm-t">${k ? r0(k) + " kcal" : ""}</span></h2>
      <button class="btn sm" data-act="addfood" data-meal="${m[0]}">+ Dodaj</button></div>
      ${items.map(e => `<div class="item"><div class="nm"><b>${esc(e.name)}</b><span class="xs mu">${e.g ? r0(e.g) + " g · " : ""}B ${r0(e.p)} · T ${r0(e.f)} · W ${r0(e.c)}</span></div>
        <b>${r0(e.kcal)}</b><span class="xs mu">kcal</span><button class="x" data-act="delentry" data-id="${e.id}" aria-label="Usuń">✕</button></div>`).join("")}</div>`;
  });
  if (left > 0 && d === today()) h += `<button class="btn sec full" data-act="tab" data-t="lodowka">🥕 Co zjeść w ramach ${r0(left)} kcal?</button>`;
  return h;
};
ACT.dprev = () => { S.ui.date = addDays(S.ui.date, -1); render(); };
ACT.dnext = () => { if (S.ui.date < today()) { S.ui.date = addDays(S.ui.date, 1); render(); } };
ACT.delentry = a => { const d = S.ui.date; S.log[d] = dayLog(d).filter(e => e.id !== a.dataset.id); save(); render(); };
ACT.wadd = a => { const d = today(); (S.water[d] = S.water[d] || []).push(+a.dataset.ml); save(); render(); toast("+" + a.dataset.ml + " ml"); };

/* ---------- dodawanie jedzenia ---------- */
const mealName = id => (MEALS.find(m => m[0] === id) || MEALS[0])[1];
ACT.addfood = a => { M.meal = a.dataset.meal; M.date = S.ui.date; M.q = ""; showSearch(); };
function recentFoods(){ return S.recent.map(n => allFoods().find(f => f.name === n)).filter(Boolean).slice(0, 8); }
function showSearch(){
  openModal(`<h2>Dodaj: ${mealName(M.meal)}</h2>
  <input id="q" placeholder="Szukaj produktu (np. kurczak, jabłko, chleb)" value="${esc(M.q)}" data-in="q" autocomplete="off">
  <div class="row wrap" style="margin:10px 0"><button class="btn sec sm" data-act="photo">📷 Zdjęcie</button><button class="btn sec sm" data-act="scan">▮▯ Kod kreskowy</button>
  <button class="btn sec sm" data-act="manual">✏️ Wpisz kcal</button><button class="btn sec sm" data-act="newfood">➕ Własny produkt</button></div>
  <div id="res"></div>`);
  fillResults(); const q = $("#q"); if (q) q.focus();
}
function foodRow(f, i){
  const g = f.pg || 100, pr = scale(f, g);
  return `<div class="item" data-act="pick" data-i="${i}" style="cursor:pointer"><div class="nm"><b>${esc(f.name)}</b>
    <span class="xs" style="color:var(--g3)">${esc(f.portion || "porcja")} (${g} g): <b>${pr.kcal} kcal</b> · B ${pr.p} · T ${pr.f} · W ${pr.c}</span>
    <span class="xs mu">na 100 g: ${f.kcal} kcal · B ${f.p} · T ${f.f} · W ${f.c}</span></div></div>`;
}
function fillResults(){
  const q = M.q.trim(); let list = q ? searchFoods(q) : recentFoods(); M.list = list;
  let h = !q ? (list.length ? `<div class="xs mu">Ostatnio używane</div>` : `<p class="mu sm-t">Wpisz nazwę produktu. Mam ok. ${FOODS.length} popularnych produktów, a resztę znajdziesz online lub dodasz sam.</p>`) : "";
  h += list.map((f, i) => foodRow(f, i)).join("");
  if (q && !list.length) h += `<p class="mu sm-t">Nie ma takiego produktu w bazie.</p>`;
  if (q) h += `<button class="btn gr full" style="margin-top:10px" data-act="online">🌐 Szukaj „${esc(q)}” w Open Food Facts</button>`;
  $("#res").innerHTML = h;
}
IN.q = t => { M.q = t.value; fillResults(); };
ACT.pick = a => showAmount(M.list[+a.dataset.i]);
function showAmount(f, g){
  M.food = f; g = g || f.pg || 100;
  const portions = [[f.portion || "porcja", f.pg || 100], ["½ porcji", Math.round((f.pg || 100) / 2)], ["2 porcje", (f.pg || 100) * 2], ["100 g", 100]];
  openModal(`<h2>${esc(f.name)}</h2><p class="xs mu">Na 100 g: ${f.kcal} kcal · B ${f.p} · T ${f.f} · W ${f.c}</p>
  <label>Ile gramów (lub ml)?</label><input id="g" inputmode="decimal" value="${g}" data-in="g">
  <div style="margin-top:8px">${portions.map(p => `<span class="chip" data-act="setg" data-g="${p[1]}">${esc(p[0])} · ${p[1]} g</span>`).join("")}</div>
  <div class="ok" id="gp" style="margin:8px 0"></div>
  <div class="row"><button class="btn grow" data-act="doadd">Dodaj do: ${mealName(M.meal)}</button><button class="btn gr" data-act="backsearch">Wróć</button></div>`);
  IN.g($("#g"));
}
IN.g = t => { const g = num(t.value), s = scale(M.food, g); $("#gp").innerHTML = `<b>${s.kcal} kcal</b> · B ${s.p} · T ${s.f} · W ${s.c}`; };
ACT.setg = a => { $("#g").value = a.dataset.g; IN.g($("#g")); };
ACT.backsearch = () => showSearch();
ACT.doadd = () => {
  const g = num($("#g").value); if (g <= 0) { toast("Podaj ilość"); return; }
  const f = M.food; addEntry(M.date, M.meal, Object.assign({ name:f.name, g }, scale(f, g)));
  S.recent = [f.name].concat(S.recent.filter(n => n !== f.name)).slice(0, 20);
  if (f.fromWeb && !S.custom.some(c => c.name === f.name)) {} // produkty z sieci nie trafiają do bazy bez pytania
  save(); closeModal(); render(); toast("Dodano: " + f.name);
};
ACT.manual = () => {
  openModal(`<h2>Wpisz kalorie ręcznie</h2><label>Nazwa</label><input id="m_n" placeholder="np. obiad u mamy">
  <label>Kalorie (kcal)</label><input id="m_k" inputmode="decimal">
  <div class="row"><div class="grow"><label>Białko g</label><input id="m_p" inputmode="decimal"></div><div class="grow"><label>Tłuszcz g</label><input id="m_f" inputmode="decimal"></div><div class="grow"><label>Węgl. g</label><input id="m_c" inputmode="decimal"></div></div>
  <p class="xs mu">Białko, tłuszcz i węglowodany są opcjonalne.</p>
  <div class="row"><button class="btn grow" data-act="domanual">Dodaj do: ${mealName(M.meal)}</button><button class="btn gr" data-act="backsearch">Wróć</button></div>`);
};
ACT.domanual = () => {
  const k = num($("#m_k").value); if (k <= 0) { toast("Podaj kalorie"); return; }
  addEntry(M.date, M.meal, { name:$("#m_n").value.trim() || "Wpis ręczny", g:0, kcal:r0(k), p:num($("#m_p").value), f:num($("#m_f").value), c:num($("#m_c").value) });
  closeModal(); render(); toast("Dodano");
};
ACT.newfood = () => {
  openModal(`<h2>Własny produkt</h2><p class="xs mu">Wartości z etykiety, na 100 g.</p><label>Nazwa</label><input id="n_n">
  <div class="row"><div class="grow"><label>kcal</label><input id="n_k" inputmode="decimal"></div><div class="grow"><label>Białko</label><input id="n_p" inputmode="decimal"></div></div>
  <div class="row"><div class="grow"><label>Tłuszcz</label><input id="n_f" inputmode="decimal"></div><div class="grow"><label>Węglowodany</label><input id="n_c" inputmode="decimal"></div></div>
  <label>Typowa porcja (g)</label><input id="n_g" inputmode="decimal" value="100">
  <div class="row" style="margin-top:12px"><button class="btn grow" data-act="donewfood">Zapisz i dodaj</button><button class="btn gr" data-act="backsearch">Wróć</button></div>`);
};
ACT.donewfood = () => {
  const n = $("#n_n").value.trim(), k = num($("#n_k").value); if (!n || k < 0) { toast("Podaj nazwę i kalorie"); return; }
  const f = { name:n, kcal:r0(k), p:num($("#n_p").value), f:num($("#n_f").value), c:num($("#n_c").value), portion:"porcja", pg:num($("#n_g").value) || 100, custom:true };
  S.custom = S.custom.filter(c => c.name !== n); S.custom.push(f); save(); showAmount(f);
};

/* ---------- Open Food Facts (kod kreskowy i szukanie online) ---------- */
function offProduct(p){
  const n = p.nutriments || {};
  let kcal = +n["energy-kcal_100g"]; if (!isFinite(kcal)) kcal = (+n["energy_100g"] || 0) / 4.184;
  return { name:(p.product_name || "Produkt") + (p.brands ? " (" + p.brands.split(",")[0].trim() + ")" : ""), kcal:r0(kcal || 0),
    p:r1(+n.proteins_100g || 0), f:r1(+n.fat_100g || 0), c:r1(+n.carbohydrates_100g || 0), portion:"porcja", pg:+p.serving_quantity || 100, fromWeb:true };
}
const OFF_FIELDS = "product_name,brands,nutriments,serving_quantity";
ACT.online = async () => {
  const q = M.q.trim(); if (!q) return;
  $("#res").innerHTML = `<p><span class="spin"></span> Szukam w Open Food Facts…</p>`;
  try {
    const r = await fetch("https://world.openfoodfacts.org/cgi/search.pl?search_terms=" + encodeURIComponent(q) + "&search_simple=1&action=process&json=1&page_size=15&lc=pl&fields=" + OFF_FIELDS);
    const j = await r.json();
    M.list = (j.products || []).filter(p => p.product_name && p.nutriments && (p.nutriments["energy-kcal_100g"] != null || p.nutriments.energy_100g != null)).map(offProduct);
    $("#res").innerHTML = (M.list.length ? M.list.map((f, i) => foodRow(f, i)).join("")
      : `<p class="mu sm-t">Nic nie znalazłem. Spróbuj innej nazwy lub dodaj własny produkt.</p>`) + `<p class="xs mu">Dane od społeczności Open Food Facts – sprawdź z etykietą.</p>`;
  } catch (e) { $("#res").innerHTML = `<div class="err">Brak połączenia z internetem albo serwis nie odpowiada.</div>`; }
};
let scanStream = null, scanTimer = null;
function stopScan(){ clearInterval(scanTimer); scanTimer = null; if (scanStream) { scanStream.getTracks().forEach(t => t.stop()); scanStream = null; } }
ACT.scan = async () => {
  openModal(`<h2>Skan kodu kreskowego</h2><div id="scanbox"><p class="mu sm-t">Uruchamiam aparat…</p></div>
  <label>Albo wpisz numer spod kodu</label><div class="row"><input id="ean" inputmode="numeric" placeholder="np. 5901234123457"><button class="btn" data-act="eanok">OK</button></div>
  <button class="btn gr full" style="margin-top:12px" data-act="backsearch">Wróć</button>`);
  if (!("BarcodeDetector" in window) || !navigator.mediaDevices) { $("#scanbox").innerHTML = `<div class="warn">Ta przeglądarka nie skanuje kodów. Wpisz numer ręcznie poniżej.</div>`; return; }
  try {
    scanStream = await navigator.mediaDevices.getUserMedia({ video:{ facingMode:"environment" } });
    $("#scanbox").innerHTML = `<video id="vid" playsinline muted></video><p class="xs mu">Skieruj aparat na kod kreskowy.</p>`;
    const v = $("#vid"); v.srcObject = scanStream; await v.play();
    const det = new BarcodeDetector({ formats:["ean_13","ean_8","upc_a","upc_e"] });
    scanTimer = setInterval(async () => { try { const r = await det.detect(v); if (r.length) { const c = r[0].rawValue; stopScan(); lookupEan(c); } } catch (e) {} }, 400);
  } catch (e) { $("#scanbox").innerHTML = `<div class="warn">Brak dostępu do aparatu. Wpisz numer ręcznie poniżej.</div>`; }
};
ACT.eanok = () => lookupEan($("#ean").value.replace(/\D/g, ""));
async function lookupEan(code){
  if (!code) return;
  $("#scanbox").innerHTML = `<p><span class="spin"></span> Szukam produktu ${esc(code)}…</p>`;
  try {
    const r = await fetch("https://world.openfoodfacts.org/api/v2/product/" + code + ".json?fields=" + OFF_FIELDS);
    const j = await r.json();
    if (j.status !== 1) { $("#scanbox").innerHTML = `<div class="warn">Nie ma tego produktu w bazie. Dodaj go jako „Własny produkt”.</div>`; return; }
    const f = offProduct(j.product); M.list = [f]; showAmount(f);
  } catch (e) { $("#scanbox").innerHTML = `<div class="err">Brak połączenia z internetem.</div>`; }
}

/* ---------- Gemini (zdjęcia, pomysły na posiłek) ---------- */
async function gemini(parts){
  const key = S.settings.key;
  if (!key) throw new Error("NO_KEY");
  const models = [S.settings.model || DEFAULT_MODEL].concat(FALLBACK_MODELS).filter((m, i, a) => a.indexOf(m) === i);
  let last = "";
  for (const m of models) {
    let r;
    try {
      r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + m + ":generateContent", { method:"POST",
        headers:{ "Content-Type":"application/json", "x-goog-api-key":key },
        body:JSON.stringify({ contents:[{ role:"user", parts }], generationConfig:{ responseMimeType:"application/json", temperature:0.2 } }) });
    } catch (e) { throw new Error("OFFLINE"); }
    if (r.status === 404 || r.status === 429 || r.status === 503) { last = String(r.status); continue; }
    if (r.status === 400 || r.status === 403 || r.status === 401) {
      let msg = ""; try { msg = (await r.json()).error.message; } catch (e) {}
      if (/API key|api_key|permission|PERMISSION/i.test(msg) || r.status === 403 || r.status === 401) throw new Error("BAD_KEY");
      throw new Error("API: " + msg);
    }
    if (!r.ok) { last = String(r.status); continue; }
    const j = await r.json();
    const txt = ((j.candidates || [])[0] && j.candidates[0].content && j.candidates[0].content.parts || []).map(p => p.text || "").join("");
    if (!txt) { last = "pusta"; continue; }
    try { return JSON.parse(txt.replace(/^```json\s*|```$/g, "").trim()); } catch (e) { last = "json"; continue; }
  }
  throw new Error(last === "429" ? "LIMIT" : "FAIL:" + last);
}
function aiError(e){
  const m = String(e.message || e);
  if (m === "NO_KEY") return `Nie ma jeszcze klucza Gemini. Wejdź w <b>Ustawienia → Rozpoznawanie zdjęć</b> i wklej klucz (instrukcja tam jest).`;
  if (m === "BAD_KEY") return `Klucz Gemini jest nieprawidłowy. Sprawdź go w Ustawieniach.`;
  if (m === "OFFLINE") return `Brak internetu. Zdjęcie wymaga połączenia.`;
  if (m === "LIMIT") return `Dzienny darmowy limit Gemini się wyczerpał. Spróbuj jutro albo dodaj posiłek ręcznie.`;
  return `Nie udało się rozpoznać (${esc(m)}). Spróbuj jeszcze raz lub dodaj ręcznie.`;
}
function imgToB64(file, max = 1024){
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement("canvas");
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); const d = c.toDataURL("image/jpeg", 0.82); res({ b64:d.split(",")[1], url:d }); };
    im.onerror = () => rej(new Error("Nie mogę otworzyć zdjęcia")); im.src = url;
  });
}

/* ---------- zdjęcie talerza ---------- */
ACT.photo = () => { M.meal = M.meal && $("#modal").classList.contains("on") ? M.meal : guessMeal(); M.date = M.date && $("#modal").classList.contains("on") ? M.date : S.ui.date; showPhoto(); };
function guessMeal(){ const h = new Date().getHours(); return h < 10 ? "sniadanie" : h < 15 ? "obiad" : h < 20 ? "kolacja" : "przekaska"; }
function showPhoto(){
  openModal(`<h2>📷 Zdjęcie talerza</h2>
  ${S.settings.key ? "" : `<div class="warn" style="margin-bottom:10px">Do rozpoznawania potrzebny jest darmowy klucz Gemini (Ustawienia → Rozpoznawanie zdjęć). Bez niego użyj wyszukiwarki produktów.</div>`}
  <p class="sm-t">Zrób zdjęcie z góry, przy dobrym świetle, tak by cały talerz był w kadrze. Na szarym tle ze sztućcem obok szacunek będzie lepszy.</p>
  <label>Uwagi dla AI (opcjonalnie)</label><input id="ph_note" placeholder="np. smażone na 2 łyżkach oleju, sos śmietanowy">
  <div class="row" style="margin-top:12px"><label class="btn grow" style="margin:0;color:#fff">📸 Zrób zdjęcie<input type="file" accept="image/*" capture="environment" style="display:none" data-in="photofile"></label>
  <label class="btn sec grow" style="margin:0">🖼 Z galerii<input type="file" accept="image/*" style="display:none" data-in="photofile"></label></div>
  <div id="ph_out"></div><button class="btn gr full" style="margin-top:12px" data-act="closemodal">Zamknij</button>`);
}
IN.photofile = async t => {
  const f = t.files && t.files[0]; if (!f) return;
  const note = ($("#ph_note") || {}).value || "";
  $("#ph_out").innerHTML = `<p><span class="spin"></span> Analizuję zdjęcie… (kilka sekund)</p>`;
  try {
    const im = await imgToB64(f);
    const prompt = `Jesteś dietetykiem. Na zdjęciu jest posiłek. Rozpoznaj każdy składnik i oszacuj jego wagę w gramach (talerz obiadowy ma ok. 26 cm, łyżka ok. 15 ml) oraz wartości odżywcze dla TEJ widocznej porcji. Uwzględnij tłuszcz do smażenia i sosy. Nie zaniżaj kalorii. Nazwy po polsku. ${note ? "Uwagi użytkownika: " + note + "." : ""}
Odpowiedz wyłącznie JSON: {"danie":"krótka nazwa","skladniki":[{"nazwa":"…","gramy":0,"kcal":0,"bialko":0,"tluszcz":0,"weglowodany":0}],"pewnosc":"niska|srednia|wysoka","uwagi":"krótko, co jest niepewne"}. Jeśli na zdjęciu nie ma jedzenia, zwróć pustą listę skladniki.`;
    const j = await gemini([{ text:prompt }, { inline_data:{ mime_type:"image/jpeg", data:im.b64 } }]);
    const items = (j.skladniki || []).map(x => ({ name:String(x.nazwa || "Składnik"), g:num(x.gramy), kcal:num(x.kcal), p:num(x.bialko), f:num(x.tluszcz), c:num(x.weglowodany) })).filter(x => x.kcal > 0 || x.g > 0);
    if (!items.length) { $("#ph_out").innerHTML = `<div class="warn" style="margin-top:10px">Nie widzę na zdjęciu jedzenia. Spróbuj z bliska i przy lepszym świetle.</div>`; return; }
    M.ph = { items, base:items.map(x => Object.assign({}, x)), name:j.danie || "Posiłek", conf:j.pewnosc, note:j.uwagi, img:im.url };
    renderPhotoResult();
  } catch (e) { $("#ph_out").innerHTML = `<div class="err" style="margin-top:10px">${aiError(e)}</div>`; }
};
function renderPhotoResult(){
  const P = M.ph, tot = P.items.reduce((a, x) => ({ kcal:a.kcal + x.kcal, p:a.p + x.p, f:a.f + x.f, c:a.c + x.c }), { kcal:0, p:0, f:0, c:0 });
  $("#ph_out").innerHTML = `<img class="pv" src="${P.img}" alt="">
  <h3>${esc(P.name)} <span class="tag ${P.conf === "wysoka" ? "g" : ""}">pewność: ${esc(P.conf || "?")}</span></h3>
  ${P.note ? `<p class="xs mu">${esc(P.note)}</p>` : ""}
  ${P.items.map((x, i) => `<div class="item"><div class="nm"><b>${esc(x.name)}</b><span class="xs mu">${r0(x.kcal)} kcal · B ${r0(x.p)} · T ${r0(x.f)} · W ${r0(x.c)}</span></div>
    <input style="width:78px" inputmode="decimal" value="${r0(x.g)}" data-in="phg" data-i="${i}"><span class="xs mu">g</span><button class="x" data-act="phdel" data-i="${i}">✕</button></div>`).join("")}
  <div class="ok" style="margin:10px 0"><b>Razem: ${r0(tot.kcal)} kcal</b> · B ${r0(tot.p)} · T ${r0(tot.f)} · W ${r0(tot.c)}</div>
  <p class="xs mu">To szacunek ze zdjęcia, zwykle ± 20–30%. Popraw gramaturę, jeśli wiesz lepiej. Kalorie przeliczą się same.</p>
  <label>Do którego posiłku?</label><select id="ph_meal">${MEALS.map(m => `<option value="${m[0]}" ${m[0] === M.meal ? "selected" : ""}>${m[1]}</option>`).join("")}</select>
  <button class="btn full" style="margin-top:12px" data-act="phadd">Dodaj do dziennika</button>`;
}
IN.phg = t => { const i = +t.dataset.i, b = M.ph.base[i], g = num(t.value), k = b.g > 0 ? g / b.g : 0;
  Object.assign(M.ph.items[i], { g, kcal:b.kcal * k, p:b.p * k, f:b.f * k, c:b.c * k });
  const P = M.ph, tot = P.items.reduce((a, x) => a + x.kcal, 0); const ok = $("#ph_out .ok"); if (ok) ok.innerHTML = `<b>Razem: ${r0(tot)} kcal</b>`; };
ACT.phdel = a => { M.ph.items.splice(+a.dataset.i, 1); M.ph.base.splice(+a.dataset.i, 1); renderPhotoResult(); };
ACT.phadd = () => {
  const meal = $("#ph_meal").value;
  M.ph.items.forEach(x => addEntry(M.date || S.ui.date, meal, { name:x.name, g:x.g, kcal:r0(x.kcal), p:r1(x.p), f:r1(x.f), c:r1(x.c) }));
  closeModal(); render(); toast("Dodano posiłek ze zdjęcia");
};

