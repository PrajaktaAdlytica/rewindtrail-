(() => {
  const dialog = document.querySelector('#entrance');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const preview = new URLSearchParams(location.search).get('entrance') === 'preview';
  const seenKey = 'rewindtrail-entry-seen';
  if (!dialog.showModal || reduced.matches || location.hash || scrollY > 2 || document.hidden) return;
  if (performance.getEntriesByType('navigation')[0]?.type === 'back_forward') return;
  try {
    if (!preview && sessionStorage.getItem(seenKey)) return;
    sessionStorage.setItem(seenKey, '1');
  } catch { /* The entrance also works without storage. */ }

  const root = document.documentElement;
  const events = new AbortController();
  const signal = events.signal;
  const duration = 2670;
  const clamp = n => Math.max(0, Math.min(1, n));
  const ease = n => { const u = clamp(n); return u*u*(3-2*u); };
  const mix = (a,b,u) => a + (b-a)*u;
  let camera, stage, screen, frame, started, timeout, shot;

  function prepareFrame() {
    const frameRect = stage.getBoundingClientRect();
    const screenRect = screen.getBoundingClientRect();
    const {width:w,height:h} = frameRect;
    const {width:sw,height:sh} = screenRect;
    const top = screenRect.top-frameRect.top;
    const align = parseFloat(getComputedStyle(screen).getPropertyValue('--align')) / 100;
    // At the end these bounds reproduce the hero video's native object-fit:cover.
    const scale = Math.max(sw / 1536, sh / 864);
    const width = 1536 * scale, height = 864 * scale;
    const endX = (sw-width)*align, endY = top+(sh-height)*.5;
    const openingH = sh < h*.85 ? Math.min(h*.72,w*1.17) : h;
    const openingY = (h-openingH)*.5;
    const hallScale = Math.max(w/1664,openingH/936);
    // The live film occupies this exact rectangle in the extended factory plate.
    const startX = (w-1664*hallScale)*.67+430*hallScale;
    const startY = openingY+(openingH-936*hallScale)*.5+240*hallScale;
    shot = {w,h,sw,sh,top,width,height,endX,endY,openingH,openingY,
      startX,startY,startScale:960*hallScale/width};
    camera.style.setProperty('--camera-width', width+'px');
    camera.style.setProperty('--camera-height', height+'px');
  }
  function finish(natural = false) {
    if (!dialog.open) return;
    events.abort(); clearTimeout(timeout); cancelAnimationFrame(frame);
    if (natural === true && !reduced.matches) {
      root.classList.add('entry-landed');
      setTimeout(() => root.classList.remove('entry-landed'), 1050);
    }
    root.classList.remove('entry-framing');
    for (const name of ['--entry-mark','--entry-mark-offset','--entry-shade']) root.style.removeProperty(name);
    stage?.style.removeProperty('--entry-matte');
    screen?.style.removeProperty('--entry-window');
    camera?.removeAttribute('style');
    dialog.close();
    if (!dialog.classList.contains('joining')) dialog.dispatchEvent(new Event('heroentry'));
  }
  function draw(now) {
    const t = now-started;
    const s = shot;
    // One acceleration and one deceleration all the way to the hero's native crop.
    const u = clamp(t/2480);
    const p = u*u*u*(10+u*(-15+6*u));
    const z = Math.exp(mix(Math.log(s.startScale),0,p));
    const x = mix(s.startX,s.endX,p), y = mix(s.startY,s.endY,p);
    camera.style.transform = 'translate3d('+x+'px,'+(y-s.top)+'px,0) scale('+z+')';
    const fullY = mix(s.openingY,s.top,p), fullH = mix(s.openingH,s.sh,p);
    const halfH = mix(1.5,fullH/2,ease((t-100)/625));
    const midY = fullY+fullH/2;
    const side = s.w*.46*(1-ease(t/420));
    screen.style.setProperty('--entry-window','inset('+(midY-halfH-s.top)+'px '+side+'px '+(s.top+s.sh-midY-halfH)+'px '+side+'px)');
    const light = 1-ease((t-160)/660);
    stage.style.setProperty('--entry-matte','rgb('+[16+222*light,21+216*light,23+209*light].join(' ')+')');
    camera.style.setProperty('--edge-alpha',ease((t-1920)/700));
    const mark = ease((t-760)/740);
    root.style.setProperty('--entry-mark',mark);
    root.style.setProperty('--entry-mark-offset',(1-mark)*5+'px');
    root.style.setProperty('--entry-shade',ease((t-1740)/880));
    if (t>=340 && !dialog.classList.contains('joining')) {
      dialog.classList.add('joining');
      dialog.dispatchEvent(new Event('heroentry'));
    }
    if (t>=duration) { finish(true); return; }
    frame=requestAnimationFrame(draw);
  }
  async function start() {
    stage=document.querySelector('.cinema'); screen=stage.querySelector('.screen');
    camera=screen.querySelector('.reel-camera');
    const hall=camera.querySelector('.hall-extension');
    hall.src='assets/entry-hall.webp';
    try { await hall.decode(); } catch { finish(); return; }
    if (!dialog.open) return;
    prepareFrame(); started=performance.now();
    dialog.classList.add('showing'); draw(started);
    window.addEventListener('resize',prepareFrame,{signal});
  }
  root.classList.add('entry-framing'); dialog.showModal();
  timeout=setTimeout(finish,5200);
  document.addEventListener('DOMContentLoaded',start,{once:true,signal});
  for (const event of ['pagehide','hashchange','wheel','touchmove','scroll']) {
    window.addEventListener(event,finish,{passive:true,signal});
  }
  window.addEventListener('keydown',e=>{
    if (['Escape','Tab','Enter',' ','ArrowDown','ArrowUp','PageDown','PageUp','Home','End'].includes(e.key)) {
      if (['Escape','Enter',' '].includes(e.key)) e.preventDefault();
      finish();
    }
  },{signal});
  dialog.querySelector('button').addEventListener('click',finish,{signal});
  dialog.addEventListener('cancel',e=>{e.preventDefault();finish();},{signal});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)finish();},{signal});
  reduced.addEventListener('change',e=>{if(e.matches)finish();},{signal});
})();
