"use strict";
/* Kalorie i Forma – widoki: lodówka i przepisy, woda, ćwiczenia (z minutnikiem), postępy, ustawienia. */

/* ================= LODÓWKA ================= */
const haveKeys = () => new Set(S.pantry.map(norm).concat(STAPLES.map(n => norm(foodKey(n)))));
function recipeStatus(r){
  const have = haveKeys(), miss = r.ing.filter(i => !have.has(norm(foodKey(i.name))));
  return { have:r.ing.length - miss.length, total:r.ing.length, miss };
}
const uniqueKeys = () => [...new Set(FOODS.map(f => foodKey(f.name)))];
function leftToday(){ const T = targets(); return T.kcal - totals(today()).kcal; }

VIEWS.lodowka = () => {
  const left = leftToday(), rf = S.ui.rf || "all", fit = !!S.ui.rfit;
  let list = RECIPES.map(r => Object.assign({ r }, recipeStatus(r)));
  if (rf !== "all") list = list.filter(x => x.r.meal === rf);
  if (fit) list = list.filter(x => x.r.kcal <= left);
  list.sort((a, b) => (b.have / b.total) - (a.have / a.total) || a.r.kcal - b.r.kcal);
  const full = list.filter(x => x.have === x.total).length;
  let h = `<div class="card"><div class="row sp"><h2 style="margin:0">Co mam w domu (${S.pantry.length})</h2><button class="btn sm" data-act="pantryedit">+ Dodaj</button></div>
    <div style="margin-top:10px">${S.pantry.length ? S.pantry.map((k, i) => `<span class="chip on" data-act="pantrydel" data-i="${i}">${esc(k)} ✕</span>`).join("") : `<p class="mu sm-t" style="margin:0">Zaznacz produkty, które masz, a pokażę, co z nich zrobisz. Olej i oliwę zakładam, że masz. Sól, pieprz i przyprawy też.</p>`}</div>
    <div class="row wrap" style="margin-top:8px"><button class="btn sec sm" data-act="fridgephoto">📷 Zdjęcie lodówki (AI)</button>${S.pantry.length ? `<button class="btn gr sm" data-act="pantryclear">Wyczyść</button>` : ""}</div></div>
  <button class="btn full" style="margin-bottom:12px" data-act="aimeal">🤖 Wymyśl posiłek z moich produktów</button>
  <div class="card"><div class="row sp"><b>Zostało dziś: ${left > 0 ? r0(left) + " kcal" : "0 kcal (limit wykorzystany)"}</b></div>
    <div style="margin-top:8px">${[["all","Wszystkie"],["sniadanie","Śniadanie"],["obiad","Obiad"],["kolacja","Kolacja"],["przekaska","Przekąska"]].map(c => `<span class="chip ${rf === c[0] ? "on" : ""}" data-act="rfilter" data-v="${c[0]}">${c[1]}</span>`).join("")}
    <span class="chip ${fit ? "on" : ""}" data-act="rfit">Mieszczą się w limicie</span></div>
    <p class="xs mu" style="margin:4px 0 0">${full ? "Z tego, co masz, zrobisz od razu: " + full : "Dodaj produkty, a pokażę przepisy na pełno."}</p></div>`;
  h += list.map(x => `<div class="card" data-act="recipe" data-id="${x.r.id}" style="cursor:pointer"><div class="row sp"><b>${esc(x.r.name)}</b><span class="tag ${x.have === x.total ? "g" : ""}">${x.have}/${x.total}</span></div>
    <div class="sm-t mu">${x.r.kcal} kcal · B ${x.r.p} · T ${x.r.f} · W ${x.r.c} · ${x.r.min} min</div>
    ${x.miss.length ? `<div class="xs" style="margin-top:4px;color:var(--or)">Brakuje: ${x.miss.map(m => esc(foodKey(m.name).toLowerCase())).join(", ")}</div>` : `<div class="xs" style="margin-top:4px;color:var(--g)">✔ Masz wszystko</div>`}</div>`).join("");
  if (!list.length) h += `<p class="mu">Brak przepisów dla tych filtrów.</p>`;
  return h;
};
ACT.rfilter = a => { S.ui.rf = a.dataset.v; save(); render(); };
ACT.rfit = () => { S.ui.rfit = !S.ui.rfit; save(); render(); };
ACT.pantrydel = a => { S.pantry.splice(+a.dataset.i, 1); save(); render(); };
ACT.pantryclear = () => askConfirm("Usunąć wszystkie produkty z listy „Co mam w domu”?", () => { S.pantry = []; save(); render(); }, "Wyczyść");
ACT.pantryedit = () => { M.pq = ""; showPantry(); };
function showPantry(){
  openModal(`<h2>Co masz w domu?</h2><input id="pq" placeholder="Szukaj…" data-in="pq" value="${esc(M.pq)}" autocomplete="off">
  <div id="pchips" style="margin-top:10px"></div>
  <div class="row" style="margin-top:8px"><input id="pextra" placeholder="Inny produkt (wpisz i dodaj)"><button class="btn sm" data-act="pextra">Dodaj</button></div>
  <button class="btn full" style="margin-top:12px" data-act="closemodal">Gotowe</button>`);
  fillPantry();
}
function fillPantry(){
  const q = norm(M.pq || ""), mine = new Set(S.pantry);
  const keys = uniqueKeys().filter(k => !q || norm(k).includes(q));
  $("#pchips").innerHTML = keys.map(k => `<span class="chip ${mine.has(k) ? "on" : ""}" data-act="ptoggle" data-k="${esc(k)}">${esc(k)}</span>`).join("") || `<p class="mu sm-t">Brak wyników – dodaj poniżej jako „Inny produkt”.</p>`;
}
IN.pq = t => { M.pq = t.value; fillPantry(); };
ACT.ptoggle = a => { const k = a.dataset.k, i = S.pantry.indexOf(k); if (i >= 0) S.pantry.splice(i, 1); else S.pantry.push(k); save(); fillPantry(); render(); };
ACT.pextra = () => { const v = $("#pextra").value.trim(); if (!v) return; if (!S.pantry.includes(v)) S.pantry.push(v); $("#pextra").value = ""; save(); fillPantry(); render(); };
VIEWS.after_lodowka = () => {};
ACT.recipe = a => {
  const r = RECIPES[+a.dataset.id], st = recipeStatus(r), have = haveKeys();
  M.rec = r;
  openModal(`<h2>${esc(r.name)}</h2><p class="sm-t mu">${r.min} min · cały przepis: <b>${r.kcal} kcal</b> · B ${r.p} · T ${r.f} · W ${r.c}</p>
  <h3>Składniki</h3>${r.ing.map(i => { const ok = have.has(norm(foodKey(i.name))); return `<div class="item"><span>${ok ? "✅" : "🛒"}</span><div class="nm">${esc(foodKey(i.name))}</div><b>${i.g} g</b></div>`; }).join("")}
  <h3>Jak zrobić</h3><p>${esc(r.steps)}</p>
  <label>Ile zjadłeś (porcja)?</label><select id="rec_x"><option value="0.5">½ porcji</option><option value="1" selected>1 porcja</option><option value="1.5">1½ porcji</option><option value="2">2 porcje</option></select>
  <label>Posiłek</label><select id="rec_m">${MEALS.map(m => `<option value="${m[0]}" ${m[0] === r.meal ? "selected" : ""}>${m[1]}</option>`).join("")}</select>
  <div class="row" style="margin-top:12px"><button class="btn grow" data-act="recadd">Zjadłem – dodaj do dziennika</button><button class="btn gr" data-act="closemodal">Zamknij</button></div>`);
};
ACT.recadd = () => {
  const r = M.rec, x = +$("#rec_x").value;
  addEntry(today(), $("#rec_m").value, { name:r.name, g:r0(r.g * x), kcal:r0(r.kcal * x), p:r0(r.p * x), f:r0(r.f * x), c:r0(r.c * x) });
  closeModal(); S.ui.tab = "dzis"; S.ui.date = today(); save(); render(); toast("Dodano: " + r.name);
};
/* zdjęcie lodówki */
ACT.fridgephoto = () => {
  openModal(`<h2>📷 Zdjęcie lodówki lub szafki</h2>
  ${S.settings.key ? "" : `<div class="warn" style="margin-bottom:10px">Potrzebny klucz Gemini (Ustawienia → Rozpoznawanie zdjęć).</div>`}
  <p class="sm-t">Zrób zdjęcie otwartej lodówki lub produktów na blacie. Rozpoznam, co widać, a Ty poprawisz listę.</p>
  <div class="row"><label class="btn grow" style="margin:0;color:#fff">📸 Zrób zdjęcie<input type="file" accept="image/*" capture="environment" style="display:none" data-in="fridgefile"></label>
  <label class="btn sec grow" style="margin:0">🖼 Z galerii<input type="file" accept="image/*" style="display:none" data-in="fridgefile"></label></div>
  <div id="fr_out"></div><button class="btn gr full" style="margin-top:12px" data-act="closemodal">Zamknij</button>`);
};
IN.fridgefile = async t => {
  const f = t.files && t.files[0]; if (!f) return;
  $("#fr_out").innerHTML = `<p><span class="spin"></span> Rozpoznaję produkty…</p>`;
  try {
    const im = await imgToB64(f, 1280);
    const j = await gemini([{ text:`Na zdjęciu jest wnętrze lodówki, szafki lub produkty spożywcze. Wypisz wszystkie rozpoznawalne produkty spożywcze (bez napojów alkoholowych i przypraw). Nazwy po polsku, w liczbie pojedynczej, ogólne (np. "jogurt naturalny", "pomidor", "szynka", "jajko"). Odpowiedz wyłącznie JSON: {"produkty":["…","…"]}` }, { inline_data:{ mime_type:"image/jpeg", data:im.b64 } }]);
    const names = [...new Set((j.produkty || []).map(s => String(s).trim()).filter(Boolean))];
    if (!names.length) { $("#fr_out").innerHTML = `<div class="warn" style="margin-top:10px">Nic nie rozpoznałem. Spróbuj z bliska.</div>`; return; }
    M.fr = names.map(n => { const m = matchFood(n); return { name:m ? foodKey(m.name) : n, on:true }; });
    M.fr = M.fr.filter((x, i, a) => a.findIndex(y => y.name === x.name) === i);
    renderFridge();
  } catch (e) { $("#fr_out").innerHTML = `<div class="err" style="margin-top:10px">${aiError(e)}</div>`; }
};
function renderFridge(){
  $("#fr_out").innerHTML = `<h3>Rozpoznane (odznacz błędne)</h3><div>${M.fr.map((x, i) => `<span class="chip ${x.on ? "on" : ""}" data-act="frtoggle" data-i="${i}">${esc(x.name)}</span>`).join("")}</div>
  <button class="btn full" style="margin-top:12px" data-act="fradd">Dodaj zaznaczone do „Co mam w domu”</button>`;
}
ACT.frtoggle = a => { const x = M.fr[+a.dataset.i]; x.on = !x.on; renderFridge(); };
ACT.fradd = () => { M.fr.filter(x => x.on).forEach(x => { if (!S.pantry.includes(x.name)) S.pantry.push(x.name); }); save(); closeModal(); render(); toast("Zaktualizowano listę"); };
/* pomysł posiłku od AI */
ACT.aimeal = () => {
  const left = Math.max(250, Math.min(800, r0(leftToday() / 10) * 10 || 500));
  openModal(`<h2>🤖 Pomysł na posiłek</h2>
  ${S.settings.key ? "" : `<div class="warn" style="margin-bottom:10px">Potrzebny klucz Gemini (Ustawienia → Rozpoznawanie zdjęć).</div>`}
  <p class="sm-t">Wymyślę coś z Twoich produktów (${S.pantry.length ? esc(S.pantry.slice(0, 12).join(", ")) + (S.pantry.length > 12 ? "…" : "") : "lista jest pusta – dodaj produkty"}).</p>
  <label>Rodzaj posiłku</label><select id="ai_m">${MEALS.map(m => `<option value="${m[0]}" ${m[0] === guessMeal() ? "selected" : ""}>${m[1]}</option>`).join("")}</select>
  <label>Docelowa liczba kalorii</label><input id="ai_k" inputmode="numeric" value="${left}">
  <label>Życzenia (opcjonalnie)</label><input id="ai_n" placeholder="np. szybko, na ciepło, bez piekarnika">
  <button class="btn full" style="margin-top:12px" data-act="aigo" ${S.pantry.length ? "" : "disabled"}>Wymyśl</button><div id="ai_out"></div>
  <button class="btn gr full" style="margin-top:12px" data-act="closemodal">Zamknij</button>`);
};
ACT.aigo = async () => {
  const meal = $("#ai_m").value, kcal = num($("#ai_k").value) || 500, note = $("#ai_n").value;
  $("#ai_out").innerHTML = `<p><span class="spin"></span> Myślę…</p>`;
  try {
    const j = await gemini([{ text:`Jesteś dietetykiem. Zaproponuj JEDEN prosty posiłek (${mealName(meal)}) dla osoby na redukcji, około ${kcal} kcal (±10%), z wysoką zawartością białka, używając głównie tych produktów, które ma w domu: ${S.pantry.join(", ")}. Można dodać olej, sól, przyprawy i drobne dodatki. ${note ? "Życzenia: " + note + "." : ""} Nazwy po polsku, kroki krótkie i proste.
Odpowiedz wyłącznie JSON: {"nazwa":"…","czas_min":0,"kcal":0,"bialko":0,"tluszcz":0,"weglowodany":0,"skladniki":[{"nazwa":"…","gramy":0}],"kroki":["…","…"]}` }]);
    M.aim = { meal, name:String(j.nazwa || "Posiłek"), kcal:num(j.kcal), p:num(j.bialko), f:num(j.tluszcz), c:num(j.weglowodany), g:(j.skladniki || []).reduce((a, x) => a + num(x.gramy), 0) };
    $("#ai_out").innerHTML = `<div class="card" style="margin-top:12px"><h2>${esc(M.aim.name)}</h2><p class="sm-t mu">${num(j.czas_min)} min · <b>${r0(M.aim.kcal)} kcal</b> · B ${r0(M.aim.p)} · T ${r0(M.aim.f)} · W ${r0(M.aim.c)}</p>
      ${(j.skladniki || []).map(x => `<div class="item"><div class="nm">${esc(x.nazwa)}</div><b>${r0(num(x.gramy))} g</b></div>`).join("")}
      <h3>Jak zrobić</h3><ol style="padding-left:20px;margin:6px 0">${(j.kroki || []).map(k => `<li>${esc(k)}</li>`).join("")}</ol>
      <p class="xs mu">Kalorie to szacunek AI – sprawdź składniki.</p><button class="btn full" data-act="aiadd">Zjadłem – dodaj do dziennika</button></div>`;
  } catch (e) { $("#ai_out").innerHTML = `<div class="err" style="margin-top:10px">${aiError(e)}</div>`; }
};
ACT.aiadd = () => { const a = M.aim; addEntry(today(), a.meal, { name:a.name, g:r0(a.g), kcal:r0(a.kcal), p:r0(a.p), f:r0(a.f), c:r0(a.c) });
  closeModal(); S.ui.tab = "dzis"; S.ui.date = today(); save(); render(); toast("Dodano: " + a.name); };

/* ================= WODA ================= */
VIEWS.woda = () => {
  const T = targets(), d = today(), w = fluidOf(d), n = Math.ceil(T.water / 250), full = Math.floor(w / 250);
  const trained = burnedOf(d) > 0;
  const days = [...Array(7)].map((_, i) => addDays(d, i - 6));
  let h = `<div class="card" style="text-align:center"><div class="big" style="color:var(--bl)">${w} <span class="mu" style="font-size:16px">/ ${T.water} ml</span></div>
    <div class="bar" style="margin:8px 0 12px"><i style="width:${Math.min(100, w / T.water * 100)}%;background:var(--bl)"></i></div>
    <div>${[...Array(n)].map((_, i) => `<span class="glass"><i style="height:${i < full ? 100 : i === full ? (w % 250) / 2.5 : 0}%"></i></span>`).join("")}</div>
    <p class="sm-t mu">Wliczam wodę i kawę. Jedna szklanka = 250 ml. ${w >= T.water ? "🎉 Cel na dziś osiągnięty!" : "Zostało " + (T.water - w) + " ml."}${trained ? " Dziś ćwiczyłeś – dolej jeszcze ok. 500 ml." : ""}</p></div>
  <div class="card"><h2>Dodaj</h2><div class="row wrap">${[150,250,330,500,750].map(m => `<button class="btn sec" data-act="wadd2" data-ml="${m}">+${m} ml</button>`).join("")}</div>
    <div class="row" style="margin-top:10px"><input id="w_c" inputmode="numeric" placeholder="Inna ilość (ml)"><button class="btn" data-act="wcustom">Dodaj</button></div>
    ${(S.water[d] || []).length ? `<button class="btn gr sm" style="margin-top:10px" data-act="wundo">↩ Cofnij ostatni wpis (${(S.water[d] || []).slice(-1)[0]} ml)</button>` : ""}</div>
${coffeeCard()}
  <div class="card"><h2>Płyny – ostatnie 7 dni</h2><div style="display:flex;gap:6px;align-items:flex-end;height:110px">${days.map(x => { const v = fluidOf(x), p = Math.min(100, v / T.water * 100);
    return `<div style="flex:1;text-align:center"><div style="height:80px;display:flex;align-items:flex-end"><div style="width:100%;height:${Math.max(3, p)}%;background:${v >= T.water ? "var(--bl)" : "#a9c9e8"};border-radius:5px 5px 0 0"></div></div><div class="xs mu">${DAYS[parseD(x).getDay()].slice(0, 2)}</div><div class="xs">${v ? (v / 1000).toFixed(1).replace(".", ",") : "–"}</div></div>`; }).join("")}</div></div>
  <div class="card"><h2>Zasady</h2><ul class="sm-t" style="padding-left:18px;margin:0">
    <li>Pij ok. 35 ml na kg wagi. Dla Ciebie: <b>${(T.water / 1000).toFixed(2).replace(".", ",")} l</b> dziennie, więcej w upały i w dni z treningiem.</li>
    <li>Szklanka wody <b>przed posiłkiem</b> pomaga jeść mniej.</li>
    <li>Woda, herbata i kawa się liczą do płynów. Soki, cola i alkohol wpisuj w dzienniku jako jedzenie, bo mają kalorie.</li>
    <li>Ciemny mocz = za mało picia. Powinien być jasnożółty.</li>
    <li>Przy chorobach serca lub nerek zapytaj lekarza o limit płynów.</li></ul></div>`;
  return h;
};
ACT.wadd2 = a => { const d = today(); (S.water[d] = S.water[d] || []).push(+a.dataset.ml); save(); render(); };
ACT.wcustom = () => { const v = r0(num($("#w_c").value)); if (v <= 0 || v > 3000) { toast("Podaj ml (1–3000)"); return; } const d = today(); (S.water[d] = S.water[d] || []).push(v); save(); render(); };
ACT.wundo = () => { const d = today(); (S.water[d] || []).pop(); save(); render(); };


/* ---- kawa ---- */
const COFFEE = [["espresso","Espresso",30,64,2],["czarna","Czarna (parzona)",200,95,2],["rozp","Rozpuszczalna",200,62,2],["ameri","Americano",250,95,3],
  ["mleko","Z odrobiną mleka",200,95,10],["capp","Cappuccino",200,65,70],["latte","Latte",300,65,130],["bezk","Bezkofeinowa",200,3,2]];
function coffeeCard(){
  const d = today(), cs = coffeeOf(d), mg = cs.reduce((a, c) => a + c.mg, 0), kc = cs.reduce((a, c) => a + c.kcal, 0);
  const col = mg > 400 ? "var(--rd)" : mg > 300 ? "var(--or)" : "var(--g)";
  return `<div class="card"><div class="row sp"><h2 style="margin:0">☕ Kawa</h2><button class="btn sm" data-act="cadd">+ Dodaj kawę</button></div>
    <div class="row sp" style="margin:10px 0 4px"><div><div class="big">${cs.length}</div><div class="xs mu">filiżanek dziś</div></div>
    <div style="text-align:right"><b style="color:${col};font-size:20px">${mg} mg</b><div class="xs mu">kofeiny (limit 400)</div></div>
    <div style="text-align:right"><b style="font-size:20px">${kc}</b><div class="xs mu">kcal z kawy</div></div></div>
    <div class="bar"><i style="width:${Math.min(100, mg / 4)}%;background:${col}"></i></div>
    ${mg > 400 ? `<div class="warn" style="margin-top:8px">Przekroczyłeś 400 mg kofeiny dziennie. To granica uznana za bezpieczną dla zdrowych dorosłych (EFSA).</div>` : ""}
    ${cs.map(c => `<div class="item"><div class="nm"><b>${esc(c.name)}</b><span class="xs mu">${c.ml} ml · ${c.mg} mg kofeiny${c.sug ? " · " + c.sug + " łyż. cukru" : ""}</span></div><b>${c.kcal}</b><span class="xs mu">kcal</span><button class="x" data-act="cdel" data-id="${c.id}">✕</button></div>`).join("")}
    <p class="xs mu" style="margin:8px 0 0">Kalorie z kawy (mleko, cukier) trafiają też do dziennika, więc liczą się w limicie. Kofeina to wartości przybliżone. Pojedyncza dawka do 200 mg i do 400 mg dziennie nie budzą obaw u zdrowych dorosłych (EFSA). Kawa po południu może pogorszyć sen. Łyżeczka cukru to ok. 20 kcal, więc 4 słodzone kawy to 80–160 kcal dziennie.</p></div>`;
}
ACT.cadd = () => { M.cf = { i:1, sug:0, n:1 }; showCoffee(); };
function showCoffee(){
  const c = COFFEE[M.cf.i], kc = (c[4] + M.cf.sug * 20) * M.cf.n, mg = c[3] * M.cf.n;
  openModal(`<h2>☕ Dodaj kawę</h2><label>Rodzaj</label><div>${COFFEE.map((x, i) => `<span class="chip ${i === M.cf.i ? "on" : ""}" data-act="cset" data-k="i" data-v="${i}">${x[1]}</span>`).join("")}</div>
  <label>Łyżeczki cukru</label><div>${[0,1,2,3].map(n => `<span class="chip ${M.cf.sug === n ? "on" : ""}" data-act="cset" data-k="sug" data-v="${n}">${n}</span>`).join("")}</div>
  <label>Ile filiżanek</label><div>${[1,2,3,4].map(n => `<span class="chip ${M.cf.n === n ? "on" : ""}" data-act="cset" data-k="n" data-v="${n}">${n}</span>`).join("")}</div>
  <div class="ok" style="margin:10px 0"><b>${kc} kcal</b> · ${mg} mg kofeiny · ${c[2] * M.cf.n} ml</div>
  <div class="row"><button class="btn grow" data-act="cdo">Dodaj</button><button class="btn gr" data-act="closemodal">Anuluj</button></div>`);
}
ACT.cset = a => { M.cf[a.dataset.k] = +a.dataset.v; showCoffee(); };
ACT.cdo = () => {
  const c = COFFEE[M.cf.i], d = today(); S.coffee = S.coffee || {};
  for (let n = 0; n < M.cf.n; n++) {
    const kcal = c[4] + M.cf.sug * 20, name = "Kawa: " + c[1] + (M.cf.sug ? " + " + M.cf.sug + " łyż. cukru" : "");
    addEntry(d, "przekaska", { name, g:c[2], kcal, p:0, f:0, c:0 });
    const eid = S.log[d][S.log[d].length - 1].id;
    (S.coffee[d] = S.coffee[d] || []).push({ id:uid(), name, ml:c[2], mg:c[3], kcal, sug:M.cf.sug, eid });
  }
  save(); closeModal(); render(); toast("Dodano kawę");
};
ACT.cdel = a => { const d = today(), c = coffeeOf(d).find(x => x.id === a.dataset.id); if (!c) return;
  S.coffee[d] = S.coffee[d].filter(x => x.id !== c.id); S.log[d] = dayLog(d).filter(e => e.id !== c.eid); save(); render(); };

/* ================= ĆWICZENIA ================= */
const curWeight = () => (S.weights.length ? S.weights[S.weights.length - 1].kg : S.profile.weight);
function planWeek(){ return S.plan.start ? Math.floor(diffDays(today(), S.plan.start) / 7) + 1 : 0; }
function phaseFor(w){ return PHASES.find(p => w >= p.weeks[0] && w <= p.weeks[1]) || PHASES[PHASES.length - 1]; }
function sessMinutes(ph){ return Math.round((WARMUP.length * 30 + ph.rounds * (5 * (ph.work + ph.rest)) - ph.rest + COOLDOWN.length * 30) / 60); }
function weekDone(type){ const w = planWeek(), s = addDays(S.plan.start, (w - 1) * 7), e = addDays(s, 6); return S.done.filter(x => x.type === type && x.d >= s && x.d <= e); }
VIEWS.cwicz = () => {
  if (!S.plan.start) {
    return `<div class="card"><h2>Plan na 12 tygodni, w domu, bez sprzętu</h2>
    <p class="sm-t">Trzy krótkie treningi w tygodniu (ok. 20–25 min) plus codzienny spacer. Ćwiczenia są bez skoków, żeby chronić kolana i stawy. Każde ćwiczenie ma opis, wersję łatwiejszą i trudniejszą. Aplikacja sama odmierza czas.</p>
    <ul class="sm-t" style="padding-left:18px"><li><b>Faza 1 (tyg. 1–4):</b> start, nauka ruchów</li><li><b>Faza 2 (tyg. 5–8):</b> dłuższa praca, krótsze przerwy</li><li><b>Faza 3 (tyg. 9–12):</b> pełne wersje ćwiczeń</li></ul>
    <div class="warn">Zanim zaczniesz: jeśli masz choroby serca, nadciśnienie, cukrzycę, problemy ze stawami lub kręgosłupem, albo nie ćwiczyłeś od lat, skonsultuj się z lekarzem. Przerwij ćwiczenie przy bólu w klatce, zawrocie głowy lub duszności.</div>
    <button class="btn full" style="margin-top:12px" data-act="planstart">Zaczynam plan od dziś</button></div>`;
  }
  const wk = planWeek(), ph = phaseFor(wk), over = wk > 12, td = today();
  let h = `<div class="card"><div class="row sp"><h2 style="margin:0">${over ? "Plan ukończony 🎉" : "Tydzień " + wk + " z 12"}</h2><span class="tag g">${esc(ph.name)}</span></div>
    <p class="sm-t mu">${esc(ph.opis)}${over ? " Możesz powtarzać fazę 3 i wydłużać spacery." : ""}</p>
    <p class="sm-t" style="margin:0">Ten tydzień: <b>${["A","B","C"].filter(t => weekDone(t).length).length}/3</b> treningi · <b>${weekDone("walk").length}</b> spacerów</p></div>`;
  ["A","B","C"].forEach(t => {
    const s = ph.sess[t], done = weekDone(t).length;
    h += `<div class="card"><div class="row sp"><h2 style="margin:0">Trening ${t}: ${s.name}</h2>${done ? `<span class="tag g">✔ zrobiony</span>` : ""}</div>
      <p class="sm-t mu" style="margin:4px 0">${sessMinutes(ph)} min · ${ph.rounds} rundy · ${ph.work} s ćwiczenia / ${ph.rest} s przerwy</p>
      <details><summary class="sm-t">Zobacz ćwiczenia</summary>${s.ex.map(id => `<div class="item"><div class="nm"><b>${esc(EX[id].n)}</b></div><button class="btn sec sm" data-act="exinfo" data-id="${id}">Jak?</button></div>`).join("")}</details>
      <button class="btn full" style="margin-top:8px" data-act="startwk" data-s="${t}">▶ Start treningu ${t}</button></div>`;
  });
  h += `<div class="card"><h2>🚶 Spacer</h2><p class="sm-t mu" style="margin:0 0 8px">Szybki marsz ${over || wk > 4 ? "40–60" : "30"} min najlepiej codziennie. To najłatwiejszy sposób na większy wydatek energii.</p>
    <button class="btn sec full" data-act="walk">Zapisz spacer</button></div>`;
  const hist = S.done.slice().reverse().slice(0, 8);
  if (hist.length) h += `<div class="card"><h2>Historia</h2>${hist.map(x => `<div class="item"><div class="nm"><b>${x.type === "walk" ? "Spacer" : "Trening " + x.type}</b><span class="xs mu">${prettyD(x.d)} · ${x.min} min · ok. ${x.kcal} kcal</span></div><button class="x" data-act="deldone" data-id="${x.id}">✕</button></div>`).join("")}</div>`;
  h += `<p class="xs mu">Plan jest ogólny. Ból inny niż zmęczenie mięśni = przerwij. Spalone kalorie to szacunek (MET).</p><button class="btn gr sm" data-act="planreset">Zacznij plan od nowa</button>`;
  return h;
};
ACT.planstart = () => { S.plan.start = today(); save(); render(); };
ACT.planreset = () => askConfirm("Zacznąć plan od początku (tydzień 1)? Historia treningów zostanie.", () => { S.plan.start = today(); save(); render(); }, "Od nowa");
ACT.deldone = a => { S.done = S.done.filter(x => x.id !== a.dataset.id); save(); render(); };
const figChips = () => { const g = figGender(); return `<div style="text-align:center;margin:6px 0"><span class="chip ${g === "m" ? "on" : ""}" data-act="figset" data-g="m">👨 Mężczyzna</span><span class="chip ${g === "f" ? "on" : ""}" data-act="figset" data-g="f">👩 Kobieta</span></div>`; };
ACT.exinfo = a => { const e = EX[a.dataset.id];
  openModal(`<h2>${esc(e.n)}</h2><div data-anim="${a.dataset.id}" style="max-width:380px;margin:0 auto"></div>${figChips()}<p>${esc(e.how)}</p>${e.easy ? `<p class="sm-t"><b>Łatwiej:</b> ${esc(e.easy)}</p>` : ""}${e.hard ? `<p class="sm-t"><b>Trudniej:</b> ${esc(e.hard)}</p>` : ""}<button class="btn full" data-act="closemodal">OK</button>`);
  mountAnims($("#sheet")); };
ACT.figset = a => { S.settings.fig = a.dataset.g; save(); document.querySelectorAll("[data-act=figset]").forEach(c => c.classList.toggle("on", c.dataset.g === a.dataset.g)); };
ACT.walk = () => { openModal(`<h2>Spacer</h2><p class="sm-t">Ile minut szedłeś?</p><div class="row wrap">${[20,30,45,60,90].map(m => `<button class="btn sec" data-act="walkok" data-m="${m}">${m} min</button>`).join("")}</div><button class="btn gr full" style="margin-top:12px" data-act="closemodal">Anuluj</button>`); };
ACT.walkok = a => { const m = +a.dataset.m; S.done.push({ id:uid(), d:today(), type:"walk", min:m, kcal:r0(3.8 * curWeight() * m / 60) }); save(); closeModal(); render(); toast("Zapisano spacer"); };

/* --- odtwarzacz treningu --- */
let PL = null;
function buildSteps(ph, ses){
  const st = [];
  WARMUP.forEach(id => st.push({ kind:"warm", ex:id, dur:30 }));
  for (let r = 1; r <= ph.rounds; r++) ses.ex.forEach((id, i) => {
    st.push({ kind:"work", ex:id, dur:ph.work, round:r, idx:i + 1, n:ses.ex.length });
    const last = r === ph.rounds && i === ses.ex.length - 1;
    if (!last) st.push({ kind:"rest", ex:ses.ex[(i + 1) % ses.ex.length], dur:ph.rest });
  });
  COOLDOWN.forEach(id => st.push({ kind:"cool", ex:id, dur:30 }));
  return st;
}
ACT.startwk = a => {
  const ph = phaseFor(planWeek()), t = a.dataset.s;
  PL = { type:t, steps:buildSteps(ph, ph.sess[t]), i:0, left:0, paused:false, timer:null, ph };
  window.modalLocked = true; PL.left = 5; PL.pre = true; // 5 s na przygotowanie
  try { if (navigator.wakeLock) navigator.wakeLock.request("screen").then(l => PL.lock = l).catch(() => {}); } catch (e) {}
  drawPlayer(); PL.timer = setInterval(tick, 1000);
};
let actx = null;
function beep(f = 880, ms = 120){ try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); const o = actx.createOscillator(), g = actx.createGain();
  o.frequency.value = f; g.gain.value = 0.15; o.connect(g); g.connect(actx.destination); o.start(); setTimeout(() => o.stop(), ms); } catch (e) {} if (navigator.vibrate) navigator.vibrate(ms); }
const KIND = { warm:["Rozgrzewka","var(--or)"], work:["ĆWICZ","var(--g)"], rest:["PRZERWA","var(--bl)"], cool:["Rozciąganie","#8a6bc4"] };
function drawPlayer(){
  if (!PL) return;
  const total = PL.steps.length;
  if (PL.pre) {
    const s0 = PL.steps[0];
    openModal(`<div style="text-align:center"><p class="mu">Przygotuj się</p><div class="timer" id="tm">${PL.left}</div><h2>Zaczynamy od: ${esc(EX[s0.ex].n)}</h2><div data-anim="${s0.ex}" style="max-width:240px;margin:0 auto"></div><p class="sm-t">Cały trening: ok. ${sessMinutes(PL.ph)} min. Zrób sobie miejsce i weź wodę.</p>
    <button class="btn gr full" data-act="plend">Anuluj</button></div>`); mountAnims($("#sheet")); return; }
  const s = PL.steps[PL.i], e = EX[s.ex], k = KIND[s.kind], nx = PL.steps[PL.i + 1];
  openModal(`<div style="text-align:center"><div class="row sp xs mu"><span>${PL.i + 1}/${total}</span><span>${s.kind === "work" ? "Runda " + s.round + "/" + PL.ph.rounds + " · ćwiczenie " + s.idx + "/" + s.n : ""}</span></div>
    <div style="font-weight:800;letter-spacing:.08em;color:${k[1]}">${k[0]}</div>
    <h2 style="font-size:22px;margin:4px 0">${esc(e.n)}</h2>
    <div data-anim="${s.ex}" style="max-width:260px;margin:0 auto"></div>
    <div class="timer" id="tm" style="color:${k[1]};font-size:52px">${PL.left}</div>
    ${s.kind === "rest" ? `<p class="sm-t">Następne: <b>${esc(e.n)}</b></p>` : ""}
    <p class="sm-t" style="text-align:left">${esc(e.how)}</p>
    ${e.easy ? `<p class="xs mu" style="text-align:left">Łatwiej: ${esc(e.easy)}${e.hard ? " · Trudniej: " + esc(e.hard) : ""}</p>` : ""}
    ${nx && s.kind !== "rest" ? `<p class="xs mu">Dalej: ${esc(EX[nx.ex].n)}${nx.kind === "rest" ? " (po przerwie)" : ""}</p>` : ""}
    <div class="row" style="margin-top:12px"><button class="btn sec grow" data-act="plpause" id="pbtn">${PL.paused ? "▶ Wznów" : "⏸ Pauza"}</button><button class="btn sec grow" data-act="plskip">⏭ Dalej</button><button class="btn rd" data-act="plend">⏹</button></div></div>`);
  mountAnims($("#sheet"));
}
function tick(){
  if (!PL || PL.paused) return;
  PL.left--;
  if (PL.left > 0 && PL.left <= 3) beep(660, 80);
  const tm = $("#tm"); if (tm) tm.textContent = Math.max(0, PL.left);
  if (PL.left <= 0) next();
}
function next(){
  if (PL.pre) { PL.pre = false; PL.i = 0; PL.left = PL.steps[0].dur; beep(1000, 250); drawPlayer(); return; }
  PL.i++;
  if (PL.i >= PL.steps.length) { finishWk(); return; }
  PL.left = PL.steps[PL.i].dur; beep(PL.steps[PL.i].kind === "work" ? 1000 : 600, 250); drawPlayer();
}
ACT.plpause = () => { PL.paused = !PL.paused; const b = $("#pbtn"); if (b) b.textContent = PL.paused ? "▶ Wznów" : "⏸ Pauza"; };
ACT.plskip = () => next();
ACT.plend = () => askEnd();
function askEnd(){ if (!PL) { closeModal(); return; }
  if (PL.pre) { stopPlayer(true); closeModal(); return; }
  PL.paused = true;
  const secs = PL.steps.slice(0, PL.i).reduce((a, s) => a + s.dur, 0);
  openModal(`<h2>Zakończyć trening?</h2><p>Zrobiłeś ${PL.i} z ${PL.steps.length} kroków (ok. ${Math.round(secs / 60)} min).</p>
  <button class="btn full" data-act="plresume">Wracam do ćwiczeń</button><button class="btn rd full" style="margin-top:8px" data-act="plsave">Zakończ i zapisz to, co zrobiłem</button><button class="btn gr full" style="margin-top:8px" data-act="plquit">Zakończ bez zapisu</button>`); }
ACT.plresume = () => { PL.paused = false; drawPlayer(); };
ACT.plquit = () => { stopPlayer(true); closeModal(); };
ACT.plsave = () => { const secs = PL.steps.slice(0, PL.i).reduce((a, s) => a + s.dur, 0); if (secs >= 120) record(secs); stopPlayer(true); closeModal(); render(); };
function record(secs){ const min = Math.max(1, Math.round(secs / 60));
  S.done.push({ id:uid(), d:today(), type:PL.type, min, kcal:r0(4.5 * curWeight() * min / 60) }); save(); }
function finishWk(){
  const secs = PL.steps.reduce((a, s) => a + s.dur, 0); record(secs); const last = S.done[S.done.length - 1];
  stopPlayer(false); beep(1200, 400);
  openModal(`<div style="text-align:center"><div style="font-size:56px">🎉</div><h2>Trening zrobiony!</h2><p>${last.min} min · ok. ${last.kcal} kcal spalone (szacunek).</p><p class="sm-t">Wypij szklankę wody i coś z białkiem. 💧</p><button class="btn full" data-act="closemodal">Super</button></div>`);
  S.ui.tab = "cwicz"; render();
}
window.stopPlayer = (clear) => { if (PL && PL.timer) clearInterval(PL.timer); if (PL && PL.lock) { try { PL.lock.release(); } catch (e) {} } window.modalLocked = false; if (clear) PL = null; else if (PL) PL.timer = null; };

/* ================= POSTĘPY ================= */
function slopePerWeek(){
  const w = S.weights.filter(x => diffDays(today(), x.d) <= 28);
  if (w.length < 3 || diffDays(w[w.length - 1].d, w[0].d) < 7) return null;
  const xs = w.map(x => diffDays(x.d, w[0].d)), ys = w.map(x => x.kg), n = w.length;
  const mx = xs.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n;
  let nu = 0, de = 0; xs.forEach((x, i) => { nu += (x - mx) * (ys[i] - my); de += (x - mx) ** 2; });
  return de ? nu / de * 7 : null;
}
VIEWS.postepy = () => {
  const p = S.profile, T = targets(), ws = S.weights.slice().sort((a, b) => a.d < b.d ? -1 : 1), cur = ws.length ? ws[ws.length - 1].kg : p.weight, start = ws.length ? ws[0].kg : p.weight;
  const sl = slopePerWeek(); let proj = "";
  if (p.goal && cur > p.goal) {
    const rate = sl && sl < -0.05 ? -sl : null;
    if (rate) proj = `Przy obecnym tempie (${r1(rate).toString().replace(".", ",")} kg/tydz.) cel osiągniesz za ok. <b>${Math.ceil((cur - p.goal) / rate)} tyg.</b>`;
    else proj = `Przy planowanym tempie ${T.realPace.toString().replace(".", ",")} kg/tydz. cel osiągniesz za ok. <b>${Math.ceil((cur - p.goal) / Math.max(0.1, T.realPace))} tyg.</b>`;
  } else if (p.goal) proj = "🎉 Cel osiągnięty!";
  const days = [...Array(7)].map((_, i) => addDays(today(), i - 6));
  const logged = days.filter(d => dayLog(d).length), avg = logged.length ? logged.reduce((a, d) => a + totals(d).kcal, 0) / logged.length : 0;
  const maxK = Math.max(T.kcal * 1.3, ...days.map(d => totals(d).kcal));
  let h = `<div class="card"><div class="row sp" style="text-align:center"><div class="grow"><div class="xs mu">Start</div><b>${start}</b></div><div class="grow"><div class="xs mu">Teraz</div><b style="font-size:24px">${cur}</b></div><div class="grow"><div class="xs mu">Cel</div><b>${p.goal || "–"}</b></div><div class="grow"><div class="xs mu">Zmiana</div><b style="color:${cur <= start ? "var(--g)" : "var(--rd)"}">${r1(cur - start) > 0 ? "+" : ""}${String(r1(cur - start)).replace(".", ",")}</b></div></div>
    ${p.goal ? `<div class="bar" style="margin:10px 0 6px"><i style="width:${Math.max(0, Math.min(100, (start - cur) / Math.max(0.1, start - p.goal) * 100))}%"></i></div>` : ""}
    <p class="sm-t" style="margin:0">${proj}</p></div>
  <div class="card"><h2>Zapisz wagę</h2><div class="row"><input id="wt" inputmode="decimal" placeholder="kg, np. ${cur}"><button class="btn" data-act="wtadd">Zapisz</button></div>
    <p class="xs mu" style="margin:6px 0 0">Waż się rano, po toalecie, przed jedzeniem, raz w tygodniu lub codziennie. Ważny jest trend, nie pojedynczy wynik.</p></div>`;
  if (ws.length >= 2) {
    const W = 320, H = 150, pad = 26, vals = ws.map(x => x.kg).concat(p.goal ? [p.goal] : []), mn = Math.min(...vals) - 1, mx = Math.max(...vals) + 1;
    const t0 = parseD(ws[0].d).getTime(), t1 = Math.max(parseD(ws[ws.length - 1].d).getTime(), t0 + 86400000);
    const X = d => pad + (parseD(d).getTime() - t0) / (t1 - t0) * (W - pad - 8), Y = v => 8 + (mx - v) / (mx - mn) * (H - 24);
    h += `<div class="card"><h2>Wykres wagi</h2><svg viewBox="0 0 ${W} ${H}" width="100%">
      ${p.goal ? `<line x1="${pad}" x2="${W - 8}" y1="${Y(p.goal)}" y2="${Y(p.goal)}" stroke="#1f7a4d" stroke-dasharray="4 4"/><text x="${pad}" y="${Y(p.goal) - 3}" font-size="9" fill="#1f7a4d">cel ${p.goal}</text>` : ""}
      <polyline fill="none" stroke="#1f7a4d" stroke-width="2.5" points="${ws.map(x => X(x.d) + "," + Y(x.kg)).join(" ")}"/>
      ${ws.map(x => `<circle cx="${X(x.d)}" cy="${Y(x.kg)}" r="3.5" fill="#1f7a4d"/>`).join("")}
      <text x="${pad}" y="${H - 2}" font-size="9" fill="#6a7a72">${ws[0].d.slice(5)}</text><text x="${W - 8}" y="${H - 2}" font-size="9" fill="#6a7a72" text-anchor="end">${ws[ws.length - 1].d.slice(5)}</text>
      <text x="2" y="${Y(mx - 1) + 3}" font-size="9" fill="#6a7a72">${r0(mx - 1)}</text><text x="2" y="${Y(mn + 1) + 3}" font-size="9" fill="#6a7a72">${r0(mn + 1)}</text></svg>
      <div style="max-height:140px;overflow:auto">${ws.slice().reverse().slice(0, 10).map(x => `<div class="item"><div class="nm">${prettyD(x.d)}</div><b>${x.kg} kg</b><button class="x" data-act="wtdel" data-d="${x.d}">✕</button></div>`).join("")}</div></div>`;
  }
  h += `<div class="card"><h2>Kalorie – ostatnie 7 dni</h2><div style="display:flex;gap:6px;align-items:flex-end;height:120px;position:relative">
    <div style="position:absolute;left:0;right:0;bottom:${20 + 80 * T.kcal / maxK}px;border-top:1px dashed var(--g)"></div>
    ${days.map(d => { const k = totals(d).kcal; return `<div style="flex:1;text-align:center"><div style="height:80px;display:flex;align-items:flex-end"><div style="width:100%;height:${Math.max(k ? 3 : 0, k / maxK * 100)}%;background:${k > T.kcal ? "var(--rd)" : "var(--g)"};border-radius:5px 5px 0 0"></div></div><div class="xs mu">${DAYS[parseD(d).getDay()].slice(0, 2)}</div><div class="xs">${k ? r0(k) : "–"}</div></div>`; }).join("")}</div>
    <p class="sm-t" style="margin:8px 0 0">${logged.length ? "Średnio w dni z wpisami: <b>" + r0(avg) + " kcal</b> (limit " + T.kcal + ")." : "Brak wpisów w tym tygodniu."}</p></div>`;
  const wl = (S.waist || []).slice(-1)[0];
  h += `<div class="card"><h2>Obwód pasa</h2><p class="sm-t mu" style="margin:0 0 8px">Waga bywa kapryśna. Pas pokazuje, czy tracisz tłuszcz. Mierz na wysokości pępka, rano.${wl ? " Ostatnio: <b>" + wl.cm + " cm</b> (" + prettyD(wl.d) + ")." : ""}</p>
    <div class="row"><input id="wc" inputmode="decimal" placeholder="cm"><button class="btn sec" data-act="wcadd">Zapisz</button></div></div>`;
  return h;
};
ACT.wtadd = () => { const v = num($("#wt").value); if (v < 35 || v > 300) { toast("Podaj wagę w kg"); return; }
  S.weights = S.weights.filter(x => x.d !== today()); S.weights.push({ d:today(), kg:r1(v) }); S.weights.sort((a, b) => a.d < b.d ? -1 : 1); save(); render(); toast("Zapisano wagę"); };
ACT.wtdel = a => { S.weights = S.weights.filter(x => x.d !== a.dataset.d); save(); render(); };
ACT.wcadd = () => { const v = num($("#wc").value); if (v < 40 || v > 250) { toast("Podaj obwód w cm"); return; } S.waist = (S.waist || []).filter(x => x.d !== today()); S.waist.push({ d:today(), cm:r1(v) }); save(); render(); toast("Zapisano"); };

/* ================= USTAWIENIA ================= */
VIEWS.ust = () => {
  const T = targets(), p = S.profile, k = S.settings.key;
  return `<div class="card"><h2>Twoje dane i cele</h2>${profileForm(p)}
    <label>Własny limit kalorii (zostaw puste, by liczyć automatycznie)</label><input id="p_ko" inputmode="numeric" value="${p.kcalOverride || ""}" placeholder="np. ${T.kcal}">
    <div id="p_err" class="err" style="display:none;margin-top:10px"></div><button class="btn full" style="margin-top:12px" data-act="saveprofile">Zapisz i przelicz</button></div>
  <div class="card"><h2>Twoje liczby</h2>
    <div class="item"><div class="nm">Podstawowa przemiana (BMR)</div><b>${T.bmr} kcal</b></div>
    <div class="item"><div class="nm">Spalasz dziennie (z ruchem)</div><b>${T.tdee} kcal</b></div>
    <div class="item"><div class="nm">Deficyt</div><b>${T.deficit} kcal</b></div>
    <div class="item"><div class="nm"><b>Limit jedzenia</b></div><b style="color:var(--g)">${T.kcal} kcal</b></div>
    <div class="item"><div class="nm">Białko / tłuszcz / węglowodany</div><b>${T.protein} / ${T.fat} / ${T.carbs} g</b></div>
    <div class="item"><div class="nm">Woda</div><b>${T.water} ml</b></div>
    <div class="item"><div class="nm">Tempo chudnięcia</div><b>ok. ${String(T.realPace).replace(".", ",")} kg/tydz.</b></div>
    ${T.note ? `<div class="warn" style="margin-top:8px">${esc(T.note)}</div>` : ""}
    <p class="xs mu">Wzór Mifflina–St Jeora, 1 kg tłuszczu ≈ 7700 kcal, białko 1,8 g/kg wagi docelowej. To punkt startowy: po 2–3 tygodniach porównaj z rzeczywistym spadkiem wagi i skoryguj limit.</p></div>
  <div class="card"><h2>Rozpoznawanie zdjęć (Gemini)</h2>
    ${k ? `<div class="ok">✔ Klucz zapisany w tym telefonie.</div>` : `<div class="warn">Klucza jeszcze nie ma. Bez niego zdjęcia talerza i lodówki nie działają, reszta aplikacji tak.</div>`}
    <ol class="sm-t" style="padding-left:20px">
      <li>Otwórz <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a> i zaloguj się kontem Google.</li>
      <li>Kliknij „Create API key” (utwórz klucz).</li><li>Skopiuj klucz i wklej go poniżej.</li></ol>
    <input id="gkey" type="password" placeholder="Wklej klucz API" value="${esc(k)}" autocomplete="off">
    <details><summary class="xs">Zaawansowane: model</summary><input id="gmodel" value="${esc(S.settings.model)}"><p class="xs mu">Domyślnie ${DEFAULT_MODEL}. Gdy model zniknie, aplikacja sama próbuje zapasowych.</p></details>
    <div class="row" style="margin-top:10px"><button class="btn grow" data-act="gsave">Zapisz i sprawdź</button>${k ? `<button class="btn rd" data-act="gdel">Usuń</button>` : ""}</div><div id="gtest"></div>
    <p class="xs mu">Klucz jest tylko w pamięci tego telefonu. W darmowym planie Google może używać wysyłanych zdjęć do ulepszania swoich produktów, więc nie fotografuj dokumentów ani osób. Dzienny limit darmowych zapytań jest ograniczony.</p></div>
  <div class="card"><h2>Kopia zapasowa</h2><p class="sm-t mu" style="margin-top:0">Dane są tylko w tym telefonie. Zapisz kopię przed zmianą telefonu lub czyszczeniem danych przeglądarki. Klucza Gemini w kopii nie ma.</p>
    <div class="row"><button class="btn sec grow" data-act="export">⬇ Zapisz kopię</button><label class="btn sec grow" style="margin:0">⬆ Wczytaj<input type="file" accept="application/json,.json" style="display:none" data-in="import"></label></div></div>
  <div class="card"><h2>Wersja ${APP_VERSION}</h2><p class="sm-t mu" style="margin:0 0 8px">Aplikacja sama sprawdza aktualizacje przy otwarciu i pokazuje, co się zmieniło.</p><div class="row"><button class="btn sec grow" data-act="checkupd">Sprawdź aktualizację</button><button class="btn sec grow" data-act="history">Historia zmian</button></div></div>
  <div class="card"><h2>Instalacja na telefonie</h2><p class="sm-t" style="margin:0">W Chrome: menu ⋮ → „Zainstaluj aplikację” (lub „Dodaj do ekranu głównego”). Potem ikona będzie jak zwykła aplikacja.</p></div>
  <div class="card"><h2>O danych</h2><p class="xs mu" style="margin:0">Wartości odżywcze to typowe wartości z tabel (na 100 g) – produkty różnią się markami i sposobem przygotowania, więc traktuj je jako szacunek. Aplikacja nie zastępuje lekarza ani dietetyka. Skan kodów i wyszukiwanie online korzystają z Open Food Facts (dane społeczności).</p>
    <button class="btn rd sm" style="margin-top:12px" data-act="wipe">Usuń wszystkie dane</button></div>`;
};
ACT.gsave = async () => {
  S.settings.key = $("#gkey").value.trim(); S.settings.model = ($("#gmodel").value.trim() || DEFAULT_MODEL); save();
  if (!S.settings.key) { render(); return; }
  $("#gtest").innerHTML = `<p><span class="spin"></span> Sprawdzam klucz…</p>`;
  try { await gemini([{ text:'Odpowiedz JSON: {"ok":true}' }]); render(); toast("Klucz działa ✔"); }
  catch (e) { $("#gtest").innerHTML = `<div class="err" style="margin-top:8px">${aiError(e)}</div>`; }
};
ACT.gdel = () => { S.settings.key = ""; save(); render(); };
ACT.export = () => {
  const d = JSON.parse(JSON.stringify(S)); d.settings.key = ""; d.ui = {};
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(d)], { type:"application/json" }));
  a.download = "kalorie-i-forma-kopia-" + today() + ".json"; document.body.appendChild(a); a.click(); a.remove(); toast("Kopia zapisana w Pobranych");
};
IN.import = t => {
  const f = t.files && t.files[0]; if (!f) return; const r = new FileReader();
  r.onload = () => { try { const j = JSON.parse(r.result); if (!j.v || !("log" in j)) throw 0; const key = S.settings.key;
    S = Object.assign(defaults(), j); S.settings = Object.assign(defaults().settings, j.settings || {}, { key }); S.ui = { tab:"ust", date:today() }; save(); render(); toast("Wczytano kopię"); }
    catch (e) { toast("To nie jest plik kopii tej aplikacji"); } };
  r.readAsText(f);
};
ACT.wipe = () => askConfirm("Usunąć WSZYSTKIE dane z tej aplikacji (dziennik, wagę, ustawienia)? Tego nie da się cofnąć.", () => { localStorage.removeItem(KEY); S = load(); render(); }, "Usuń wszystko");

/* ================= AKTUALIZACJE ================= */
async function checkUpdate(manual){
  try {
    const r = await fetch("version.json?t=" + Date.now(), { cache:"no-store" }), j = await r.json();
    if (!j.v || j.v === APP_VERSION) { if (manual) toast("Masz najnowszą wersję (" + APP_VERSION + ")"); return; }
    if (window.modalLocked || $("#modal").classList.contains("on")) { if (manual) toast("Zamknij okno i spróbuj ponownie"); return; }
    if (sessionStorage.getItem("kf_reload") === j.v) return; // ochrona przed pętlą przeładowań
    sessionStorage.setItem("kf_reload", j.v);
    toast("Aktualizuję do wersji " + j.v + "…");
    if ("serviceWorker" in navigator) { const g = await navigator.serviceWorker.getRegistration(); if (g) await g.update(); }
    if ("caches" in window) { const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k))); }
    setTimeout(() => location.reload(), 900);
  } catch (e) { if (manual) toast("Brak internetu – nie sprawdzę aktualizacji"); }
}
function showWhatsNew(all){
  const seen = S.seenVer || "1.0", list = [];
  for (const c of CHANGELOG) { if (!all && c.v === seen) break; list.push(c); }
  if (!list.length) return;
  openModal(`<h2>${all ? "Historia zmian" : "🆕 Co nowego"}</h2>${list.map(c => `<h3>Wersja ${c.v} · ${prettyD(c.d)}</h3><ul class="sm-t" style="padding-left:18px;margin:4px 0">${c.z.map(t => `<li>${esc(t)}</li>`).join("")}</ul>`).join("")}<button class="btn full" style="margin-top:14px" data-act="closemodal">OK</button>`);
  S.seenVer = APP_VERSION; save();
}
ACT.checkupd = () => checkUpdate(true);
ACT.history = () => showWhatsNew(true);
document.addEventListener("visibilitychange", () => { if (!document.hidden) checkUpdate(false); });
setInterval(() => checkUpdate(false), 30 * 60 * 1000);

render();
if (S.profile) { if (S.seenVer !== APP_VERSION) showWhatsNew(false); checkUpdate(false); }
