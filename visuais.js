(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const nav=document.querySelector('header nav');
 if(nav){
   const measure=()=>document.documentElement.style.setProperty('--nav-h',nav.closest('header').offsetHeight+10+'px');
   measure();
   if(window.ResizeObserver)new ResizeObserver(measure).observe(nav);
   addEventListener('resize',measure);
   nav.addEventListener('click',e=>{
     const a=e.target.closest('a[href^="#"]');if(!a)return;
     const target=document.getElementById(a.hash.slice(1));if(!target)return;
     nav.querySelectorAll('[aria-current]').forEach(t=>t.removeAttribute('aria-current'));
     a.setAttribute('aria-current','location');
     target.classList.remove('pm-arrive');void target.offsetWidth;target.classList.add('pm-arrive');
     if(!reduce.matches&&a.animate)a.animate([{color:'#fff'},{color:'#efa783'}],{duration:550});
   });
 }
 // Camada leve para ambientes sem WebGL ou sem acesso às bibliotecas externas.
 function fallback(host){
   if(!host||host.querySelector('canvas'))return;
   const c=document.createElement('canvas'),ctx=c.getContext('2d');
   if(!ctx)return;
   c.dataset.pmLite='';c.setAttribute('aria-hidden','true');
   c.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:.64';
   host.prepend(c);
   let visible=true,frame,last=0;
   const field=Array.from({length:innerWidth<680?32:66},()=>[Math.random(),Math.random(),Math.random()*6.28]);
   function draw(t){
     if(!visible||document.hidden)return;
     if(!reduce.matches)frame=requestAnimationFrame(draw);
     if(t-last<47&&last)return;
     last=t;
     const w=host.clientWidth,h=host.clientHeight;
     if(!w||!h)return;
     if(c.width!==w||c.height!==h){c.width=w;c.height=h}
     ctx.clearRect(0,0,w,h);
     const pts=field.map(([x,y,k])=>[x*w+24*Math.sin(t*.00045+k),y*h+30*Math.cos(t*.00026+2*k)]);
     pts.forEach(([x,y],i)=>{
       ctx.fillStyle=i%5?'#76b3c0':'#e69774';ctx.fillRect(x,y,1.8,1.8);
       for(let j=0;j<i;j++){
         const [u,v]=pts[j],d=Math.hypot(x-u,y-v);
         if(d<165){ctx.strokeStyle='rgba(118,176,193,'+(.32*(1-d/165))+')';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()}
       }
     });
   }
   function restart(){cancelAnimationFrame(frame);last=0;draw(performance.now())}
   if(window.IntersectionObserver)new IntersectionObserver(([e])=>{visible=e.isIntersecting;restart()}).observe(host);
   document.addEventListener('visibilitychange',restart);
   reduce.addEventListener?.('change',restart);
   restart();
 }
 if(!reduce.matches){
   // Sem aceleração gráfica, mantenha movimento leve por Canvas 2D.
   let gpu=false;
   try{
     const probe=document.createElement('canvas').getContext('webgl');
     gpu=!!probe;
     probe?.getExtension('WEBGL_lose_context')?.loseContext();
   }catch{}
   const hosts=()=>document.querySelectorAll('#inicio,#project-lab-particles,#contato-vanta,#lab-vanta-net');
   const ensure=()=>hosts().forEach(fallback);
   document.addEventListener('webglcontextlost',event=>{
      for(const host of hosts())if(host.contains(event.target)){
        event.target.remove();fallback(host);break;
      }
   },true);
   window.addEventListener('pageshow',e=>{if(e.persisted)ensure()});
   const load=url=>new Promise(resolve=>{
     const js=document.createElement('script');
     js.src=url;js.async=false;js.onload=js.onerror=resolve;document.head.append(js);
   });
   Promise.race([Promise.all((window.pmVisuals||[]).filter(url=>gpu||url.includes('tsparticles')).map(load)),new Promise(done=>setTimeout(done,2900))]).then(()=>{
     document.dispatchEvent(new Event('pm:visuals'));
     setTimeout(ensure,300);
   });
 }
})();
