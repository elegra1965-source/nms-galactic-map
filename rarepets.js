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
  window.NMSRarePets = { load: load, hits: hits, strip: strip, panel: panel };
  load();
})();
