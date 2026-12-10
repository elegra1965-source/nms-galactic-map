/* NMS Galactic Map -- NMS Almanac (nmsalmanac.com, by Borjomi / u/imurashka), 2026-10-23.
   Real game data for a system, from netlify/functions/almanac.mjs (key stays on the server).
   - Info panel fold "Real game data · NMS Almanac": loaded only when opened.
   - Entering a system's 3D view swaps procedural planet names for the real ones.
   - A traveller's own edit always wins over Almanac data.
   - Busy (500/hour key used up) -> "please try again later".
   All Almanac text is set with textContent. */
(function(){
  var MEM = {}, LS = "nms-alm-cache10", busyToastAt = 0; // cache5 (2026-11-14: discoverer); cache3 (2026-10-26): player-given names + station picture
  function lsGet(){ try { return JSON.parse(localStorage.getItem(LS) || "{}"); } catch(e){ return {}; } }
  function lsPut(k, v){
    try {
      var c = lsGet(); c[k] = { t: Date.now(), v: v };
      var ks = Object.keys(c); if(ks.length > 120){ ks.sort(function(a,b){ return c[a].t - c[b].t; }); ks.slice(0, ks.length - 120).forEach(function(x){ delete c[x]; }); }
      localStorage.setItem(LS, JSON.stringify(c));
    } catch(e){}
  }
  function key(s){ return s.galaxy + ":" + s.address; }
  function cached(s){
    var k = key(s); if(MEM[k]) return MEM[k];
    var c = lsGet()[k]; if(c && Date.now() - c.t < 7 * 864e5){ MEM[k] = c.v; return c.v; }
    return null;
  }
  function busyToast(){
    if(Date.now() - busyToastAt < 600000) return; busyToastAt = Date.now();
    if(typeof toast === "function") toast("NMS Almanac is busy right now. Please try again later.", 4000);
  }
  var inflight = {};
  function get(s){
    var hit = cached(s); if(hit) return Promise.resolve(hit);
    var k = key(s); if(inflight[k]) return inflight[k];
    inflight[k] = fetch("/.netlify/functions/almanac?addr=" + encodeURIComponent(s.address) + "&galaxy=" + encodeURIComponent(s.galaxy) + "&v=9") // &v=9: busts answers the phone/CDN kept for an hour from before the station name was added
      .then(function(r){ return r.json(); })
      .catch(function(){ return { ok:false }; })
      .then(function(d){
        delete inflight[k];
        if(d && d.ok){ MEM[k] = d; lsPut(k, d); }
        else if(d && d.busy) busyToast();
        return d;
      });
    return inflight[k];
  }
  // Pair an Almanac body with the map's own body: by a traveller's typed name first (their
  // saved order can differ from the game's), then by position if that body has no real name
  // matching some other Almanac planet.
  function low(x){ return String(x || "").trim().toLowerCase(); }
  // 2026-10-26: an Almanac planet answers to its player-given name or its game name
  function nameIs(a, n){ n = low(n); return !!n && !!a && (low(a.name) === n || low(a.gameName) === n); }
  function mapBodyFor(s, d, a){
    var mbs = (s && s.bodies) || [], ab = (d && d.bodies) || [], i, b;
    for(i = 0; i < mbs.length; i++){ b = mbs[i]; if(b.nameOverridden && nameIs(a, b.name)) return b; }
    for(i = 0; i < mbs.length; i++){
      b = mbs[i]; if(b.index !== a.p) continue;
      if(!b.nameOverridden) return b;
      var other = ab.some(function(x){ return x !== a && nameIs(x, b.name); });
      return other ? null : b;
    }
    return null;
  }
  // 2026-10-26, Borjomi's wish: link to the Almanac's own system / planet page wherever we show one.
  // Galaxy = its name in lower case with "-" for spaces and apostrophes; hex = the portal address.
  function galSlug(g){ var n = (typeof GALAXIES !== "undefined" && GALAXIES[g]) || "Euclid"; return String(n).toLowerCase().replace(/[\s'’]+/g, "-"); }
  function sysUrl(g, addr){ return "https://nmsalmanac.com/system/" + galSlug(g) + "/0" + String(addr).toUpperCase().slice(1); }
  function planetUrl(g, portal){ return "https://nmsalmanac.com/planet/" + galSlug(g) + "/" + String(portal).toUpperCase(); }
  window.almSysUrl = sysUrl; window.almPlanetUrl = planetUrl;
  var BIOME_W = { lush:"Lush", barren:"Barren", dead:"Dead", exotic:"Exotic", "mega-exotic":"Mega Exotic", scorched:"Scorched", frozen:"Frozen", toxic:"Toxic", irradiated:"Radioactive", swamp:"Marsh", volcanic:"Volcanic", waterworld:"Water World", "gas-giant":"Gas Giant" };
  function byIndex(d, i){ var b = d && d.bodies || []; for(var j=0;j<b.length;j++) if(b[j].p === i) return b[j]; return null; }

  // Real names onto the map's own body objects (3D labels read b.name live).
  function apply(s, d){
    if(!s || !d || !d.found) return false;
    var changed = false;
    s.almanacCard = d.system && d.system.card || null; // 2026-10-24: star hover card (preview.js)
    s.almanacStationCard = d.system && d.system.stationCard || null; // 2026-12-10: station tile picture (preview.js almHoverCard)
    var _sn = d.system && d.system.stationName || null; if((s.almanacStationName||null)!==_sn){ s.almanacStationName=_sn; changed=true; } // 2026-12-10: the station's name from NMS Almanac, used only when no traveller saved one
    s.almanacLook = d.system && d.system.look || null; // 2026-12-10: station colours + lights (preview.js almLookStrip)
    s.almanacStation = d.system && d.system.station || null; // 2026-10-26: real station picture (preview.js almLook), a traveller's own photo wins
    // 2026-10-26: name a player gave the system in game (else its game name), unless a traveller saved one
    if(!s.override && d.system && d.system.name && s.name !== d.system.name){ s.name = d.system.name; changed = true; }
    // 2026-10-26, Tony: economy, wealth, conflict and race come from the game (NMS Almanac) first,
    // for every system, edited or not -- the map's own figures were a best guess
    var y = d.system || {};
    if(!y.abandoned){
      var race = String(y.race || "").replace("\u2019", "'");
      if(["Gek","Vy'keen","Korvax"].indexOf(race) >= 0){ if(s.race !== race){ s.race = race; changed = true; } s.raceVerified = true; }
      if(y.economy){
        if(typeof ECON !== "undefined" && y.economyType){ ECON.forEach(function(e){ if(e[0].toLowerCase() === String(y.economyType).toLowerCase()) s.econType = e[0]; }); }
        if(s.econName !== y.economy || s.uncharted){ s.econName = y.economy; s.uncharted = false; changed = true; }
        s.econVerified = true;
      }
      if(y.wealth && s.econDesc !== y.wealth){ s.econDesc = y.wealth; var et = typeof tierFromWord === "function" ? tierFromWord(y.wealth, ECON_S) : null; if(et !== null) s.econTier = et; changed = true; }
      // In the game Sell is never negative (0 to +80%) and Buy is always negative (down to -30%), so the sign
      // decides which number is which, whichever way round the Almanac sends them (gameTrade)
      var gt = gameTrade(y);
      if(gt){ if(s.sell !== gt.sell || s.buy !== gt.buy){ s.sell = gt.sell; s.buy = gt.buy; changed = true; } s.econVerified = true; }
      if(y.conflict && s.conflict !== y.conflict){ s.conflict = y.conflict; var ct = typeof tierFromWord === "function" ? tierFromWord(y.conflict, CONFLICT) : null; if(ct !== null) s.conTier = ct; s.conflictVerified = true; changed = true; }
    }
    (s.bodies || []).forEach(function(b){
      // 2026-10-24: a traveller's saved planets can be in a different order from the game's,
      // so pair by their typed name first (as Fill blanks does), then by position
      var a = null;
      if(b.nameOverridden && b.name) (d.bodies || []).forEach(function(x){ if(!a && nameIs(x, b.name)) a = x; });
      if(!a) a = byIndex(d, b.index);
      b.almanac = a || null;
      if(a && a.name && !b.nameOverridden && b.name !== a.name){ b.name = a.name; changed = true; }
      // 2026-10-26, Tony: what a planet IS can't be changed in game (type, water, weather, sentinels),
      // so the real game data wins over a traveller's typed text for those; names stay the traveller's.
      if(a){
        var bw = BIOME_W[a.biome];
        if(bw && (b.biome !== bw || !b.biomeOverridden)){ if(b.biome !== bw) b.subtype = ""; b.biome = bw; b.biomeOverridden = true; changed = true; }
        var wet = !!(a.water && a.water !== "none");
        if(b.water !== wet || !b.bodyOverridden){ b.water = wet; b.bodyOverridden = true; changed = true; }
        if(a.weather && b.descriptor !== a.weather){ b.descriptor = a.weather; changed = true; }
        if((b.landform || null) !== (a.landform || null) || (b.landTier || null) !== (a.landTier || null)){ b.landform = a.landform || null; b.landTier = a.landTier || null; changed = true; }
        if(a.sentinels && typeof SENTINEL_ALL_WORDS !== "undefined" && SENTINEL_ALL_WORDS.indexOf(a.sentinels) >= 1 && (b.sentinel !== a.sentinels || !b.sentinelOverridden)){ b.sentinel = a.sentinels; b.sentinelOverridden = true; changed = true; }
      }
    });
    return changed;
  }
  function anyFoldOpen(){
    return ["pAlmBody","pHavenBody","pSeqBody","pNoteBody"].some(function(id){ var e = document.getElementById(id); return e && e.style.display !== "none"; });
  }
  // called from updatePanel(): re-apply names already known (no network)
  window.almReset = function(s){
    var b = document.getElementById("pAlmBody"); if(b) b.textContent = "";
    almFor = null;
    var d = s && cached(s); if(d) apply(s, d);
  };
  window.almGet = get; // 2026-10-26: preview.js arrival popup names the planet the first glyph picks
  window.almApply = apply;
  // 2026-10-26: the planet an arrival link's first glyph picked (set by preview.js) is opened
  // in the system view once, so the traveller sees which one it is
  function arrivalPlanet(s){
    var ap = window.ARRIVAL_PLANET;
    if(!ap || !s || ap.galaxy !== s.galaxy || ap.sys !== ("0" + String(s.address).toUpperCase().slice(1))) return;
    var b = (s.bodies || []).filter(function(x){ return x.almanac && x.almanac.p === ap.p; })[0];
    if(!b || typeof showBody !== "function" || typeof mode === "undefined" || mode !== "system") return;
    window.ARRIVAL_PLANET = null;
    showBody(b, s);
  }
  // called when a system's 3D view is entered
  window.almNames = function(s){
    if(!s) return;
    get(s).then(function(d){
      var ch = apply(s, d);
      if(ch && typeof selected !== "undefined" && selected === s && typeof setSysBanner === "function"){ try { setSysBanner(s); } catch(e){} } // 2026-10-26: player-given system name on the banner
      if(ch && typeof selected !== "undefined" && selected === s && !anyFoldOpen() && typeof updatePanel === "function") updatePanel(s);
      if(typeof window.almLook === "function") window.almLook(s); // 2026-10-24: real colours + rings on the 3D planets
      arrivalPlanet(s);
    });
  };

  function el(tag, text, css){ var e = document.createElement(tag); if(text != null) e.textContent = text; if(css) e.style.cssText = css; return e; }
  function row(body, label, val){ if(val == null || val === "") return; var d = el("div"); d.appendChild(el("b", label + ": ")); d.appendChild(document.createTextNode(String(val))); body.appendChild(d); }
  // Sell is the positive number, Buy the negative one. Only if the signs cannot tell (both 0, or same sign) fall back to the old swap
  function gameTrade(y){
    if(!y || y.sell == null || y.buy == null) return null;
    var a = Number(y.sell), b = Number(y.buy);
    if(isNaN(a) || isNaN(b)) return null;
    var sell = b, buy = a; // signs cannot tell (same sign): old rule, Almanac sell_percent = game Buy
    if(a >= 0 && b <= 0 && (a > 0 || b < 0)){ sell = a; buy = b; }       // already in game order
    else if(a <= 0 && b >= 0 && (a < 0 || b > 0)){ sell = b; buy = a; } // station-side order: swap
    return { sell: sell.toFixed(1), buy: buy.toFixed(1) };
  }
  function pct(v){ return v == null ? null : (v > 0 ? "+" : "") + v + "%"; }

  // rare pets (Xenodex list, static file nms-pets.json on this site): a line under a planet whose exact portal address has listed pets
  var PETD = null, PETP = null;
  function petsLoad(){ return PETP || (PETP = fetch("nms-pets.json").then(function(r){ return r.json(); }).then(function(j){ PETD = j; return j; }).catch(function(){ PETP = null; return null; })); }
  function petsAt(g, portal){ if(!PETD || !portal) return []; var h = String(portal).toUpperCase(); return PETD.p.filter(function(p){ return Number(p[3]) === Number(g) && String(p[4]).toUpperCase() === h; }); }
  function render(body, s, d){
    body.textContent = "";
    if(!d || !d.ok){
      body.appendChild(el("div", d && d.busy ? "NMS Almanac is busy right now. Please try again later." : "Couldn't reach NMS Almanac right now. Try again later."));
      return;
    }
    if(!d.found){ body.appendChild(el("div", "NMS Almanac has no system at this address.")); return; }
    var y = d.system || {};
    row(body, "Name", y.name);
    if(y.gameName && y.name && y.gameName !== y.name) row(body, "Game name", y.gameName);
    if(y.discoverer){ // 2026-11-14, Borjomi OK'd: shown as text only, from the Almanac
      var PLAT = { steam:"Steam", gog:"GOG", xbox:"Xbox", playstation:"PlayStation", ps:"PlayStation", switch:"Switch", nintendo:"Switch", microsoft:"Xbox" };
      var pl = y.platform ? (PLAT[String(y.platform).toLowerCase()] || null) : null, dt = "";
      if(y.discovered){ var dd = new Date(y.discovered + "T12:00:00Z"); if(!isNaN(dd)) dt = (typeof NMS_DATE === "function") ? NMS_DATE(dd, { dateStyle:"medium" }) : dd.toLocaleDateString([], { dateStyle:"medium" }); }
      row(body, "Discovered by", [y.discoverer, pl, dt].filter(Boolean).join(" · "));
    }
    row(body, "Star", [y.star, y.spectral, y.suns > 1 ? y.suns + " suns" : null].filter(Boolean).join(" · "));
    row(body, "Race", y.race);
    row(body, "Economy", [y.economyType, y.economy, y.wealth].filter(Boolean).join(" · "));
    row(body, "Conflict", y.conflict);
    if(y.sell != null || y.buy != null){ var gt = gameTrade(y); row(body, "Trade", gt ? "Sell: " + pct(Number(gt.sell)) + " // Buy: " + pct(Number(gt.buy)) : "Buy: " + (pct(y.sell) || "—") + " // Sell: " + (pct(y.buy) || "—")); } // game's order; sign decides which is which, see gameTrade()
    row(body, "In demand", y.demand);
    (d.bodies || []).forEach(function(a){
      var mb = mapBodyFor(s, d, a);
      // a traveller's own edit wins
      var name = mb && mb.nameOverridden ? mb.name : a.name;
      // 2026-10-26: type / weather / sentinels can't change in game, so always the Almanac's
      var desc = a.desc, weather = a.weather, sent = a.sentinels;
      var wrap = el("div", null, "display:grid;grid-template-columns:40px 1fr;gap:8px;padding:6px 0;border-top:1px solid rgba(255,255,255,.06);cursor:pointer");
      var img = el("img", null, "width:40px;height:40px"); img.alt = ""; img.loading = "lazy"; if(a.discSmall) img.src = a.discSmall;
      wrap.appendChild(img);
      var t = el("div");
      t.appendChild(el("div", (a.moonOf ? "☾ " : "") + (name || "Unnamed"), "font-family:Orbitron,monospace;font-size:10.5px;color:var(--text,#fff);letter-spacing:.04em"));
      var l2 = el("div"); l2.appendChild(document.createTextNode(desc || ""));
      if(weather){ l2.appendChild(document.createTextNode(" · ")); l2.appendChild(el("span", weather, a.extreme ? "color:#ff5a4a" : "")); }
      t.appendChild(l2);
      if(sent) t.appendChild(el("div", "Sentinels: " + sent));
      var pets = petsAt(s.galaxy, a.portal);
      if(pets.length){
        var pr = el("div", null, "margin-top:2px"); pr.appendChild(document.createTextNode("Rare pets: "));
        pets.slice(0, 3).forEach(function(p, i){
          if(i) pr.appendChild(document.createTextNode(", "));
          var pa = el("a", p[1] || (PETD.t[p[2]] + " #" + p[0]), "color:var(--cyan)"); pa.href = "https://xenodexnomanssky.fun/?tab=pets&id=" + p[0]; pa.target = "_blank"; pa.rel = "noopener";
          pa.addEventListener("click", function(e){ e.stopPropagation(); }); pr.appendChild(pa);
        });
        if(pets.length > 3) pr.appendChild(document.createTextNode(" +" + (pets.length - 3)));
        pr.appendChild(document.createTextNode(" · Xenodex")); t.appendChild(pr);
      }
      var more = el("div", null, "display:none;color:var(--text-faint);margin-top:3px");
      more.appendChild(el("div", "Fauna " + (a.fauna != null ? a.fauna : "?") + (a.faunaW ? " (" + a.faunaW + ")" : "") + " · Flora " + (a.flora != null ? a.flora : "?") + (a.floraW ? " (" + a.floraW + ")" : "")));
      if(a.resources && a.resources.length) more.appendChild(el("div", a.resources.join(", ")));
      if(a.portal){ var pl = el("a", "Planet page on NMS Almanac ↗", "color:var(--cyan)"); pl.href = planetUrl(s.galaxy, a.portal); pl.target = "_blank"; pl.rel = "noopener";
        pl.addEventListener("click", function(e){ e.stopPropagation(); }); var pd = el("div", null, "margin-top:3px"); pd.appendChild(pl); more.appendChild(pd); }
      t.appendChild(more);
      wrap.appendChild(t);
      wrap.addEventListener("click", function(){ more.style.display = more.style.display === "none" ? "" : "none"; });
      body.appendChild(wrap);
    });
    var foot = el("div", null, "margin-top:8px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:7px;font-size:10px;color:var(--text-faint)");
    var c = el("span"); c.appendChild(document.createTextNode("Data: "));
    var a = el("a", "NMS Almanac", "color:var(--cyan)"); a.href = "https://nmsalmanac.com"; a.target = "_blank"; a.rel = "noopener";
    c.appendChild(a);
    c.appendChild(document.createTextNode(" · "));
    var sl = el("a", "System page ↗", "color:var(--cyan)"); sl.href = sysUrl(s.galaxy, s.address); sl.target = "_blank"; sl.rel = "noopener";
    c.appendChild(sl); foot.appendChild(c);
    // 2026-12-02: only when the system has a station, both links open the Almanac system page (station 3D view + Interior row), link only, Borjomi OK 20 Nov
    if(y.station){ var st3 = el("div", null, "white-space:nowrap"); var s3 = el("a", "Station in 3D ↗", "color:var(--cyan)"); s3.href = sysUrl(s.galaxy, s.address); s3.target = "_blank"; s3.rel = "noopener";
      var si = el("a", "Interior colours ↗", "color:var(--cyan)"); si.href = sysUrl(s.galaxy, s.address); si.target = "_blank"; si.rel = "noopener";
      st3.appendChild(s3); st3.appendChild(document.createTextNode(" · ")); st3.appendChild(si); foot.appendChild(st3); }
    var fb = el("button", "Copy Almanac data into Edit system"); fb.type = "button"; fb.className = "btn beveled"; fb.style.cssText = "font-size:10px;padding:5px 8px";
    fb.addEventListener("click", function(){ fillBlanks(s, d); });
    foot.appendChild(fb);
    foot.appendChild(el("span", "Links open in a new tab."));
    body.appendChild(foot);
  }

  var almFor = null;
  function load(){
    var s = (typeof selected !== "undefined") ? selected : null, body = document.getElementById("pAlmBody");
    if(!s || !body || body.style.display === "none") return;
    var k = key(s); if(almFor === k) return; almFor = k;
    body.textContent = "Checking NMS Almanac…";
    get(s).then(function(d){ return petsLoad().then(function(){ return d; }); }).then(function(d){
      if(selected && key(selected) === k){ if(apply(s, d)) {} render(body, s, d); }
    });
  }

  var BIOME = { lush:"Lush", barren:"Barren", dead:"Dead", exotic:"Exotic", "mega-exotic":"Mega Exotic", scorched:"Scorched", frozen:"Frozen", toxic:"Toxic", irradiated:"Radioactive", swamp:"Marsh", volcanic:"Volcanic", waterworld:"Water World", "gas-giant":"Gas Giant" };
  function setIfBlank(id, v){ var e = document.getElementById(id); if(e && v != null && v !== "" && !String(e.value || "").trim()){ e.value = v; return 1; } return 0; }
  function fillBlanks(s, d){
    if(typeof openEditModal !== "function") return;
    openEditModal();
    var y = d.system || {}, n = 0;
    if(!s.override){
      // nothing saved yet: the form holds procedural guesses, so Almanac values replace them
      var set = function(id, v){ var e = document.getElementById(id); if(e && v != null && v !== ""){ e.value = v; n++; } };
      set("edName", y.name); set("edRegion", y.region); set("edStarClass", y.spectral);
      var race = y.abandoned ? null : String(y.race || "").replace("’", "'");
      if(["Gek","Vy'keen","Korvax"].indexOf(race) >= 0) set("edRace", race);
      if(y.abandoned){ var ab = document.getElementById("edAbandoned"); if(ab) ab.checked = true; }
      set("edEcon", y.economy); set("edEconStr", y.wealth); set("edConflict", y.conflict);
      var gt2 = gameTrade(y); if(gt2){ set("edSell", gt2.sell); set("edBuy", gt2.buy); } else { set("edSell", y.buy); set("edBuy", y.sell); } // see gameTrade()
    } else {
      n += setIfBlank("edRegion", y.region) + setIfBlank("edStarClass", y.spectral) + setIfBlank("edEcon", y.economy) + setIfBlank("edEconStr", y.wealth) + setIfBlank("edConflict", y.conflict);
    }
    if(typeof editBodies !== "undefined" && editBodies){
      editBodies.forEach(function(eb, i){
        var a = null;
        if(eb.name){ (d.bodies || []).forEach(function(x){ if(!a && nameIs(x, eb.name)) a = x; }); }
        if(!a){
          var cand = byIndex(d, i + 1);
          var taken = cand && editBodies.some(function(o){ return o !== eb && nameIs(cand, o.name); });
          if(cand && !taken && !eb.name) a = cand;
        }
        if(!a) return;
        if(!eb.name && a.name){ eb.name = a.name; n++; }
        if(!eb.biome && BIOME[a.biome]){ eb.biome = BIOME[a.biome]; n++; }
        if(!eb.descriptor && a.weather){ eb.descriptor = a.weather; n++; }
        var mb = (s.bodies || [])[i];
        if((!eb.sentinel || eb.sentinel === "None" || (mb && !mb.sentinelOverridden)) && eb.sentinel !== a.sentinels && typeof SENTINEL_ALL_WORDS !== "undefined" && SENTINEL_ALL_WORDS.indexOf(a.sentinels) >= 1){ eb.sentinel = a.sentinels; n++; }
      });
      if(typeof renderBodyEditList === "function") renderBodyEditList();
    }
    if(typeof toast === "function") toast(n ? ("Filled " + n + " fields from NMS Almanac. Check them, then Save.") : "Nothing blank to fill.", 3600);
  }

  var head = document.getElementById("pAlmHead");
  if(head){
    head.addEventListener("click", function(){ togglePanelFold("pAlmHead","pAlmBody"); load(); });
    head.addEventListener("keydown", function(e){ panelFoldKey(e,"pAlmHead","pAlmBody"); load(); });
  }
})();
