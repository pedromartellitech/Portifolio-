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
    if(master)master.gain.value=enabled ? .32 : 0;
  }
  read();render();button.hidden=false;
  addEventListener('pageshow',()=>{read();render()});
  addEventListener('storage',e=>{if(e.key===key){read();render()}});
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  function init(){
    if(!ctx){
      ctx=new Audio();
      master=ctx.createGain();master.connect(ctx.destination);render();
      noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
      const data=noise.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    }
    if(ctx.state!=="running")ctx.resume().catch(()=>{});
  }
  function pulse(from,to,duration,volume,delay=0,air=false){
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
    node.connect(gain);gain.connect(master);src.start(t);src.stop(t+duration+.01);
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
    pulse(240,36,.96,.58);
    pulse(3500,88,1.65,.57,.008,true);
    pulse(125,42,1.32,.23,.072);
    pulse(900,4200,.9,.09,.14,true);
  }));
  document.addEventListener("pm:build",({detail:{i,big}})=>live(()=>{
    const f=1+(i*37%11)*.046;
    pulse(330*f,135,.085,.13);
    pulse(1300*f,3500,.078,.115,.009,true);
    pulse(470*f,big?1300:810,big ? .32 : .15,big ? .09 : .052,.025);
    if(big)pulse(1500,360,.18,.13,.16,true);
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
        pulse(180,3600,.49,.48,0,true);pulse(82,230,.45,.18);
        pulse(170,42,.32,.48,.36);pulse(3400,160,.32,.38,.36,true);
      }else if(el.matches("summary")&&!el.closest("details").open){
        pulse(280*f,860,.14,.21);pulse(1800,950,.13,.12,.044,true);
      }else if(el.hasAttribute("download")){
        pulse(1350,360,.14,.19);pulse(550,890,.23,.19,.095);
      }else if(el.matches(".project-row,#explore-project,.contato-item")){
        pulse(240*f,96,.16,.32);pulse(580,1550*f,.17,.2,.012,true);
      }else if(el.matches(".filter,.pmr-role,.pmr-step,select")){
        pulse(1950*f,720,.045,.12);pulse(390*f,290,.07,.25,.022);
      }else if(el.matches(".mapa-lab__no,.pmr-node,#abrir-mapa")){
        pulse(780*f,1240*f,.19,.18);pulse(1700*f,940,.18,.06,.065);
      }else if(el.matches('[id*="close"],[aria-expanded="true"],details[open] summary,.lab-return,.lab-brand,[data-fechar-painel],[data-close-portfolio-viewer]')){
        pulse(600*f,180,.125,.2);
      }else if(el.matches('input,textarea,#abrir-terminal,form')){
        pulse(2600,870,.064,.32,0,true);pulse(340*f,175,.062,.19);
      }else if(el.matches("a")){
        pulse(410*f,720*f,.118,.2);pulse(2200,1100,.06,.12,0,true);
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
