/* NMS Galactic Map -- Rare pets finder (built 2026-12-05, ships Fri 2026-12-11).
   Pet list and photos come from Xenodex (xenodexnomanssky.fun, by Belchior and the NMS Coordinate Exchange
   community), used with Belchior's permission. Pictures are our own cleaned copies in /pets/{id}.webp.
   Data: /rare-pets.json = {v:"date", p:[[id,name,type,hex12 or "",galaxy index,planet name,added,hasPhoto],...],
   new:[ids added in the last list update; drives the "N new" chip, hidden when empty]}
   Adds a "Rare pets" pill after Warp FX and a popup in the same box style as Favourites.
   All text is English and goes through NMS_T / lang.js, so it is translated from the lang packs. */
(function(){
  "use strict";
  var XEN = "https://xenodexnomanssky.fun/", SUBMIT = false;
  var TYPES = ["Tropical","Fire","Radioactive","Toxic","Anomalous","Desert","Frost","Mechanical"];
  var DATA = null, LOAD = null, ALL = [], NOADDR = 0, shown = 3, open = {};
  var btn, pop, body, onlyNew = false;

  function T(s, v){ return typeof window.NMS_T === "function" ? window.NMS_T(s, v) : String(s).replace(/\{(\w+)\}/g, function(m, k){ return v && v[k] != null ? v[k] : m; }); }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }

  var css = document.createElement("style");
  css.textContent =
    "#rpPop{position:fixed;z-index:36;width:310px;padding:11px 13px;top:calc(var(--top-h,60px) + 8px);right:10px;display:none;max-height:70vh;overflow-y:auto;overflow-x:hidden;zoom:var(--ui-zoom,1)}" +
    "#rpPop.show{display:block}" +
    "#rpPop>div:first-child{cursor:grab;touch-action:none}" +
    "#rpPop.docked{left:8px!important;right:8px!important;width:auto!important;top:calc(var(--top-h,60px) + 8px)!important;bottom:auto!important;max-height:calc(100dvh - var(--top-h,60px) - 16px)!important}" +
    "#rpPop #rpQ{width:100%;box-sizing:border-box;margin-bottom:8px;background:#06111a;color:var(--text);border:1px solid var(--border-soft);border-radius:4px;padding:8px;font:inherit;font-size:16px;min-height:40px}" +
    "#rpPop .rpf{display:grid;grid-template-columns:1fr 1fr;gap:8px}" +
    "#rpPop .rpf label{display:block;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--text-dim);margin-bottom:3px}" +
    "#rpPop .rpf select{width:100%;background:#06111a;color:var(--text);border:1px solid var(--border-soft);border-radius:4px;padding:7px 8px;font:inherit;font-size:13px}" +
    "#rpPop .rpn{color:var(--text-dim);font-size:12px;line-height:1.4;margin:8px 0 2px}" +
    "#rpPop .rpnew{background:transparent;border:1px solid var(--gold,#ffb300);color:var(--gold,#ffb300);font:600 13px Rajdhani,Arial,sans-serif;letter-spacing:.06em;border-radius:3px;padding:0 10px;min-height:36px;margin-left:6px;cursor:pointer}" +
    "#rpPop .rpnew.on{background:var(--gold,#ffb300);color:#06111a}" +
    "#rpPop .rpres{border-top:1px solid var(--border-soft);padding:9px 0}" +
    "#rpPop .rppn{color:var(--gold,#ffb300);font:600 14px Orbitron,Arial,sans-serif;letter-spacing:.05em}" +
    "#rpPop .rpmeta{color:var(--text-dim);font-size:12.5px;margin-top:2px}" +
    "#rpPop .rpcard{display:grid;grid-template-columns:1fr 40%;gap:6px 10px;margin-top:6px}" +
    "#rpPop .rpcard.np{grid-template-columns:1fr}" +
    "#rpPop .rpcard h3{margin:0;font:700 19px Orbitron,Arial,sans-serif;letter-spacing:.06em;color:#e8f4f8;text-transform:uppercase;line-height:1.1;overflow-wrap:anywhere}" +
    "#rpPop .rpkv{margin-top:8px;font-size:14px;line-height:1.5}#rpPop .rpkv b{color:var(--gold,#ffb300);font-weight:600}" +
    "#rpPop .rpph{grid-column:2;grid-row:1/3;align-self:start;text-align:right}" +
    "#rpPop .rpph img{width:100%;max-height:150px;object-fit:contain;display:block}#rpPop .rpph button{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in}" +
    "#rpPop .rpph div{font-size:11px;color:var(--text-dim);margin-top:2px}" +
    "#rpPop .rpbtns{grid-column:1/-1;display:flex;gap:8px;flex-wrap:wrap}" +
    "#rpPop .rpb{background:transparent;border:1px solid var(--border);color:var(--cyan);font:700 10.5px Orbitron,Arial,sans-serif;letter-spacing:.06em;text-transform:uppercase;padding:9px 8px;border-radius:3px;text-align:center;text-decoration:none;display:inline-block;cursor:pointer;min-height:36px}" +
    "#rpPop .rpb.gold{border-color:var(--gold,#ffb300);color:var(--gold,#ffb300)}" +
    "#rpPop .rpb.sec{border-color:var(--border-soft);color:var(--text-dim);font:600 12px Rajdhani,Arial,sans-serif;letter-spacing:.06em;text-transform:none}" +
    "#rpPop .rpgl{display:flex;gap:2px;margin:7px 0 3px}" +
    "#rpPop .rpgl img{width:calc((100% - 22px)/12);max-width:26px;aspect-ratio:1;filter:saturate(.8) brightness(.88)}" +
    "#rpPop .rphex{font:12px Orbitron,Arial,sans-serif;letter-spacing:.12em;color:var(--cyan)}" +
    "#rpPop .rppet{display:flex;justify-content:space-between;gap:8px;align-items:center;padding:6px 0 6px 8px;border-left:2px solid var(--border-soft);font-size:13.5px}" +
    "#rpPop .rppet img{width:44px;height:44px;object-fit:contain;flex:none;margin-right:8px}" +
    "#rpPop .rppet span{display:flex;align-items:center;flex:1}" +
    "#rpPop .rppet a{color:var(--cyan);font-size:12px;white-space:nowrap;padding:8px 2px;text-decoration:underline}" +
    "#rpPop .rpmore{width:100%;margin-top:8px}" +
    "#rpPop .rpcr{color:var(--text-dim);font-size:12px;line-height:1.45;margin-top:10px;padding-top:8px;border-top:1px solid var(--border-soft);text-align:center}" +
    "#rpPop .rpcr a{color:var(--cyan);text-decoration:underline;padding:6px 2px;display:inline-block}" +
    "#rpPop .rpempty{color:var(--text-dim);padding:12px 0;text-align:center}";
  document.head.appendChild(css);

  function load(){
    return LOAD || (LOAD = fetch("/rare-pets.json").then(function(r){ return r.ok ? r.json() : null; }).then(function(d){
      if(!d || !d.p) throw 0;
      DATA = d; window.NMSPetData = function(){ return DATA; }; var groups = {}; ALL = []; NOADDR = 0;
      d.p.forEach(function(m){
        var p = {id:m[0], n:m[1], t:m[2], h:m[3], g:m[4], pl:m[5], a:m[6], ph:m[7]};
        if(!p.h){ NOADDR++; return; }
        var k = p.g + "|" + p.h, g = groups[k];
        if(!g){ g = groups[k] = {g:p.g, h:p.h, pets:[], planet:"", added:""}; ALL.push(g); }
        g.pets.push(p);
        if(p.pl && !g.planet) g.planet = p.pl;
        if(p.a > g.added) g.added = p.a;
      });
      ALL.sort(function(a, b){ return b.pets.length - a.pets.length || (b.added > a.added ? 1 : b.added < a.added ? -1 : 0); });
      return d;
    }).catch(function(){ LOAD = null; return null; }));
  }

  window.NMSPetLoad = function(){ return load(); };
  function galName(i){ try{ return (GALAXIES[i] && (GALAXIES[i].name || GALAXIES[i])) || ("Galaxy " + (i + 1)); }catch(e){ return "Galaxy " + (i + 1); } }
  function glyphs(h){
    return h.split("").map(function(c){ return '<img alt="' + c + '" src="' + (typeof glyphSrc === "function" ? glyphSrc(c) : "") + '">'; }).join("");
  }

  function build(){
    pop = document.createElement("div");
    pop.id = "rpPop"; pop.className = "box fold"; pop.setAttribute("role", "dialog"); pop.setAttribute("aria-label", "Rare pets");
    pop.innerHTML =
      '<div style="display:flex;align-items:center;gap:6px;margin-bottom:8px"><div class="kicker fhead" style="flex:1">Rare pets</div>' +
      '<button class="btn popX" id="rpClose" type="button" title="Close this popup." style="flex:none;padding:2px 9px;font-size:13px;line-height:1.2">&times;</button></div>' +
      '<input type="search" id="rpQ" autocomplete="off" spellcheck="false" enterkeyhint="search">' +
      '<div id="rpBody"></div>';
    document.body.appendChild(pop);
    body = pop.querySelector("#rpBody");
    /* draggable by its header like every other box (shared makeDraggable); a plain tap or the X still work */
    if(typeof makeDraggable === "function") makeDraggable(pop, pop.firstElementChild);
    pop.querySelector("#rpClose").addEventListener("click", function(e){ e.stopPropagation(); close(); });
    pop.addEventListener("click", onClick);
    pop.querySelector("#rpQ").addEventListener("input", function(){ shown = 3; render(); });
    pop.addEventListener("change", function(e){ if(e.target.closest(".rpf")){ shown = 3; render(); } });
  }

  function selVals(){
    var t = body.querySelector("#rpT"), g = body.querySelector("#rpG");
    return {t: t ? t.value : "", g: g ? g.value : ""};
  }

  function low(s){ return String(s || "").toLowerCase().replace(/\s+/g, " ").trim(); }
  /* "new" = ids added in the last list update (rare-pets.json "new": [id,...]) */
  function newSet(){ var o = {}; ((DATA && DATA["new"]) || []).forEach(function(id){ o[id] = 1; }); return o; }
  function onlyNewIn(list, nw){
    var out = [];
    list.forEach(function(x){
      var m = x.pets.filter(function(p){ return nw[p.id]; });
      if(m.length) out.push({g:x.g, h:x.h, planet:x.planet, added:x.added, pets:m});
    });
    return out;
  }

  /* name search: a planet-name hit keeps every pet there, a pet-name hit keeps only the matching pets */
  function search(q){
    if(!q) return ALL;
    var out = [];
    ALL.forEach(function(x){
      if(low(x.planet).indexOf(q) > -1){ out.push(x); return; }
      var m = x.pets.filter(function(p){ return low(p.n).indexOf(q) > -1; });
      if(m.length) out.push({g:x.g, h:x.h, planet:x.planet, added:x.added, pets:m});
    });
    return out;
  }

  function render(){
    var qEl = pop.querySelector("#rpQ"), qLabel = T("Pet or planet name");
    qEl.placeholder = qLabel; qEl.setAttribute("aria-label", qLabel);
    if(!DATA){ body.innerHTML = '<div class="rpempty">' + esc(T("Loading rare pets...")) + "</div>"; return; }
    var cur = selVals(), t = cur.t, g = cur.g;
    var found = search(low(qEl.value));
    var nw = newSet();
    var nNew = onlyNewIn(found, nw).reduce(function(n, x){ return g === "" || x.g === +g ? n + x.pets.filter(function(p){ return t === "" || p.t === t; }).length : n; }, 0);
    if(onlyNew) found = onlyNewIn(found, nw);
    var tc = {}; found.forEach(function(x){ if(g === "" || x.g === +g) x.pets.forEach(function(p){ tc[p.t] = 1; }); });
    var gc = {}; found.forEach(function(x){ if(t === "" || x.pets.some(function(p){ return p.t === t; })) gc[x.g] = (gc[x.g] || 0) + 1; });
    var rows = found.filter(function(x){ return (g === "" || x.g === +g) && (t === "" || x.pets.some(function(p){ return p.t === t; })); });
    var np = rows.reduce(function(n, x){ return n + (t === "" ? x.pets.length : x.pets.filter(function(p){ return p.t === t; }).length); }, 0);
    if(g !== "" && !gc[+g]) gc[+g] = 0;
    var typeOpts = '<option value="">' + esc(T("All types")) + "</option>" + TYPES.filter(function(k){ return tc[k] || k === t; }).map(function(k){ return '<option value="' + k + '"' + (k === t ? " selected" : "") + ">" + esc(T(k)) + "</option>"; }).join("");
    var galOpts = '<option value="">' + esc(T("All galaxies")) + "</option>" + Object.keys(gc).map(Number).sort(function(a, b){ return gc[b] - gc[a] || a - b; }).map(function(i){ return '<option value="' + i + '"' + (String(i) === g ? " selected" : "") + ' translate="no">' + esc(galName(i)) + " (" + gc[i] + ")</option>"; }).join("");
    var xl = XEN + "?tab=pets&ref=nmshub-map&id=";
    var list = rows.slice(0, shown).map(function(x){
      var k = x.g + "|" + x.h, isOpen = !!open[k];
      var pets = t === "" ? x.pets : x.pets.filter(function(p){ return p.t === t; });
      var n = pets.length, p0 = pets[0];
      var pi = parseInt(x.h.charAt(0), 16);
      var name = x.planet || T("Planet {n}", {n: pi});
      var nm0 = p0.n || T("Unnamed pet");
      var date = ""; if(p0.a){ try{ date = typeof NMS_DATE === "function" ? NMS_DATE(new Date(p0.a), {year:"numeric", month:"short", day:"numeric"}) : p0.a; }catch(e){ date = p0.a; } }
      var photo = p0.ph ? '<div class="rpph"><button type="button" data-pid="' + p0.id + '" aria-label="' + esc(T("Enlarge photo of {name}", {name: nm0})) + '"><img loading="lazy" src="/pets/' + p0.id + '.webp" alt="' + esc(nm0 + ", " + T(p0.t)) + '" onerror="this.closest(\'.rpcard\').classList.add(\'np\');this.closest(\'.rpph\').remove()"></button><div>' + esc(T("Photo: Xenodex")) + " · " + esc(T("Tap to enlarge")) + "</div></div>" : "";
      var more = pets.length > 1 ? pets.map(function(p){
        var nm = p.n || T("Unnamed pet");
        return '<div class="rppet"><span>' + (p.ph ? '<img loading="lazy" src="/pets/' + p.id + '.webp" alt="' + esc(nm + ", " + T(p.t)) + '">' : "") + '<i translate="no" style="font-style:normal">' + esc(nm) + '</i> <small style="margin-left:6px;color:var(--text-dim)">' + esc(T(p.t)) + '</small></span><a data-ev="xenodex/pet" href="' + xl + p.id + '" target="_blank" rel="noopener">' + esc(T("Xenodex")) + "</a></div>";
      }).join("") : "";
      return '<div class="rpres"><div class="rppn" translate="no">' + esc(name) + '</div><div class="rpmeta"><span translate="no">' + esc(galName(x.g)) + "</span> · <span>SSS</span> · <span>" + esc(n === 1 ? T("1 pet here") : T("{n} pets here", {n: n})) + "</span></div>" +
        '<div class="rpcard' + (p0.ph ? "" : " np") + '"><div><h3 translate="no">' + esc(nm0) + '</h3><div class="rpkv"><span>' + esc(T("Class")) + "</span> <b>SSS</b><br><span>" + esc(T("Type")) + "</span> <b>" + esc(T(p0.t)) + "</b>" + (date ? "<br><span>" + esc(T("Added")) + "</span> " + esc(date) : "") + "</div></div>" + photo +
        '<div class="rpbtns"><a class="rpb gold" data-ev="rarepets/show-on-map" href="' + esc(location.pathname) + "?arrival=1&amp;enter=1&amp;addr=" + x.h + "&amp;galaxy=" + x.g + '">' + esc(T("Show on map")) + '</a><a class="rpb" data-ev="xenodex/pet" href="' + xl + p0.id + '" target="_blank" rel="noopener">' + esc(T("Open on Xenodex")) + "</a></div></div>" +
        '<div class="rpgl" translate="no">' + glyphs(x.h) + '</div><div class="rphex" translate="no">' + x.h + "</div>" +
        (n > 1 ? '<button class="rpb sec" type="button" style="margin-top:7px" data-k="' + k + '">' + esc(isOpen ? T("Hide pets") : T("{n} pets here", {n: n})) + (isOpen ? " ▴" : " ▾") + "</button>" + (isOpen ? '<div style="margin-top:6px">' + more + "</div>" : "") : "") + "</div>";
    }).join("");
    var moreBtn = rows.length > 3 ? '<button class="rpb sec rpmore" type="button" id="rpMore" data-all="' + rows.length + '">' + esc(shown >= rows.length ? T("Show fewer") : T("Show {n} more", {n: Math.min(10, rows.length - shown)})) + "</button>" : "";
    body.innerHTML =
      '<div class="rpf"><div><label for="rpT">' + esc(T("Type")) + '</label><select id="rpT">' + typeOpts + '</select></div>' +
      '<div><label for="rpG">' + esc(T("Galaxy")) + '</label><select id="rpG">' + galOpts + "</select></div></div>" +
      '<div class="rpn">' + esc(T("{n} places · {m} pets", {n: rows.length, m: np})) + " · " + esc(T("Class")) + " SSS" +
      (nNew || onlyNew ? ' <button type="button" class="rpnew' + (onlyNew ? " on" : "") + '" id="rpNew" aria-pressed="' + onlyNew + '">' + esc(T("{n} new", {n: nNew})) + (onlyNew ? " ✕" : "") + "</button>" : "") + "</div>" +
      '<div class="rpn">' + esc(T("Show on map reloads the map at that system. Dial the glyphs in game to land there.")) + "</div>" +
      (list || '<div class="rpempty">' + esc(T("No pets match these filters.")) + "</div>") + moreBtn +
      '<div class="rpn">' + esc(T("{n} more pets have no known address yet.", {n: NOADDR})) + "</div>" +
      '<div class="rpcr"><span>' + esc(T("Pets and photos from Xenodex (Belchior and the NMS Coordinate Exchange community).")) + "</span><br>" +
      "<span>" + esc(T("Pet list last updated: {date}", {date: (function(){ try{ return typeof NMS_DATE === "function" ? NMS_DATE(new Date(DATA.v), {year:"numeric", month:"short", day:"numeric"}) : DATA.v; }catch(e){ return DATA.v; } })()})) + '</span><br><a data-ev="xenodex/browse" href="' + XEN + '?tab=pets&ref=nmshub-map" target="_blank" rel="noopener">' + esc(T("Browse all pets on Xenodex")) + "</a>" +
      (SUBMIT ? ' · <a data-ev="xenodex/submit" href="' + XEN + '?ref=nmshub-map" target="_blank" rel="noopener">' + esc(T("Submit a pet to Xenodex")) + "</a>" : "") + "<br><span>" + esc(T("Opens in a new page")) + "</span></div>";
    if(typeof clampPopoverTop === "function") clampPopoverTop(pop);
  }

  function onClick(e){
    var b = e.target.closest("[data-k]");
    if(b){ open[b.dataset.k] = !open[b.dataset.k]; render(); return; }
    if(e.target.id === "rpNew"){ e.stopPropagation(); onlyNew = !onlyNew; shown = 3; render(); return; }
    if(e.target.id === "rpMore"){ var tot = +e.target.dataset.all; shown = shown >= tot ? 3 : Math.min(tot, shown + 10); render(); }
  }

  function position(){
    var r = btn.getBoundingClientRect(), pw = pop.offsetWidth || 310;
    pop.style.position = "fixed";
    pop.style.left = Math.min(window.innerWidth - pw - 8, Math.max(8, r.left)) + "px"; pop.style.right = "auto";
    pop.style.top = (r.bottom + 8) + "px"; pop.style.bottom = "auto";
    if(typeof clampPopoverTop === "function") clampPopoverTop(pop);
  }
  /* phones (More panel layout, button hidden once More closes): dock full width under the top block */
  function placePop(){
    if(window.innerWidth <= 700 || !btn.offsetWidth){ pop.classList.add("docked"); if(window.autoHideControls) window.autoHideControls(false); pop.style.removeProperty("left"); pop.style.removeProperty("top"); }
    else { pop.classList.remove("docked"); if(pop.dataset.userMoved !== "1") position(); }
  }
  function openPop(){
    if(!pop) build();
    pop.classList.add("show"); btn.classList.add("on");
    placePop();
    render();
    load().then(function(){ if(pop.classList.contains("show")){ render(); placePop(); } });
  }
  function close(){ if(pop){ pop.classList.remove("show"); } btn.classList.remove("on"); }

  function init(){
    var warp = document.getElementById("bWarpToggle");
    if(!warp) return;
    btn = document.getElementById("bRarePets");
    if(!btn){ btn = document.createElement("button");
    btn.className = "btn beveled"; btn.id = "bRarePets"; btn.type = "button"; btn.style.animationDelay = "-4s";
    btn.title = "Find rare pets by type and galaxy, with photos. Pet list and photos from Xenodex.";
    btn.innerHTML = '<img class="ci" src="crystal/ci-pet.webp?v=20261211" alt="'+T("Rare pets")+'" width="20" height="20"> Rare pets';
    warp.parentNode.insertBefore(btn, warp.nextSibling); }
    btn.addEventListener("click", function(e){ e.stopPropagation(); (pop && pop.classList.contains("show")) ? close() : openPop(); });
    document.addEventListener("click", function(e){
      if(pop && pop.classList.contains("show") && document.contains(e.target) && !e.target.closest("#rpLbBack") && !pop.contains(e.target) && e.target !== btn && !btn.contains(e.target) && !(typeof isToolbarToggle === "function" && isToolbarToggle(e.target))) close();
    });
    document.addEventListener("nms-lang", function(){ if(pop && pop.classList.contains("show")) render(); });
    window.closeRarePetsPop = close;
    /* 2026-12-18: the Hub Dialer "Find a pet" link opens the Map with ?pets=1, which opens this finder */
    try{ if(new URLSearchParams(location.search).get("pets") === "1") setTimeout(function(){ if(!(pop && pop.classList.contains("show"))) openPop(); }, 2500); }catch(e){}
  }
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();

/* ---- 2026-12-11: pet row on the planet panel, planet chips on the system panel, paw on planet labels, photo enlarge ----
   Pet belongs to the planet its first glyph points at (same address apart from the first digit).
   Overrides NMSRarePets.panel (rarepets.js keeps the older strip() used by the hover card). */
(function(){
  "use strict";
  var XEN = "https://xenodexnomanssky.fun/", OPEN = {}, MEMO = {}, CUR = null, lbEl = null, lbBack = null;
  var CRED = "Pets and photos from Xenodex (Belchior and the NMS Coordinate Exchange community).";
  function T(s, v){ return typeof window.NMS_T === "function" ? window.NMS_T(s, v) : String(s).replace(/\{(\w+)\}/g, function(m, k){ return v && v[k] != null ? v[k] : m; }); }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
  function data(){ return typeof window.NMSPetData === "function" ? window.NMSPetData() : null; }
  function toPet(m){ return {id:m[0], n:m[1], t:m[2], h:m[3], g:m[4], pl:m[5], a:m[6], ph:m[7]}; }
  function petsAt(s, idx){
    var d = data(); if(!d || !s || !s.address) return [];
    var k = s.galaxy + "|" + s.address + "|" + idx;
    if(MEMO[k]) return MEMO[k];
    var rest = String(s.address).slice(1).toUpperCase(), out = [];
    d.p.forEach(function(m){
      if(m[3] && m[4] === s.galaxy && String(m[3]).slice(1).toUpperCase() === rest && (idx == null || parseInt(String(m[3]).charAt(0), 16) === idx)) out.push(toPet(m));
    });
    return (MEMO[k] = out);
  }
  function byId(id){ var d = data(); if(!d) return null; for(var i = 0; i < d.p.length; i++) if(d.p[i][0] === id) return toPet(d.p[i]); return null; }
  function icon(){ var i = document.createElement("img"); i.className = "ci stIc"; i.src = "crystal/ci-pet.webp?v=20261211"; i.alt = T("Rare pets here"); i.width = 14; i.height = 14; return i; }

  var css = document.createElement("style");
  css.textContent =
    "#pPet .rppTitle{font:700 11px Orbitron,Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--gold,#ffb300);display:flex;align-items:center;gap:7px;min-height:28px}" +
    "#pPet .rppTitle img,#pPet .rppHead img{width:22px;height:22px;flex:none;filter:saturate(.8) brightness(.88)}" +
    "#pPet .rppChips{display:flex;flex-wrap:wrap;gap:8px;margin-top:2px}" +
    "#pPet .rppChip{display:flex;align-items:center;gap:6px;background:transparent;border:1px solid var(--border);color:var(--cyan);padding:0 12px;min-height:44px;font:inherit;font-size:14px;cursor:pointer;border-radius:3px}" +
    "#pPet .rppChip img{width:18px;height:18px;filter:saturate(.8) brightness(.88)}#pPet .rppChip small{color:var(--text-dim);font-size:12px}" +
    "#pPet .rppHint{color:var(--text-dim);font-size:12px;margin-top:5px}" +
    "#pPet .rppRow{border:1px solid var(--border-soft);border-top:1px solid var(--gold,#ffb300);background:rgba(8,18,28,.6)}" +
    "#pPet .rppHead{display:flex;align-items:center;gap:8px;width:100%;min-height:44px;padding:6px 10px;background:transparent;border:0;color:var(--text);font:inherit;text-align:left;cursor:pointer}" +
    "#pPet .rppHead b{font:700 11.5px Orbitron,Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--gold,#ffb300);flex:1}" +
    "#pPet .rppHead small{color:var(--text-dim);font-size:12.5px}#pPet .rppHead i{font-style:normal;color:var(--cyan)}" +
    "#pPet .rppBody{padding:0 10px 10px}" +
    "#pPet .rppMini{border-left:2px solid var(--border-soft);margin-top:6px;padding-left:8px}" +
    "#pPet .rppMiniHead{display:flex;align-items:center;gap:8px;width:100%;min-height:48px;background:transparent;border:0;color:var(--text);font:inherit;font-size:14px;text-align:left;cursor:pointer;padding:2px 0}" +
    "#pPet .rppMiniHead img{width:44px;height:44px;object-fit:cover;flex:none}#pPet .rppMiniHead span{flex:1}#pPet .rppMiniHead small{color:var(--text-dim);margin-left:4px}#pPet .rppMiniHead i{font-style:normal;color:var(--cyan)}" +
    "#pPet .rppCard{display:grid;grid-template-columns:1fr 40%;gap:4px 10px;margin:6px 0 2px}#pPet .rppCard.np{grid-template-columns:1fr}" +
    "#pPet .rppCard h3{margin:0;font:700 17px Orbitron,Arial,sans-serif;letter-spacing:.06em;color:#e8f4f8;text-transform:uppercase;line-height:1.15;overflow-wrap:anywhere}" +
    "#pPet .rppKv{margin-top:6px;font-size:13.5px;line-height:1.5;color:var(--text)}#pPet .rppKv b{color:var(--gold,#ffb300);font-weight:600}" +
    "#pPet .rppPh{grid-column:2;grid-row:1/3;align-self:start;text-align:right}" +
    "#pPet .rppPh button,.rpph [data-pid]{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in}" +
    "#pPet .rppPh img{width:100%;max-height:140px;object-fit:contain;display:block}" +
    "#pPet .rppCap{font-size:11px;color:var(--text-dim);margin-top:2px}" +
    "#pPet .rppBtns{grid-column:1/-1;display:flex;gap:8px;flex-wrap:wrap}" +
    "#pPet .rppBtn,#rpLb .rppBtn{display:inline-block;background:transparent;border:1px solid var(--border);color:var(--cyan);font:700 10.5px Orbitron,Arial,sans-serif;letter-spacing:.06em;text-transform:uppercase;padding:0 10px;min-height:44px;line-height:42px;border-radius:3px;text-decoration:none;cursor:pointer}" +
    "#pPet .rppBtn.gold,#rpLb .rppBtn.gold{border-color:var(--gold,#ffb300);color:var(--gold,#ffb300)}" +
    "#pPet .rppCr{color:var(--text-dim);font-size:11px;line-height:1.4;margin-top:8px}" +
    "#rpLbBack{position:fixed;inset:0;z-index:2000;background:rgba(2,6,10,.94);display:none;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:14px}" +
    "#rpLbBack.show{display:flex}#rpLb{width:100%;max-width:640px;text-align:center}" +
    "#rpLb h3{font:700 20px Orbitron,Arial,sans-serif;letter-spacing:.06em;color:#e8f4f8;text-transform:uppercase;margin-bottom:8px;overflow-wrap:anywhere}" +
    "#rpLb img{width:100%;max-height:62vh;object-fit:contain;display:block}" +
    "#rpLb p{color:var(--text-dim);font-size:13px;line-height:1.4;margin:8px 0 12px}" +
    "#rpLb .rppBtns{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}" +
    ".lbl.bx.pet{border-color:#ffb300;box-shadow:0 0 0 1px #ffb300}.lbl.bx.pet small{color:#ffb300;display:flex;align-items:center;gap:4px}.lbl.bx.pet small img{width:14px;height:14px}" +
    ".rpph [data-pid]{cursor:zoom-in}";
  document.head.appendChild(css);

  function card(p){
    var photo = p.ph ? '<div class="rppPh"><button type="button" data-pid="' + p.id + '" aria-label="' + esc(T("Enlarge photo of {name}", {name: p.n || T("Unnamed pet")})) + '"><img loading="lazy" src="/pets/' + p.id + '.webp" alt="' + esc((p.n || T("Unnamed pet")) + ", " + T(p.t)) + '" onerror="this.closest(\'.rppCard\').classList.add(\'np\');this.closest(\'.rppPh\').remove()"></button><div class="rppCap">' + esc(T("Photo: Xenodex")) + " · " + esc(T("Tap to enlarge")) + "</div></div>" : "";
    var date = p.a || "";
    return '<div class="rppCard' + (p.ph ? "" : " np") + '"><div><h3 translate="no">' + esc(p.n || T("Unnamed pet")) + '</h3><div class="rppKv"><span>' + esc(T("Class")) + "</span> <b>SSS</b><br><span>" + esc(T("Type")) + "</span> <b>" + esc(T(p.t)) + "</b>" + (date ? "<br><span>" + esc(T("Added")) + "</span> " + esc(date) : "") + "</div></div>" + photo +
      '<div class="rppBtns"><a class="rppBtn" data-ev="xenodex/pet" href="' + XEN + "?tab=pets&amp;ref=nmshub-map&amp;id=" + p.id + '" target="_blank" rel="noopener">' + esc(T("Open on Xenodex")) + "</a></div></div>";
  }
  function key(s, idx){ return s.galaxy + "|" + s.address + "|" + idx; }

  function render(){
    var el = document.getElementById("pPet"); if(!el || !CUR) return;
    var s = CUR.s, idx = CUR.idx, html = "";
    if(idx == null){
      var pets = petsAt(s, null); if(!pets.length){ el.hidden = true; el.textContent = ""; return; }
      var per = {}; pets.forEach(function(p){ var i = parseInt(String(p.h).charAt(0), 16); (per[i] = per[i] || []).push(p); });
      html = '<div class="rppTitle"><img src="crystal/ci-pet.webp?v=20261211" alt="' + esc(T("Rare pets here")) + '">' + esc(T("Rare pets in this system")) + '</div><div class="rppChips">' +
        Object.keys(per).map(Number).sort(function(a, b){ return a - b; }).map(function(i){
          var b = typeof bodyByIndex === "function" ? bodyByIndex(s, i) : null, nm = (b && b.name) || T("Planet {n}", {n: i}), n = per[i].length;
          return '<button type="button" class="rppChip" data-i="' + i + '"><img src="crystal/ci-pet.webp?v=20261211" alt="' + esc(T("Rare pets here")) + '"><span translate="no">' + esc(nm) + "</span><small>" + esc(n === 1 ? T("1 pet") : T("{n} pets", {n: n})) + "</small></button>";
        }).join("") + '</div><div class="rppHint">' + esc(T("Tap a name to fly to that planet.")) + "</div>";
    } else {
      var ps = petsAt(s, idx); if(!ps.length){ el.hidden = true; el.textContent = ""; return; }
      var k = key(s, idx), op = !!OPEN[k], one = ps.length === 1;
      html = '<div class="rppRow"><button type="button" class="rppHead" data-k="' + k + '" aria-expanded="' + op + '"><img src="crystal/ci-pet.webp?v=20261211" alt="' + esc(T("Rare pets here")) + '"><b>' + esc(one ? T("Rare pet here") : T("Rare pets here")) + "</b><small>" +
        (one ? '<span translate="no">' + esc(ps[0].n || T("Unnamed pet")) + "</span> · " + esc(T(ps[0].t)) : esc(T("{n} on this planet", {n: ps.length}))) + "</small><i>" + (op ? "▴" : "▾") + "</i></button>";
      if(op){
        html += '<div class="rppBody">' + (one ? card(ps[0]) : ps.map(function(p){
          var mo = !!OPEN[k + "|" + p.id];
          return '<div class="rppMini"><button type="button" class="rppMiniHead" data-m="' + k + "|" + p.id + '" aria-expanded="' + mo + '">' + (p.ph ? '<img loading="lazy" src="/pets/' + p.id + '.webp" alt="' + esc((p.n || T("Unnamed pet")) + ", " + T(p.t)) + '">' : "") + '<span><span translate="no">' + esc(p.n || T("Unnamed pet")) + "</span><small>" + esc(T(p.t)) + "</small></span><i>" + (mo ? "▴" : "▾") + "</i></button>" + (mo ? card(p) : "") + "</div>";
        }).join("")) + '<div class="rppCr">' + esc(T(CRED)) + "</div></div>";
      }
      html += "</div>";
    }
    el.innerHTML = html; el.hidden = false;
  }


  /* 2026-12-11: "Rare pets · Xenodex" fold at the bottom of the system panel, same style as the Almanac / Haven folds, so Xenodex is credited on every system (not only ones with pets) */
  var HEADK = "Rare pets · Xenodex", EMPTYK = "No rare pets listed in this system yet.";
  function foldInit(){
    if(document.getElementById("pPetHead")) return;
    var after = document.getElementById("pHavenBody"); if(!after || !after.parentNode) return;
    var head = document.createElement("div"); head.className = "lb panelFoldHead"; head.id = "pPetHead"; head.setAttribute("role", "button"); head.tabIndex = 0;
    head.setAttribute("aria-expanded", "false"); head.setAttribute("aria-controls", "pPetBody"); head.textContent = "▸ " + T(HEADK);
    var body = document.createElement("div"); body.id = "pPetBody"; body.style.cssText = "display:none;font-size:11px;line-height:1.5;color:var(--text-dim)";
    after.parentNode.insertBefore(head, after.nextSibling); after.parentNode.insertBefore(body, head.nextSibling);
    head.addEventListener("click", function(){ if(typeof togglePanelFold === "function") togglePanelFold("pPetHead", "pPetBody"); });
    head.addEventListener("keydown", function(e){ if(typeof panelFoldKey === "function") panelFoldKey(e, "pPetHead", "pPetBody"); });
  }
  function foldFill(s){
    var head = document.getElementById("pPetHead"), body = document.getElementById("pPetBody"); if(!head || !body) return;
    head.textContent = head.textContent.slice(0, 2) + T(HEADK);
    var pets = petsAt(s, null), lk = "display:inline-block;padding:6px 2px;color:var(--cyan);text-decoration:underline", html = "";
    if(pets.length){
      html = pets.map(function(p){
        var i = parseInt(String(p.h).charAt(0), 16), b = typeof bodyByIndex === "function" ? bodyByIndex(s, i) : null, pn = (b && b.name) || T("Planet {n}", {n: i});
        return '<div><span translate="no">' + esc(pn) + '</span> · <a translate="no" data-ev="xenodex/pet" style="' + lk + '" href="' + XEN + "?tab=pets&id=" + p.id + '&ref=nmshub-map" target="_blank" rel="noopener">' + esc((p.n || T("Unnamed pet")) + " (#" + p.id + ")") + "</a></div>";
      }).join("");
    } else html = "<div>" + esc(T(EMPTYK)) + "</div>";
    html += '<div style="opacity:.75;margin-top:4px">' + esc(T("Pets and photos: Xenodex")) + '</div><a data-ev="xenodex/browse" style="' + lk + '" href="' + XEN + '?tab=pets&ref=nmshub-map" target="_blank" rel="noopener">' + esc(T("Open on Xenodex")) + "</a>";
    body.innerHTML = html;
  }
  function panel(s, idx){
    var el = document.getElementById("pPet"); if(!el) return;
    CUR = {s: s, idx: idx}; el.hidden = true; el.textContent = "";
    if(idx == null){ foldInit(); if(typeof closePanelFold === "function" && document.getElementById("pPetHead")) closePanelFold("pPetHead", "pPetBody"); }
    if(typeof window.NMSPetLoad !== "function") return;
    window.NMSPetLoad().then(function(){
      if(typeof selected === "undefined" || !selected || selected.address !== s.address || selected.galaxy !== s.galaxy) return;
      if(!CUR || CUR.s !== s || CUR.idx !== idx) return;
      if(idx == null) foldFill(s);
      render();
    });
  }
  function hasPet(b){
    if(!b || typeof selected === "undefined" || !selected) return false;
    return petsAt(selected, b.index).length > 0;
  }
  function fly(i){
    var s = typeof selected !== "undefined" ? selected : null; if(!s || typeof bodyByIndex !== "function" || typeof showBody !== "function") return;
    var b = bodyByIndex(s, i); if(!b) return;
    OPEN[key(s, i)] = true;
    showBody(b, s);
    try{ if(b.almanac && b.almanac.p != null && typeof HLP !== "undefined") HLP = {sys: "0" + String(s.address).toUpperCase().slice(1), p: b.almanac.p, seen: true}; }catch(e){}
  }

  function closeLb(){ if(lbBack){ lbBack.classList.remove("show"); } }
  function openLb(id){
    var p = byId(id); if(!p) return;
    if(!lbBack){
      lbBack = document.createElement("div"); lbBack.id = "rpLbBack"; lbBack.setAttribute("role", "dialog"); lbBack.setAttribute("aria-modal", "true");
      lbBack.addEventListener("click", function(e){ if(e.target === lbBack || e.target.closest("[data-lbx]")) closeLb(); });
      document.body.appendChild(lbBack);
      document.addEventListener("keydown", function(e){ if(e.key === "Escape") closeLb(); });
    }
    var nm = p.n || T("Unnamed pet");
    lbBack.setAttribute("aria-label", nm);
    lbBack.innerHTML = '<div id="rpLb"><h3 translate="no">' + esc(nm) + '</h3><img src="/pets/' + p.id + '.webp" alt="' + esc(nm + ", " + T(p.t)) + '"><p>' + esc(T("Class")) + " SSS · " + esc(T(p.t)) + " · " + esc(T("Photo: Xenodex")) + "<br>" + esc(T(CRED)) + '</p><div class="rppBtns"><a class="rppBtn gold" data-ev="xenodex/pet" href="' + XEN + "?tab=pets&amp;ref=nmshub-map&amp;id=" + p.id + '" target="_blank" rel="noopener">' + esc(T("Open on Xenodex")) + '</a><button type="button" class="rppBtn" data-lbx="1">' + esc(T("Close")) + "</button></div></div>";
    lbBack.classList.add("show");
    var c = lbBack.querySelector("[data-lbx]"); if(c) c.focus();
  }

  document.addEventListener("click", function(e){
    var t = e.target; if(!t || !t.closest) return;
    var ph = t.closest("[data-pid]"); if(ph){ e.preventDefault(); e.stopPropagation(); openLb(+ph.getAttribute("data-pid")); return; }
    var pp = t.closest("#pPet"); if(!pp) return;
    var h = t.closest(".rppHead"); if(h){ var k = h.getAttribute("data-k"); OPEN[k] = !OPEN[k]; render(); return; }
    var m = t.closest(".rppMiniHead"); if(m){ var mk = m.getAttribute("data-m"); OPEN[mk] = !OPEN[mk]; render(); return; }
    var c = t.closest(".rppChip"); if(c){ fly(+c.getAttribute("data-i")); }
  }, true);
  document.addEventListener("nms-lang", function(){ render(); if(CUR && CUR.idx == null && document.getElementById("pPetHead")) foldFill(CUR.s); });

  var api = window.NMSRarePets = window.NMSRarePets || {};
  api.panel = panel; api.hasPet = hasPet; api.icon = icon;
  function warm(){ if(typeof window.NMSPetLoad === "function") window.NMSPetLoad().then(function(){ MEMO = {}; if(CUR) render(); }); }
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", function(){ setTimeout(warm, 1200); }); else setTimeout(warm, 1200);
})();
