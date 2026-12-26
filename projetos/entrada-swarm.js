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

  if(!layer||!burst||!root.animate||getComputedStyle(root).visibility==="hidden"){root.remove();return}
  let finished=false;
  const timers=[];
  const after=(fn,ms)=>{const t=setTimeout(fn,ms);timers.push(t);return t};
  const selectors=[
    ".lab-header > *",
    ".navigator-kicker", ".navigator-head h1", ".navigator-meta > *",
    ".central__heading",
    ".central__toolbar > .central__tool",
    ".central__telemetria > span",
    ".central__shortcuts", ".project-filters", ".project-list-footer",
    ".project-list > .project-row",
    ".project-focus > *", ".pmr-intro",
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
  const motion=[];
  function finish(){
    if(finished)return;
    finished=true;
    timers.forEach(clearTimeout);
    shell.querySelectorAll(".pmos-frame-hidden").forEach(el=>el.classList.remove("pmos-frame-hidden"));
    motion.forEach(a=>a.cancel());
    pieces.forEach(el=>el.classList.remove("pmos-build-pending"));
    document.body.classList.remove("pmos-rebuilding");
    root.remove();
  }
  after(finish,5400);
  addEventListener("pagehide",finish,{once:true});
  document.addEventListener("visibilitychange",()=>{if(document.hidden)finish()},{once:true});
  const interrupt=e=>{
    if(e.type!=="keydown"||["Escape","Tab","PageDown","ArrowDown"," "].includes(e.key))finish();
  };
  for(const event of ["pointerdown","wheel","keydown","resize"])
    window.addEventListener(event,interrupt,{passive:true,once:true});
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
  // Partículas com velocidades e profundidades diferentes, em uma única superfície.
  const canvas=document.createElement("canvas");
  burst.append(canvas);
  const ctx=canvas.getContext("2d");
  if(ctx){
    const scale=Math.min(devicePixelRatio||1,1.5);
    canvas.width=vw*scale; canvas.height=vh*scale;
    ctx.scale(scale,scale);
    ctx.translate(vw/2,vh/2);
    const radius=Math.hypot(vw,vh)/2;
    const stars=Array.from({length:count*115},(_,i)=>{
      const angle=Math.random()*Math.PI*2;
      return {x:Math.cos(angle),y:Math.sin(angle),speed:.14+Math.random()**2*1.65,
        size:.4+Math.random()*1.6,color:i%6===0?"#ffb785":i%3?"#95ddff":"#fff"};
    });
    const glow=ctx.createRadialGradient(0,0,0,0,0,240);
    ["#fff","#c7f8ff","#51beff99","#7647ba36","#03090c00"].forEach((c,i)=>glow.addColorStop([0,.06,.22,.55,1][i],c));
    const start=performance.now();
    function draw(now){
      if(finished)return;
      const t=Math.max(0,(now-start)/1580);
      if(t>=1){canvas.remove();return}
      ctx.clearRect(-vw/2,-vh/2,vw,vh);
      ctx.globalCompositeOperation="lighter";
      const d=1-Math.pow(1-t,3);
      const fade=(1-t)**1.6;
      ctx.globalAlpha=fade;
      ctx.save();
      const k=.24+d*2;
      ctx.scale(k,k);ctx.fillStyle=glow;ctx.fillRect(-240,-240,480,480);
      ctx.scale(3,.045);ctx.fillRect(-240,-240,480,480);ctx.restore();
      for(const r of [1,.76]){
        ctx.beginPath();ctx.arc(0,0,Math.max(1,d*radius*r),0,2*Math.PI);
        ctx.strokeStyle="#89daff88";ctx.lineWidth=1.6;ctx.stroke();
      }
      for(const star of stars){
        const pos=d*radius*star.speed;
        const tail=pos*(1-.18*fade)-1;
        ctx.globalAlpha=Math.min(1,fade*2.5)*star.size/2;
        ctx.strokeStyle=star.color;ctx.lineWidth=star.size;
        ctx.beginPath();ctx.moveTo(star.x*tail,star.y*tail);ctx.lineTo(star.x*pos,star.y*pos);ctx.stroke();
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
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
    after(()=>line.remove(),650);
  }
  const visible=[],below=[];
  for(const el of pieces){
    const r=el.getBoundingClientRect();
    (r.bottom>0&&r.top<vh&&r.right>0&&r.left<vw?visible:below).push(el);
  }
  visible.sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top);
  const frames=[...shell.querySelectorAll(".central,.project-interface,.navigator-meta")];
  frames.forEach(frame=>{
    if(pieces.some(el=>frame.contains(el)))frame.classList.add("pmos-frame-hidden");
  });
  function reveal(el){
    el.closest(".pmos-frame-hidden")?.classList.remove("pmos-frame-hidden");
    el.classList.remove("pmos-build-pending");
    motion.push(el.animate([
      {opacity:0,clipPath:"inset(0 100% 0 0)",filter:"brightness(2)"},
      {opacity:1,clipPath:"inset(0 0 0 0)",filter:"brightness(1)"}
    ],{duration:630,easing:"cubic-bezier(.25,.6,.3,1)"}));
  }
  after(()=>root.classList.add("pm-entry--building"),740);
  visible.forEach((el,i)=>after(()=>{
    const r=el.getBoundingClientRect(), agent=agents[i%count];
    const x=Math.max(0,Math.min(vw-26,r.left+5)),y=Math.max(0,Math.min(vh-30,r.top+8));
    const end=Math.min(vw-26,x+r.width*.78);
    const move=(x,y,opacity)=>({transform:"translate("+x+"px,"+y+"px)",opacity});
    const duration=Math.min(760,2400*count/visible.length);
    motion.push(agent.el.animate([
      move(agent.x,agent.y,i<count?0:.65),
      {...move(x,y,1),offset:.48},
      move(end,y+6,.65)
    ],{duration,fill:"forwards",easing:"linear"}));
    agent.x=end;agent.y=y+6;
    after(()=>{trace(r,i);reveal(el)},duration*.48);
  },800+i*2400/Math.max(1,visible.length-1)));
  below.forEach((el,i)=>after(()=>reveal(el),3160+i*390/Math.max(1,below.length)));
  after(()=>root.classList.add("pm-entry--done"),4120);
  after(finish,4400);
})();
