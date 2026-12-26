/* Name suggestions for Resource / signal markers in Edit system.
   Type two or more letters of a name and matching game names appear to tap. */
(function(){
  var cache={}, box=null;
  function list(){
    var s=window.selected||(typeof selected!=="undefined"&&selected);
    if(!s||!s.address||!window.NMSPoi||!window.nmsLetterMap) return [];
    var k=s.galaxy+":"+s.address;
    if(!cache[k]){
      try{ cache[k]=window.NMSPoi(window.nmsLetterMap,s.galaxy,s.address); }
      catch(e){ cache[k]=[]; }
    }
    return cache[k];
  }
  function close(){ if(box){ box.remove(); box=null; } }
  function matches(value){
    var m=/^(.*?)([A-Za-z-]{2,})(\s+[IVXivx]*)?$/.exec(value);
    if(!m) return [];
    var head=m[1], part=m[2].toLowerCase(), num=(m[3]||"").trim().toUpperCase(), out=[], seen={};
    list().forEach(function(n){
      if(n.word.toLowerCase().indexOf(part)!==0) return;
      if(num && n.num.indexOf(num)!==0) return;
      [head+n.word+" "+n.num, num?null:head+n.word].forEach(function(t){
        if(t && !seen[t] && t!==value && t.length<=40){ seen[t]=1; out.push(t); }
      });
    });
    return out.slice(0,6);
  }
  function show(input){
    close();
    var found=matches(input.value);
    if(!found.length) return;
    box=document.createElement("div");
    box.className="icomboList show";
    box.setAttribute("translate","no");
    box.id="poiSuggest";
    found.forEach(function(t){
      var o=document.createElement("div");
      o.className="icomboOpt"; o.textContent=t;
      o.style.minHeight="34px";
      o.addEventListener("pointerdown",function(e){ e.preventDefault(); });
      o.addEventListener("click",function(e){
        e.stopPropagation();
        input.value=t;
        input.dispatchEvent(new Event("input",{bubbles:true}));
        close();
      });
      box.appendChild(o);
    });
    var wrap=input.parentNode;
    wrap.style.position="relative";
    wrap.appendChild(box);
  }
  var root=document.getElementById("signalEditList");
  if(!root) return;
  root.addEventListener("input",function(e){
    if(e.target.classList.contains("sgName") && e.isTrusted) show(e.target);
  });
  root.addEventListener("focusout",function(e){
    if(e.target.classList.contains("sgName")) setTimeout(close,250);
  });
})();
