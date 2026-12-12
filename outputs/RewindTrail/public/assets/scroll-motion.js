/* Shared document scrolling. The native viewport remains the scroll container. */
(() => {
  const { gsap, ScrollTrigger, Lenis } = window;
  if (!gsap || !ScrollTrigger || !Lenis) return;
  gsap.registerPlugin(ScrollTrigger);
  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', () => {
    const lenis = new Lenis({
      autoRaf: false, lerp: .13, syncTouch: false, allowNestedScroll: true,
      stopInertiaOnNavigate: true,
      prevent: el => el.matches('dialog[open], #sitenav.is-open, textarea, select')
    });
    const tick = seconds => lenis.raf(seconds * 1000);
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tick);
    // Keys, anchors and the rail/film buttons keep their own native destinations.
    const events = new AbortController();
    const resetMomentum = () => { if (lenis.isScrolling === 'smooth') lenis.reset(); };
    for (const event of ['pointerdown','keydown','focusin','hashchange']) {
      window.addEventListener(event, resetMomentum, {capture:true,signal:events.signal});
    }
    window.addEventListener('scroll', () => {
      // A native jump (find-in-page, fragment or chapter) supersedes wheel inertia.
      if (lenis.isScrolling === 'smooth' && Math.abs(scrollY-lenis.animatedScroll)>2) lenis.reset();
    }, {passive:true,signal:events.signal});
    const header = document.querySelector('.mast');
    gsap.fromTo(header, {'--reading':0}, {
      '--reading':1, ease:'none',
      scrollTrigger:{id:'document-reading',start:0,end:()=>Math.max(1,ScrollTrigger.maxScroll(window)),scrub:true}
    });

    // Clamp the first/last section ranges so their resting states are reachable.
    function travel(target, trigger, from, to, start='top 94%', end='top 63%') {
      gsap.fromTo(target,from,{...to,ease:'none',
        scrollTrigger:{trigger,start:'clamp('+start+')',end:'clamp('+end+')',scrub:true}
      });
    }

    // Existing print and photographic studies use their own camera angle and artwork.
    document.querySelectorAll('.opening .plate,.opening .specimen,.productproof figure').forEach(figure=>{
      travel(figure,figure,{'--camera':.8,'--angle':'4.8deg','--drift':'32px'},
        {'--camera':-.8,'--angle':'-4.8deg','--drift':'-32px'},'top bottom','bottom top');
    });
    // Fan the inspection records and archive folders along their own axes.
    // Individual translate preserves the printed plate's perspective transform.
    document.querySelectorAll('.stacklayers,.folders,.ribbons').forEach(group=>{
      const plate=group.closest('figure');
      [...group.children].forEach((sheet,index)=>{
        const step=index-(group.children.length-1)/2;
        const spread=group.matches('.ribbons') ? (step*24)+'px 0px' : (step*9)+'px '+(step*15)+'px';
        travel(sheet,plate,{translate:'0px 0px'},{translate:spread},'top 88%','bottom 28%');
      });
    });
    document.querySelectorAll('.productproof figure img,.pilot-photo img').forEach(image=>{
      travel(image,image.parentElement,{scale:1.075,clipPath:'inset(0% 0% 0% 5%)'},
        {scale:1,clipPath:'inset(0% 0% 0% 0%)'},'top 97%','center 55%');
    });
    const titles = '.shead h2,.reviewhead h2,.spread h2,.editorial>h2,.evalsplit h2,.productproof h2,.intake h2,.pricepage h1,.access h1,.desktitle h1,.opening h1,.policy h1,.pilot-copy h2';
    document.querySelectorAll(titles).forEach(title=>{
      travel(title,title,{y:16,opacity:.72},{y:0,opacity:1},'top 96%','top 68%');
    });
    document.querySelectorAll('.ledger article,.indexlist>a,.policy article').forEach(row=>{
      const title=row.querySelector('h2,h3');
      if(title) travel(title,row,{x:-12,opacity:.68},{x:0,opacity:1},'top 94%','top 67%');
    });
    document.querySelectorAll('.intake form,.deskbottom,.tablewrap,.scope-notes,.foot-signature').forEach(panel=>{
      panel.classList.add('scroll-rule');
      travel(panel,panel,{'--rule-length':0},{'--rule-length':1},'top 96%','top 55%');
    });

    // Stage each local diagram when its own container crosses the viewport.
    const observed = document.querySelectorAll('.mobile-ex,.exhibit,#review,.review-note,.subscription,.pilot-invite,.foot-signature,.foot-directory');
    observed.forEach(el=>ScrollTrigger.create({trigger:el,start:'top 95%',end:'bottom 5%',toggleClass:{targets:el,className:'in-view'}}));
    // Details, form feedback and the workbench can change document height after load.
    let refreshFrame=0,oldHeight=document.body.offsetHeight;
    const refreshSoon=()=>{
      if(!refreshFrame)refreshFrame=requestAnimationFrame(()=>{refreshFrame=0;lenis.resize();ScrollTrigger.refresh()});
    };
    const resize=new ResizeObserver(()=>{
      const h=document.body.offsetHeight;
      if(h!==oldHeight){oldHeight=h;refreshSoon()}
    });
    resize.observe(document.body);
    window.addEventListener('pageshow',refreshSoon,{signal:events.signal});
    document.fonts.ready.then(()=>{if(!events.signal.aborted) refreshSoon()});
    return () => {
      events.abort();resize.disconnect();cancelAnimationFrame(refreshFrame);
      gsap.ticker.remove(tick);lenis.destroy();
      observed.forEach(el=>el.classList.remove('in-view'));
      document.querySelectorAll('.scroll-rule').forEach(el=>el.classList.remove('scroll-rule'));
    };
  });
})();
