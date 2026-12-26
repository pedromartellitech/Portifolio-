/* PM.OS — Explosão e reconstrução do laboratório em 1,5 s. Sem dependências. */
(() => {
  'use strict';
  const root = document.getElementById('pm-entry');
  const grid = document.getElementById('pm-entry-grid');
  const agentsLayer = document.getElementById('pm-entry-agents');
  const skip = document.getElementById('pm-entry-skip');
  if (!root || !grid || !agentsLayer) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) { root.remove(); return; }
  let finished = false;
  const timeouts = [];
  const after = (fn, delay) => { const id = setTimeout(fn, delay); timeouts.push(id); return id; };
  const cols = innerWidth < 641 ? 4 : 6;
  const rows = innerWidth < 641 ? 6 : 4;
  const tiles = [];
  const tilesFragment = document.createDocumentFragment();
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const tile = document.createElement('span');
      tile.className = 'pm-entry__tile';
      tile.setAttribute('aria-hidden', 'true');
      tilesFragment.appendChild(tile);
      const distance = Math.hypot((x + .5 - cols / 2) / cols, (y + .5 - rows / 2) / rows);
      tiles.push({tile, delay: Math.round(310 + distance * 1150 + ((x * 23 + y * 43) % 100))});
    }
  }
  grid.appendChild(tilesFragment);
  const blast = document.getElementById('pm-entry-burst');
  if (blast) {
    for (let n = 0; n < 14; n++) {
      const ray = document.createElement('i');
      ray.className = 'pm-entry__ray';
      ray.style.setProperty('--angle', n * (360 / 14) + 'deg');
      blast.appendChild(ray);
    }
  }
  const palette = [
    ['PM.OS / CORE','#79b7c8'], ['FRONT-END','#e9ad78'], ['DADOS / BI','#8dd5b5'],
    ['ARQUITETURA','#bc9be0'], ['INTERFACE / UI','#d99c9e'], ['SISTEMA / LAB','#a4dae6']
  ];
  if (document.documentElement.clientWidth < 640) palette.length = 4;
  palette.forEach(([label,color], n) => {
    const cursor = document.createElement('div');
    cursor.className = 'pm-entry__agent';
    cursor.style.setProperty('--agent-color',color);
    cursor.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 30" fill="none"><path d="M3 2v22l5.7-6 4.2 9 4.2-2-4.5-8.4h8L3 2Z" fill="currentColor" stroke="#061014" stroke-width="1.5"/></svg><span></span>';
    cursor.querySelector('span').textContent = label;
    agentsLayer.appendChild(cursor);
    const width = Math.max(320,document.documentElement.clientWidth);
    const height = Math.max(360,document.documentElement.clientHeight);
    const startX = width * (.08 + n * .15);
    const startY = height * (.72 - (n % 3) * .18);
    const endX = width * (.78 - (n % 4) * .19);
    const endY = height * (.24 + (n % 4) * .16);
    cursor.animate([
      {transform:`translate(${startX}px,${startY}px)`,opacity:0,offset:0},
      {transform:`translate(${width*.47}px,${height*.5}px)`,opacity:1,offset:.28},
      {transform:`translate(${endX}px,${endY}px)`,opacity:1,offset:.85},
      {transform:`translate(${endX+18}px,${endY-10}px)`,opacity:0,offset:1}
    ], {duration:1000, delay:120+n*60, fill:'both',easing:'cubic-bezier(.23,.7,.32,1)'});
  });
  function finish() {
    if (finished) return;
    finished = true;
    timeouts.forEach(clearTimeout);
    tiles.forEach(({tile}) => tile.classList.add('pm-entry__tile--built'));
    root.classList.add('pm-entry--done');
    after(() => root.remove(), 250);
    // A reconstrução também alcança os outros módulos conforme entram na tela.
    const sections = document.querySelectorAll('.lab-header,.navigator-head,.central,.project-interface,.mapa-lab,.pmr-section,.pmos-essay,.lab-footer');
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(({target,isIntersecting}) => {
        if (!isIntersecting) return;
        observer.unobserve(target);
        if (target.animate) {
          target.animate([{opacity:.77,filter:'brightness(1.35)'},{opacity:1,filter:'brightness(1)'}],
            {duration:310,easing:'ease-out'});
        }
      });
    },{threshold:.12});
    sections.forEach(section=>observer.observe(section));
  }
  tiles.forEach(({tile,delay})=>after(()=>tile.classList.add('pm-entry__tile--built'),delay));
  after(finish,1560);
  const fallback = setTimeout(finish,2600);
  timeouts.push(fallback);
  skip?.addEventListener('click',finish,{once:true});
  addEventListener('pagehide',finish,{once:true});
  document.addEventListener('visibilitychange',()=>{if (document.hidden) finish();},{once:true});
})();