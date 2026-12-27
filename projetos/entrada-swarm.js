// PM.OS • Cada bloco sai da fila definitivamente ao começar a montagem.
(() => {
  "use strict";
  const root=document.getElementById("pm-entry");
  const shell=document.getElementById("lab-shell");
  const u=new URL(location.href);
  const fromHome=u.searchParams.get('entrada')==='luz';
  if(fromHome){u.searchParams.delete('entrada');try{history.replaceState(history.state,'',u)}catch{}}
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  if(!root)return;
  if(!shell || reduced.matches || !root.animate || !window.IntersectionObserver ||
     getComputedStyle(root).visibility==="hidden"){root.remove();return}

  const colors=["#91d7e6","#e8aa7a","#a6e6ca","#b7a6ed","#f1b9ae","#d8ebf3"];
  const vw=innerWidth,vh=innerHeight;
  const count=vw<650?3:6;
  const burst=root.querySelector(".pm-entry__burst");
  const layer=root.querySelector(".pm-entry__agents");
  const pieces=shell.querySelectorAll(`
    .navigator-kicker, .navigator-head h1 > span, .navigator-meta > *,
    .central__heading, .central__tool, .central__telemetria > span, .central__shortcuts,
    .project-filters, .project-list > .project-row, .project-list-footer,
    .project-focus > :not(.focus-copy), .focus-copy > *,
    .pmr-intro > *, .pmr-section-top, .pmr-role-bar, .pmr-recruit-grid > *,
    .pmr-steps, .pmr-arch-grid > *, .mapa-lab__intro, .mapa-lab__grid > *,

    .lab-forward > *, .lab-footer > *
  `);
  const frames=".central,.project-interface,.navigator-meta,.pmr-section,.mapa-lab,.lab-forward,.lab-footer";
  const pending="pmos-build-pending";
  const queue=new Set(),active=new Set();
  let observer,timer,started=false,stopped=false,serial=0;
  function stop(){
    stopped=true;
    clearTimeout(timer);
    observer?.disconnect();
    queue.clear();
    for(const anim of active)anim.cancel();
    for(const el of pieces)el.classList.remove(pending);
    shell.querySelectorAll(".pmos-frame-hidden").forEach(el=>el.classList.remove("pmos-frame-hidden"));
    document.body.classList.remove("pmos-rebuilding");
    root.remove();
    layer?.remove();
    events.abort();
  }
  const events=new AbortController();
  const options={signal:events.signal};
  reduced.addEventListener("change",stop,options);
  window.addEventListener("beforeprint",stop,options);
  window.addEventListener("keydown",e=>{
    if(e.key==="Escape"||e.key==="Tab"||((e.ctrlKey||e.metaKey)&&e.key==="f"))stop();
  },options);
  function play(el,keys,config){
    const anim=el.animate(keys,config);
    active.add(anim);
    anim.oncancel=anim.onfinish=()=>active.delete(anim);
    return anim;
  }
  function build(el,r){
    queue.delete(el);
    observer.unobserve(el);
    el.closest(frames)?.classList.remove("pmos-frame-hidden");
    el.classList.remove(pending);
    const area=shell.getBoundingClientRect();
    const i=serial++,color=colors[i%count];
    const box=document.createElement("div");
    box.className="pm-entry__trace";
    const x=r.left-area.left,y=r.top-area.top;
    Object.assign(box.style,{left:x+"px",top:y+"px",width:r.width+"px",height:r.height+"px",borderColor:color});
    const a=document.createElement("div");
    a.className="pm-entry__agent";
    a.style.setProperty("--agent-color",color);
    a.innerHTML='<svg aria-hidden="true" viewBox="0 0 28 34" fill="none"><path d="M2 1v27l7.3-7.4 5.6 12 5.6-2.8-5.7-11.1h10.4L2 1Z" fill="currentColor" stroke="#071015" stroke-width="1.8"/></svg>';
    layer.append(box,a);
    const big=el.matches("h1 span")||r.height>160;
    const duration=big?1470:1120;
    const ease="cubic-bezier(.33,.08,.22,1)";
    function cue(phase){
      const rect=el.getBoundingClientRect();
      if(stopped||document.hidden||!rect.width||rect.bottom<=0||rect.top>=innerHeight)return;
      const x=(rect.left+rect.width*.5)/innerWidth;
      document.dispatchEvent(new CustomEvent("pm:build",{detail:{i,big,phase,x}}));
    }
    cue("approach");

    const top=Math.max(y,-area.top+8);
    const move=(px,py,opacity)=>({transform:"translate("+px+"px,"+py+"px)",opacity});
    const fromX=i<count?vw/2-area.left:x+Math.min(r.width*.45,95);
    const fromY=i<count?vh/2-area.top:top+62;
    play(a,[move(fromX,fromY,0),{...move(x,top,1),offset:.2,easing:ease},
      {...move(x+r.width-12,top+Math.min(r.height*.48,54),1),offset:.85},
      move(x+r.width,top+12,0)],{duration});
    play(el,[{opacity:0,clipPath:"inset(0 100% 0 0)",filter:"brightness(1.8)"},
      {opacity:1,clipPath:"inset(0 0 0 0)",filter:"brightness(1)"}],
      {delay:duration*.2,duration:duration*.65,easing:ease,fill:"backwards"});
    box.style.animationDuration=duration+"ms";
    setTimeout(()=>{box.remove();a.remove()},duration+50);
  }
  function pump(){
    timer=null;
    if(!started||stopped)return;
    try{
      const items=[];
      for(const el of queue){
        const r=el.getBoundingClientRect();
        if(r.width&&r.height&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth)
          items.push({el,r});
        else queue.delete(el);
      }
      if(!items.length)return;
      items.sort((a,b)=>a.r.top-b.r.top||a.r.left-b.r.left);
      const {el,r}=items[0];
      build(el,r);
      timer=setTimeout(pump,el.matches("h1 span")?550:245);
    }catch(error){stop();console.warn(error)}
  }
  try{
    // A camada de desenho rola com o conteúdo, sem cobrir os controles.
    shell.append(layer);
    observer=new IntersectionObserver(entries=>{
      for(const e of entries){
        if(e.isIntersecting&&e.intersectionRatio>=.001&&e.target.classList.contains(pending))queue.add(e.target);
        else queue.delete(e.target);
      }
      if(!timer&&started)pump();
    },{threshold:[0,.001]});
    document.body.classList.add("pmos-rebuilding");
    for(const el of pieces){
      el.classList.add(pending);
      el.closest(frames)?.classList.add("pmos-frame-hidden");
      observer.observe(el);
    }
    setTimeout(()=>{
      if(stopped)return;
      root.classList.add("pm-entry--building");
      started=true;
      pump();
    },fromHome?90:1280);
    setTimeout(()=>root.remove(),fromHome?660:2450);
    if(!fromHome){document.dispatchEvent(new Event("pm:burst"));supernova()}
  }catch(error){stop();console.warn(error)}

  function supernova(){
    const canvas=document.createElement("canvas");
    burst.append(canvas);
    const c=canvas.getContext("2d");
    if(!c)return;
    const scale=Math.min(devicePixelRatio,1.5);
    canvas.width=vw*scale;canvas.height=vh*scale;
    c.scale(scale,scale);c.translate(vw/2,vh/2);
    const R=Math.hypot(vw,vh)*.5, tau=Math.PI*2,rand=Math.random;
    const stars=Array.from({length:count*165},(_,i)=>{
      const angle=rand()*tau;
      return {x:Math.cos(angle),y:Math.sin(angle),speed:.08+rand()**2*1.55,
        size:.3+rand()*1.4,color:i%5===0?"#ffb175":i%3?"#96dfff":"#fff"};
    });
    // Nuvens de gás e poeira em uma textura pré-calculada.
    const gas=document.createElement("canvas");
    gas.width=gas.height=1024;
    const g=gas.getContext("2d");
    g.translate(512,512);
    g.globalCompositeOperation="lighter";
    for(let i=0;i<2200;i++){
      const a=rand()*tau;
      const wave=.75+.12*Math.sin(5*a)+.07*Math.sin(13*a)+.04*Math.sin(37*a);
      const r=410*(wave+(rand()-.6)*.32)*(.25+.75*rand()**.36);
      const x=Math.cos(a)*r,y=Math.sin(a)*r;
      const size=4+rand()**3*72;
      const grad=g.createRadialGradient(x,y,0,x,y,size);
      grad.addColorStop(0,Math.cos(3*a+r*.012)>0?"#7756ea12":i%3?"#149ef51c":"#ff81361a");
      grad.addColorStop(1,"transparent");
      g.fillStyle=grad;g.fillRect(x-size,y-size,2*size,2*size);
    }
    const glow=c.createRadialGradient(0,0,0,0,0,240);
    ["#fff","#fff8e6","#fba371bb","#4297fd55","#03090c00"].forEach((color,i)=>glow.addColorStop([0,.055,.15,.46,1][i],color));
    const start=performance.now();
    function draw(now){
      if(stopped)return;
      const t=Math.max(0,(now-start)/2350);
      if(t>=1)return;
      c.clearRect(-vw/2,-vh/2,vw,vh);
      c.globalCompositeOperation="lighter";
      const d=1-(1-t)**3,fade=(1-t)**1.6;
      const size=R*(.05+d*1.45);
      c.globalAlpha=Math.min(.94,fade*1.9);
      c.drawImage(gas,-size,-size,size*2,size*2);
      c.save();
      c.rotate(-.21);
      for(let i=0;i<3;i++){
        const radius=Math.max(1,R*(1-(1-t)**(2+i))*.95);
        c.beginPath();c.ellipse(0,0,radius,radius*(i===2?.21:1),0,0,tau);
        c.strokeStyle=i===2?"#ffc59a":"#a0deff88";c.lineWidth=i===2?2:1;
        c.shadowBlur=14;c.shadowColor=c.strokeStyle;c.stroke();
      }
      c.restore();
      for(const star of stars){
        const pos=d*R*star.speed;
        const tail=pos*(1-.2*fade)-1;
        c.globalAlpha=Math.min(1,fade*2.8)*star.size*.56;
        c.strokeStyle=star.color;c.lineWidth=star.size;
        c.beginPath();c.moveTo(star.x*tail,star.y*tail);c.lineTo(star.x*pos,star.y*pos);c.stroke();
      }
      c.save();
      const k=.19+Math.sin(Math.PI*Math.sqrt(t))*1.25;
      c.globalAlpha=Math.min(1,fade*2);
      c.scale(k,k);c.fillStyle=glow;c.fillRect(-240,-240,480,480);
      c.scale(3,.038);c.fillRect(-240,-240,480,480);c.restore();
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }
})();
