/* PM.OS — Swarm de reconstrução REAL: os elementos do site são revelados quando os cursores chegam. */
(() => {
  "use strict";
  const root=document.getElementById("pm-entry");
  const shell=document.getElementById("lab-shell");
  if(!root||!shell)return;
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(reduced){root.remove();return}
  const layer=document.getElementById("pm-entry-agents");
  const burst=document.getElementById("pm-entry-burst");
  const skip=document.getElementById("pm-entry-skip");
  if(!layer){root.remove();return}
  let finished=false;
  const timers=[];
  const after=(fn,ms)=>{const t=setTimeout(fn,ms);timers.push(t);return t};
  const selectors=[
    ".lab-header > *",
    ".navigator-head > *",
    ".central__heading",
    ".central__toolbar > .central__tool",
    ".central__telemetria > span",
    ".project-filters",
    ".project-list > .project-row",
    ".project-focus",
    "#modo-recrutador",
    "#raio-x",
    ".mapa-lab",
    ".pmos-essay",
    ".lab-forward",
    ".lab-footer"
  ];
  const pieces=[...new Set(selectors.flatMap(selector=>[...shell.querySelectorAll(selector)]))]
    .filter(el=>el.getClientRects().length&&getComputedStyle(el).display!=="none");
  // A geometria permanece no lugar, mas nenhum bloco é visível até ser montado.
  document.body.classList.add("pmos-rebuilding");
  pieces.forEach(el=>el.classList.add("pmos-build-pending"));
  const colors=["#91d7e6","#e8aa7a","#a6e6ca","#b7a6ed","#f1b9ae","#d8ebf3"];
  const agents=[];
  const count=innerWidth<650?3:6;
  const vw=Math.max(320,document.documentElement.clientWidth);
  const vh=Math.max(360,document.documentElement.clientHeight);
  for(let i=0;i<count;i++){
    const a=document.createElement("div");
    a.className="pm-entry__agent";
    a.style.setProperty("--agent-color",colors[i]);
    a.innerHTML='<svg aria-hidden="true" viewBox="0 0 28 34" fill="none"><path d="M2 1v27l7.3-7.4 5.6 12 5.6-2.8-5.7-11.1h10.4L2 1Z" fill="currentColor" stroke="#071015" stroke-width="1.8"/></svg>';
    layer.appendChild(a);
    agents.push({el:a,x:vw*.5,y:vh*.5});
  }
  if(burst){
    for(let i=0;i<16;i++){
      const ray=document.createElement("i");
      ray.className="pm-entry__ray";
      ray.style.setProperty("--angle",(i*360/16)+"deg");
      burst.appendChild(ray);
    }
  }
  function trace(rect,i){
    const line=document.createElement("div");
    line.className="pm-entry__trace";
    line.style.borderColor=colors[i%count];
    line.style.left=Math.max(0,rect.left)+"px";
    line.style.top=Math.max(0,rect.top)+"px";
    line.style.width=Math.max(24,Math.min(rect.width,vw-rect.left))+"px";
    line.style.height=Math.max(14,Math.min(rect.height,vh-rect.top))+"px";
    root.appendChild(line);
    after(()=>line.remove(),470);
  }
  function cursorTo(rect,i){
    if(rect.bottom<0||rect.top>vh||rect.right<0||rect.left>vw)return;
    const agent=agents[i%count],fromX=agent.x,fromY=agent.y;
    const x=Math.min(vw-28,Math.max(0,rect.left+Math.min(rect.width*.5,90)));
    const y=Math.min(vh-28,Math.max(0,rect.top+Math.min(rect.height*.45,42)));
    if(agent.el.animate){
      agent.el.animate([
        {transform:"translate("+fromX+"px,"+fromY+"px)",opacity:.4},
        {transform:"translate("+x+"px,"+y+"px)",opacity:1,offset:.72},
        {transform:"translate("+(x+8)+"px,"+(y-6)+"px)",opacity:.5}
      ],{duration:370,fill:"forwards",easing:"cubic-bezier(.2,.8,.25,1)"});
    }else{agent.el.style.transform="translate("+x+"px,"+y+"px)";agent.el.style.opacity="1"}
    agent.x=x+8;agent.y=y-6;
    trace(rect,i);
  }
  function build(el,i){
    if(finished)return;
    const rect=el.getBoundingClientRect();
    el.classList.remove("pmos-build-pending");
    if(el.animate){
      el.animate([
        {opacity:0,transform:"translateY(20px) scale(.985)",clipPath:"inset(0 100% 0 0)",filter:"blur(9px) brightness(2)"},
        {opacity:.7,transform:"translateY(0) scale(1)",clipPath:"inset(0 0 0 0)",filter:"blur(1px) brightness(1.4)",offset:.7},
        {opacity:1,transform:"none",clipPath:"inset(0 0 0 0)",filter:"none"}
      ],{duration:380,easing:"cubic-bezier(.15,.7,.25,1)"});
    }
    cursorTo(rect,i);
  }
  function finish(){
    if(finished)return;
    finished=true;
    timers.forEach(clearTimeout);
    pieces.forEach(el=>el.classList.remove("pmos-build-pending"));
    document.body.classList.remove("pmos-rebuilding");
    root.classList.add("pm-entry--done");
    setTimeout(()=>root.remove(),250);
  }
  after(()=>root.classList.add("pm-entry--building"),260);
  const interval=Math.min(76,Math.max(48,1550/Math.max(1,pieces.length)));
  pieces.forEach((el,i)=>after(()=>build(el,i),320+i*interval));
  after(finish,320+pieces.length*interval+390);
  after(finish,3200); // saída segura mesmo em dispositivos lentos
  skip?.addEventListener("click",finish,{once:true});
  addEventListener("pagehide",finish,{once:true});
  document.addEventListener("visibilitychange",()=>{if(document.hidden)finish()},{once:true});
})();