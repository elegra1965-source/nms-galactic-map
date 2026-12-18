/* NMS Galactic Map -- rare pets from Xenodex (xenodexnomanssky.fun, by Belchior), 2026-12-04.
   One small line under the system / planet header when a listed pet sits in this system (or on this planet):
   "Pet: Bug #88 · Pet data: Xenodex", each pet linking to its Xenodex card. Text and links only, no pictures.
   List = /xenodex-pets.json next to the page: [id, name, hex12 or "", galaxy index or -1, planet name].
   Match = same galaxy and same address apart from the first digit (the planet slot); on a planet card also the slot. */
(function(){
  var XEN = "https://xenodexnomanssky.fun/", LIST = null, LOAD = null;
  function load(){
    return LOAD || (LOAD = fetch("/xenodex-pets.json").then(function(r){ return r.ok ? r.json() : { p: [] }; })
      .then(function(d){ LIST = d.p || []; return LIST; }).catch(function(){ LOAD = null; return null; }));
  }
  function hits(s, idx){
    if(!LIST || !s || !s.address) return [];
    var rest = String(s.address).slice(1).toUpperCase();
    return LIST.filter(function(m){
      return m[2] && m[3] === s.galaxy && String(m[2]).slice(1).toUpperCase() === rest && (idx == null || parseInt(String(m[2]).charAt(0), 16) === idx);
    });
  }
  function label(m){ return (m[1] || "Pet") + " (Xenodex #" + m[0] + ")"; }
  /* 2026-12-18 (Tony): pets that share a name at one address show once with a count (Name x2), linked to the first card */
  function rows(a){ var seen = {}, out = []; a.forEach(function(m){ var k = m[1] || ("#" + m[0]); if(seen[k]) seen[k].n++; else { seen[k] = { m: m, n: 1 }; out.push(seen[k]); } }); return out; }
  function lab2(o){ return label(o.m) + (o.n > 1 ? " \u00d7" + o.n : ""); }
  function strip(s, idx){
    var h = hits(s, idx); if(!h.length) return "";
    var r = rows(h);
    return "Pet: " + r.slice(0, 3).map(lab2).join(" · ") + (r.length > 3 ? " +" + (r.length - 3) : "") + " · Pet data: Xenodex";
  }
  function panel(s, idx){
    var el = document.getElementById("pPet"); if(!el) return;
    el.hidden = true; el.textContent = "";
    load().then(function(){
      if(typeof selected === "undefined" || !selected || selected.address !== s.address || selected.galaxy !== s.galaxy) return;
      var h = hits(s, idx); if(!h.length) return;
      el.appendChild(document.createTextNode("Pet: "));
      var hr = rows(h);
      hr.slice(0, 3).forEach(function(o, n){
        var m = o.m;
        if(n) el.appendChild(document.createTextNode(" · "));
        var a = document.createElement("a"); a.textContent = lab2(o); a.href = XEN + "?tab=pets&id=" + m[0] + "&ref=nmshub-map"; a.setAttribute("data-ev", "xenodex/pet");
        a.target = "_blank"; a.rel = "noopener"; a.setAttribute("translate", "no"); a.style.cssText = "color:var(--cyan);display:inline-block;padding:8px 4px;margin:-6px -2px;text-decoration:underline"; el.appendChild(a);
      });
      if(hr.length > 3) el.appendChild(document.createTextNode(" +" + (hr.length - 3)));
      el.appendChild(document.createTextNode(" · ")); el.appendChild(document.createTextNode("Pet data: "));
      var x = document.createElement("a"); x.textContent = "Xenodex"; x.href = XEN + "?tab=pets&ref=nmshub-map"; x.setAttribute("data-ev", "xenodex/browse"); x.target = "_blank"; x.rel = "noopener";
      x.setAttribute("translate", "no"); x.style.cssText = "color:var(--cyan);display:inline-block;padding:8px 4px;margin:-6px -2px;text-decoration:underline"; el.appendChild(x);
      el.appendChild(document.createTextNode(" · ")); var np = document.createElement("span"); np.textContent = "Opens in a new page"; np.style.cssText = "font-size:10px;opacity:.75"; el.appendChild(np);
      el.hidden = false;
    });
  }
  function T(s, v){ return typeof window.NMS_T === "function" ? window.NMS_T(s, v) : String(s).replace(/\{(\w+)\}/g, function(m, k){ return v && v[k] != null ? v[k] : m; }); }
  /* 2026-12-11: the pet line on the planet card as real elements: one pet = a link, several = a folded list (tap to open), so the card is not a wall of names.
     Works once the card is kept open by a click (the card takes taps then). */
  function stripEl(s, idx){
    var h = hits(s, idx); if(!h.length) return null;
    var touch = !!(window.matchMedia && matchMedia("(hover:none)").matches);
    var d = document.createElement("div"); d.className = "almcardCred petRow"; d.setAttribute("translate", "no");
    var nm = function(m){ return (m[1] || T("Unnamed pet")) + " (#" + m[0] + ")"; };
    var href = function(m){ return XEN + "?tab=pets&id=" + m[0] + "&ref=nmshub-map"; };
    /* 2026-12-11 preview: thumbnail of the first pet on the left, its name beside it; hover (or tap on phones) on another pet swaps both */
    var th = document.createElement("div"); th.className = "petThumb";
    var im = document.createElement("img"); im.width = 128; im.height = 88; th.appendChild(im);
    im.onerror = function(){ th.style.visibility = "hidden"; }; im.onload = function(){ th.style.visibility = "visible"; };
    var main = document.createElement("div"); main.className = "petMain";
    var lab = document.createElement("b"); lab.textContent = T(h.length === 1 ? "Rare pet here" : "Rare pets here"); var head = document.createElement("div"); head.className = "petHead"; head.appendChild(lab); main.appendChild(head);
    var cur = document.createElement("div"); cur.className = "petCur"; var curA = document.createElement("a"); curA.target = "_blank"; curA.rel = "noopener"; cur.appendChild(curA); main.appendChild(cur);
    var items = []; function show(m){ items.forEach(function(it){ it.r.classList.toggle("on", it.m === m); }); im.alt = nm(m); im.src = "/pets/" + m[0] + ".webp"; curA.textContent = nm(m); curA.href = href(m); curA.setAttribute("data-ev", "xenodex/pet"); }
    show(h[0]);
    d.appendChild(th); d.appendChild(main);
    if(h.length > 1){
      var b = document.createElement("button"); b.type = "button"; b.className = "petTog"; b.setAttribute("aria-expanded", "false");
      var l = document.createElement("div"); l.className = "petList"; l.hidden = true;
      h.forEach(function(m){
        var r = document.createElement("div"); r.className = "petItem";
        var a = document.createElement("a"); a.setAttribute("data-ev", "xenodex/pet"); a.href = href(m); a.target = "_blank"; a.rel = "noopener"; a.textContent = nm(m);
        r.addEventListener("mouseenter", function(){ if(!touch) show(m); });
        a.addEventListener("focus", function(){ show(m); });
        if(touch){
          a.addEventListener("click", function(e){ e.preventDefault(); show(m); });
          var x = document.createElement("a"); x.setAttribute("data-ev", "xenodex/pet"); x.href = href(m); x.target = "_blank"; x.rel = "noopener"; x.className = "petGo"; x.textContent = "↗"; x.setAttribute("aria-label", T("Open on Xenodex")); r.appendChild(a); r.appendChild(x);
        } else r.appendChild(a);
        items.push({r: r, m: m}); l.appendChild(r);
      });
      show(h[0]);
      l.addEventListener("mouseleave", function(){ show(h[0]); });
      function lbl(){ b.textContent = T("{n} pets", {n: h.length}) + (l.hidden ? " ▾" : " ▴"); }
      lbl();
      b.addEventListener("click", function(e){ e.stopPropagation(); l.hidden = !l.hidden; cur.hidden = !l.hidden; b.setAttribute("aria-expanded", l.hidden ? "false" : "true"); lbl();
        var p = d.closest(".hoverpop"); if(p){ var q = p.getBoundingClientRect(); if(q.bottom > window.innerHeight - 6) p.style.top = (parseFloat(p.style.top) + (window.innerHeight - 6 - q.bottom)) + "px"; }
      });
      head.appendChild(b); main.appendChild(l);
    }
    var x2 = document.createElement("div"); x2.className = "petSrc"; x2.textContent = T("Pet data: ") + "Xenodex"; main.appendChild(x2);
    return d;
  }
  var css = document.createElement("style");
  css.textContent = ".hoverpop .petRow{padding:6px 10px 8px;line-height:1.5}.hoverpop .petRow a{color:var(--cyan);text-decoration:underline;display:inline-block;padding:3px 2px}.hoverpop .petTog{background:none;border:1px solid var(--border-soft);color:var(--cyan);font:inherit;padding:3px 9px;border-radius:3px;cursor:pointer;margin-left:2px}.hoverpop .petList{margin-top:3px}.hoverpop .petSrc{opacity:.75}.hoverpop .petRow{display:flex;gap:10px;align-items:flex-start;text-align:left}.hoverpop .petThumb{flex:none;width:128px;height:88px;border:1px solid var(--border-soft);border-radius:4px;overflow:hidden;background:#0a1620}.hoverpop .petThumb img{width:100%;height:100%;object-fit:cover;display:block}.hoverpop .petMain{flex:1;min-width:0}.hoverpop .petHead{display:flex;justify-content:space-between;align-items:center;gap:8px}.hoverpop .petHead .petTog{margin:0}.hoverpop .petCur a{font-weight:600}.hoverpop .petItem{display:flex;gap:8px;align-items:center}.hoverpop .petItem.on a:not(.petGo){font-weight:700;text-decoration:none;color:#fff}.hoverpop .petItem.on a:not(.petGo):before{content:\"\\25B8 \"}.hoverpop .petGo{text-decoration:none!important;padding:3px 8px!important}";
  document.head.appendChild(css);
  window.NMSRarePets = { load: load, hits: hits, strip: strip, stripEl: stripEl, panel: panel };
  load();
})();
