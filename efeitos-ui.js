// Efeitos de interface sintetizados localmente após a interação.
(()=>{
  const button=document.querySelector('#pm-fx');
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!button||!Audio)return;
  const key="pm.ui.fx";
  let ctx,master,noise,last=-Infinity,enabled=true;
  const read=()=>{try{enabled=localStorage.getItem(key)!=="off"}catch{}};
  function render(){
    const labels={pt:["Silenciar efeitos","Ativar efeitos"],en:["Mute sound effects","Enable sound effects"],zh:["关闭音效","开启音效"]};
    const pair=labels[document.documentElement.lang.slice(0,2)]||labels.pt;
    button.title=pair[enabled?0:1];
    button.setAttribute("aria-label",button.title);
    button.setAttribute("aria-pressed",String(enabled));
    if(master){master.gain.setTargetAtTime(enabled ? .34 : 0,ctx.currentTime,.008);if(!enabled)silence()}
  }
  read();render();button.hidden=false;
  addEventListener('pageshow',()=>{read();render()});
  addEventListener('storage',e=>{if(e.key===key){read();render()}});
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  const voices=new Set();
  let pan=0,lastBuild=-Infinity,lastScroll=-Infinity;
  addEventListener("scroll",()=>lastScroll=performance.now(),{passive:true});
  function silence(){
    for(const src of voices){try{src.stop()}catch{}}
    voices.clear();
  }
  document.addEventListener("visibilitychange",()=>{if(document.hidden)silence()});
  if(window.matchMedia)matchMedia("(prefers-reduced-motion: reduce)").addEventListener?.("change",silence);
  function init(){
    if(!ctx){
      ctx=new Audio();
      master=ctx.createGain();
      const compressor=ctx.createDynamicsCompressor();
      compressor.threshold.value=-18;compressor.knee.value=9;compressor.ratio.value=5;
      compressor.attack.value=.003;compressor.release.value=.12;
      master.connect(compressor);compressor.connect(ctx.destination);render();
      noise=ctx.createBuffer(1,2*ctx.sampleRate,ctx.sampleRate);
      const data=noise.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    }
    if(ctx.state!=="running")ctx.resume().catch(()=>{});
  }
  function pulse(from,to,duration,volume,delay=0,air=false){
    if(voices.size>=16)return;
    const t=ctx.currentTime+delay;
    const src=air?ctx.createBufferSource():ctx.createOscillator();
    const gain=ctx.createGain();
    let node=src;
    if(air){
      src.buffer=noise;
      node=ctx.createBiquadFilter();node.type="bandpass";node.Q.value=.85;
      src.connect(node);
    }
    node.frequency.setValueAtTime(from,t);
    node.frequency.exponentialRampToValueAtTime(to,t+duration);
    gain.gain.setValueAtTime(.0001,t);
    gain.gain.exponentialRampToValueAtTime(volume,t+Math.min(duration*.16,.064));
    gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
    node.connect(gain);
    if(pan&&ctx.createStereoPanner){
      const out=ctx.createStereoPanner();out.pan.value=pan;gain.connect(out);out.connect(master);
    }else gain.connect(master);
    voices.add(src);src.onended=()=>voices.delete(src);
    src.start(t);src.stop(t+duration+.01);
  }
  // Não acumular sons enquanto o navegador bloqueia o áudio.
  function live(callback){
    if(!enabled||document.hidden)return;
    try{
      init();
      if(ctx.state==="running")callback();
      else{
        const now=performance.now();
        ctx.resume().then(()=>{
          if(enabled&&!document.hidden&&performance.now()-now<140)callback();
        }).catch(()=>{});
      }
    }catch{}
  }
  document.addEventListener("pm:burst",()=>live(()=>{
    pulse(175,43,.82,.59);
    pulse(88,39,1.48,.3,.05);
    pulse(2600,105,1.6,.61,0,true);
    for(const side of [-1,1]){
      pan=side*.54;
      pulse(540,2800,.94,.19,.1+side*.035,true);
      pulse(1500,280,1.15,.11,.36+side*.09,true);
    }
    pan=0;
  }));
  document.addEventListener("pm:build",({detail:{i,big,phase,x}})=>live(()=>{
    const time=performance.now();
    const quick=time-lastScroll<210;
    const f=.9+(i*37%13)*.022;
    const level=(quick ? .45 : 1)*(big ? 1 : .74);
    if(phase==="approach" && (quick||voices.size>7))return;
    if(phase==="lock" && (time-lastBuild<100||voices.size>11))return;
    if(phase==="done" && (quick||voices.size>8||!big))return;
    pan=Math.max(-.42,Math.min(.42,(x-.5)*.84));
    if(phase==="approach"){
      pulse(410*f,1800*f,big ? .32 : .25,.15*level,0,true);
      if(big)pulse(92*f,185*f,.26,.067*level);
    }else if(phase==="lock"){
      lastBuild=time;
      pulse(310*f,96,.13,.25*level);
      pulse(2450*f,840,.065,.24*level,.005,true);
      pulse(680*f,430*f,.094,.086*level,.025);
      if(big)pulse(980,1680,.36,.095*level,.06,true);
    }else{
      pulse(1160*f,870*f,.17,.054*level);
      pulse(225*f,158,.132,.105*level,.007);
    }
    pan=0;
  }));
  function sound(el){
    if(!enabled||performance.now()-last<55)return;
    last=performance.now();
    try{
      init();
      const id=el.id||el.dataset.i18n||el.getAttribute("href")||el.dataset.project||el.dataset.area||el.textContent.trim().slice(0,24);
      let hash=0;for(const c of id)hash=(hash*31+c.charCodeAt(0))%177;
      const f=1+hash/600;
      if(el.id==="project-lab-watch-intro"){
        pulse(180,2700,.6,.41,0,true);pulse(84,215,.6,.2);
        pulse(180,57,.2,.39,.52);pulse(2200,380,.17,.33,.52,true);
      }else if(el.matches("summary")&&!el.closest("details").open){
        pulse(280*f,860,.14,.21);pulse(1800,950,.13,.12,.044,true);
      }else if(el.hasAttribute("download")){
        pulse(1350,360,.14,.19);pulse(550,890,.23,.19,.095);
      }else if(el.matches(".project-row,#explore-project,.contato-item")){
        pulse(240*f,96,.16,.32);pulse(580,1550*f,.17,.2,.012,true);
      }else if(el.matches(".filter,.pmr-role,.pmr-step,select")){
        pulse(1370*f,580,.045,.115);pulse(390*f,290,.07,.25,.022);
      }else if(el.matches(".mapa-lab__no,.pmr-node,#abrir-mapa")){
        pulse(350*f,625*f,.16,.16);pulse(1420*f,710,.12,.19,.029,true);
      }else if(el.matches('[id*="close"],[aria-expanded="true"],details[open] summary,.lab-return,.lab-brand,[data-fechar-painel],[data-close-portfolio-viewer]')){
        pulse(600*f,180,.125,.2);
      }else if(el.matches('input,textarea,#abrir-terminal,form')){
        pulse(2600,870,.064,.32,0,true);pulse(340*f,175,.062,.19);
      }else if(el.matches("a")){
        pulse(430*f,215,.09,.19);pulse(1950,750,.078,.18,0,true);pulse(720*f,560,.09,.045,.021);
      }else{
        pulse(660*f,440,.09,.19);pulse(220*f,330,.095,.18,.012);
      }
    }catch{} // A navegação continua mesmo sem dispositivo de áudio.
  }
  for(const type of ["pointerdown","touchend","keydown"]){
    document.addEventListener(type,e=>{
      if(e.isTrusted&&enabled&&ctx&&ctx.state==="suspended")ctx.resume().catch(()=>{});
    },{passive:true,capture:true});
  }
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape")silence();
  });
  document.addEventListener("click",e=>{
    const el=e.target.closest?.("a[href],button,summary,input,textarea,[role=button],[data-close-portfolio-viewer]");
    if(!el||!e.isTrusted||el.matches(':disabled,[aria-disabled=true]'))return;
    if(el===button){
      enabled=!enabled;
      try{localStorage.setItem(key,enabled?"on":"off")}catch{}
      render();
    }
    sound(el);
  },true);
  document.addEventListener("change",e=>{if(e.target.matches("select"))sound(e.target)},true);
  document.addEventListener("submit",e=>sound(e.target),true);
})();
