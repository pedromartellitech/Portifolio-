(()=>{
 const nav=document.querySelector('header nav');
 if(!nav)return;
 const menu=document.getElementById('pm-menu'),links=document.getElementById('pm-links');
 if(!menu||!links)return;
 nav.classList.add('pm-compact');
 const media=matchMedia('(max-width:1120px)');
 const opened=()=>menu.getAttribute('aria-expanded')==='true';
 function toggle(on){
   links.classList.toggle('pm-visible',on);
   menu.setAttribute('aria-expanded',String(on));
   const names={pt:['Abrir menu','Fechar menu'],en:['Open menu','Close menu'],zh:['打开菜单','关闭菜单']};
   menu.setAttribute('aria-label',(names[document.documentElement.lang.slice(0,2)]||names.pt)[Number(on)]);
   if(on&&links.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches)
     links.animate([{opacity:0,transform:'translateY(-9px)'},{opacity:1,transform:'none'}],{duration:170,easing:'ease-out'});
 }
 toggle(false);
 menu.addEventListener('click',()=>toggle(!opened()));
 links.addEventListener('click',e=>{
   const a=e.target.closest('a');
   if(!a||!opened())return;
   toggle(false);
   const target=document.getElementById(a.hash.slice(1));
   if(target){target.tabIndex=-1;target.focus({preventScroll:true})}
 });
 document.addEventListener('pointerdown',e=>{if(opened()&&!nav.contains(e.target))toggle(false)});
 document.addEventListener('focusin',e=>{if(opened()&&!nav.contains(e.target))toggle(false)});
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&opened()){toggle(false);menu.focus()}
 });
 media.addEventListener?.('change',()=>toggle(false));
 document.getElementById('site-language')?.addEventListener('change',()=>toggle(false));
 window.addEventListener('pageshow',()=>toggle(false));
 // No teclado, o primeiro link deve ser alcançado logo após abrir o menu.
 menu.addEventListener('keydown',e=>{
   if(opened()&&e.key==='Tab'&&!e.shiftKey){e.preventDefault();links.querySelector('a').focus()}
 });
 links.addEventListener('keydown',e=>{
   if(opened()&&e.key==='Tab'&&!e.shiftKey&&e.target===links.lastElementChild.querySelector('a')){
     toggle(false);
     const first=document.querySelector('main a[href]');if(first){e.preventDefault();first.focus()}
   }
 });
})();
window.pmNova=function(burst){
    const vw=innerWidth,vh=innerHeight,count=vw<650?3:6;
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
    for(let i=0;i<(vw<650?950:1800);i++){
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
      if(!canvas.isConnected)return;
      const t=Math.max(0,(now-start)/1610);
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
;
