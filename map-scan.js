/* Scan a portal screenshot on the Galactic Map. Lazy-loads the shared glyph reader (same files as the Hub and Translator). */
(function(){
  var anchor=document.getElementById("bKeys"); if(!anchor||document.getElementById("bScan")) return;
  var V="?v=20261130b", loaded=false, ov=null;
  function T(s){ return (window.NMS_T?window.NMS_T(s):s); }
  var btn=document.createElement("button");
  btn.className="btn beveled"; btn.id="bScan"; btn.type="button"; btn.textContent="Scan";
  btn.title="Scan one or more screenshots of portal glyphs and read the addresses. Then jump straight to one on the map.";
  anchor.parentNode.insertBefore(btn,anchor.nextSibling);
  var css=document.createElement("style");
  css.textContent="#scanOv{position:fixed;inset:0;z-index:99990;background:rgba(2,6,12,.88);display:none;overflow-y:auto;padding:16px 12px 60px}#scanOv.on{display:block}#scanBox{max-width:560px;margin:0 auto;background:#070b11;border:1px solid rgba(0,229,255,.3);padding:14px}#scanBox h2{margin:0 0 8px;font:700 14px Orbitron,sans-serif;letter-spacing:.12em;color:#00e5ff}#scanClose{float:right;min-height:44px;min-width:44px}";
  document.head.appendChild(css);
  function close(){ if(ov) ov.classList.remove("on"); }
  function jump(hex,g){
    close();
    var gs=document.getElementById("galSel");
    if(typeof g==="number"&&gs&&String(gs.value)!==String(g)){ gs.value=String(g); gs.dispatchEvent(new Event("change")); }
    var inp=document.getElementById("inAddr"); inp.value=hex;
    inp.dispatchEvent(new Event("input",{bubbles:true}));
    document.getElementById("bJump").click();
  }
  function load(cb){
    if(loaded) return cb(); loaded=true;
    var host=document.getElementById("scanHost");
    window.NMS_GR={host:host,icons:"crystal/",cameraIcon:"crystal/ci-camera.webp",onDial:jump};
    var l=document.createElement("link"); l.rel="stylesheet"; l.href="glyph-reader.css"+V; document.head.appendChild(l);
    var s=document.createElement("script"); s.src="glyph-reader.js"+V; s.onload=cb; document.body.appendChild(s);
  }
  function open(){
    if(!ov){
      ov=document.createElement("div"); ov.id="scanOv"; ov.setAttribute("role","dialog"); ov.setAttribute("aria-label","Scan portal screenshots");
      ov.innerHTML='<div id="scanBox"><button type="button" class="btn beveled" id="scanClose" aria-label="Close">&times;</button><h2>SCAN IT</h2><div id="scanHost"></div></div>';
      document.body.appendChild(ov);
      ov.addEventListener("click",function(e){ if(e.target===ov) close(); });
      ov.querySelector("#scanClose").addEventListener("click",close);
      document.addEventListener("keydown",function(e){ if(e.key==="Escape") close(); });
    }
    ov.classList.add("on"); load(function(){});
  }
  btn.addEventListener("click",open);
  var ks=document.getElementById("kScan"); if(ks) ks.addEventListener("click",open); // 2026-12-10: Scan button inside the glyph keypad
})();
