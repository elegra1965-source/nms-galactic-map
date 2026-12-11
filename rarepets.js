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
  function strip(s, idx){
    var h = hits(s, idx); if(!h.length) return "";
    return "Pet: " + h.slice(0, 3).map(label).join(" · ") + (h.length > 3 ? " +" + (h.length - 3) : "") + " · Pet data: Xenodex";
  }
  function panel(s, idx){
    var el = document.getElementById("pPet"); if(!el) return;
    el.hidden = true; el.textContent = "";
    load().then(function(){
      if(typeof selected === "undefined" || !selected || selected.address !== s.address || selected.galaxy !== s.galaxy) return;
      var h = hits(s, idx); if(!h.length) return;
      el.appendChild(document.createTextNode("Pet: "));
      h.slice(0, 3).forEach(function(m, n){
        if(n) el.appendChild(document.createTextNode(" · "));
        var a = document.createElement("a"); a.textContent = label(m); a.href = XEN + "?tab=pets&id=" + m[0] + "&ref=nmshub-map";
        a.target = "_blank"; a.rel = "noopener"; a.setAttribute("translate", "no"); a.style.cssText = "color:var(--cyan);display:inline-block;padding:8px 4px;margin:-6px -2px;text-decoration:underline"; el.appendChild(a);
      });
      if(h.length > 3) el.appendChild(document.createTextNode(" +" + (h.length - 3)));
      el.appendChild(document.createTextNode(" · ")); el.appendChild(document.createTextNode("Pet data: "));
      var x = document.createElement("a"); x.textContent = "Xenodex"; x.href = XEN + "?tab=pets&ref=nmshub-map"; x.target = "_blank"; x.rel = "noopener";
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
    var d = document.createElement("div"); d.className = "almcardCred petRow"; d.setAttribute("translate", "no");
    function link(m){ var a = document.createElement("a"); a.href = XEN + "?tab=pets&id=" + m[0] + "&ref=nmshub-map"; a.target = "_blank"; a.rel = "noopener"; a.textContent = (m[1] || T("Unnamed pet")) + " (#" + m[0] + ")"; return a; }
    var lab = document.createElement("b"); lab.textContent = T(h.length === 1 ? "Rare pet here" : "Rare pets here"); d.appendChild(lab);
    if(h.length === 1){ d.appendChild(document.createTextNode(" ")); d.appendChild(link(h[0])); }
    else {
      var b = document.createElement("button"); b.type = "button"; b.className = "petTog"; b.setAttribute("aria-expanded", "false");
      var l = document.createElement("div"); l.className = "petList"; l.hidden = true;
      h.forEach(function(m){ var r = document.createElement("div"); r.appendChild(link(m)); l.appendChild(r); });
      function lbl(){ b.textContent = T("{n} pets", {n: h.length}) + (l.hidden ? " \u25BE" : " \u25B4"); }
      lbl();
      b.addEventListener("click", function(e){ e.stopPropagation(); l.hidden = !l.hidden; b.setAttribute("aria-expanded", l.hidden ? "false" : "true"); lbl();
        var p = d.closest(".hoverpop"); if(p){ var q = p.getBoundingClientRect(); if(q.bottom > window.innerHeight - 6) p.style.top = (parseFloat(p.style.top) + (window.innerHeight - 6 - q.bottom)) + "px"; } /* keep the opened list on screen */
      });
      d.appendChild(document.createTextNode(" ")); d.appendChild(b); d.appendChild(l);
    }
    var x = document.createElement("div"); x.className = "petSrc"; x.textContent = T("Pet data: ") + "Xenodex"; d.appendChild(x);
    return d;
  }
  var css = document.createElement("style");
  css.textContent = ".hoverpop .petRow{padding:6px 10px 8px;line-height:1.5}.hoverpop .petRow a{color:var(--cyan);text-decoration:underline;display:inline-block;padding:3px 2px}.hoverpop .petTog{background:none;border:1px solid var(--border-soft);color:var(--cyan);font:inherit;padding:3px 9px;border-radius:3px;cursor:pointer;margin-left:2px}.hoverpop .petList{margin-top:3px}.hoverpop .petSrc{opacity:.75}";
  document.head.appendChild(css);
  window.NMSRarePets = { load: load, hits: hits, strip: strip, stripEl: stripEl, panel: panel };
  load();
})();
