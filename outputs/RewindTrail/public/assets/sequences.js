/* Photography, moving source overlays and the product rail follow native scroll. */
(() => {
 const root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const wide=matchMedia('(min-width:850px) and (min-height:625px)');
 const shot=document.querySelector('.sequence'),suite=document.querySelector('.suite-stage');
 const rail=suite?.querySelector('.rail'),cards=rail?[...rail.children]:[];
 const clamp=x=>Math.min(1,Math.max(0,x));
 const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
 let lastAuto=-1,manual=false;
 const followers=document.querySelectorAll('.record-layout,.trace-chapter,.review,.editorial,.evalsplit,.quote,.trace-chapter article,.custody-scroll,.custody-scroll article,.editorial .indexlist a,.suite-stage .offer');
 function choose(n){
  if(!shot)return;
  const key=shot.dataset.sequence,note=shot.querySelector('.shot-note'),buttons=shot.querySelectorAll('[data-pos]');
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(n===i)));
  note.textContent=note.dataset.notes.split('|')[n];
  const value=shot.querySelector('[data-value]');
  if(value)value.innerHTML=(key==='map'?(n?160:0):(n?840:120))+' <em>m</em>';
  if(key==='map')shot.style.setProperty('--mark',n?'16%':'0%');
  if(key==='disposition')shot.querySelectorAll('.slitlane').forEach((r,i)=>r.classList.toggle('selected',i===n));
  if(key==='evidence'){for(const [s,v] of [['title',n?'Open item':'Reviewed finding'],['roll',n?'C':'A'],['m',n?'120 / 840 m':'120 m'],['status',n?'Unresolved':'Restricted']])shot.querySelector('[data-sheet-'+s+']').textContent=v}
 }
 shot?.querySelectorAll('[data-pos]').forEach((button,i)=>button.onclick=()=>{manual=true;choose(i)});
 if(shot)choose(shot.dataset.sequence==='map'?1:0);
 function pinnedRange(section,stage,draw,id){
  ScrollTrigger.create({
   id,trigger:section,start:()=>'top '+(parseFloat(getComputedStyle(stage).top)||0)+'px',
   end:()=>'+='+Math.max(1,section.offsetHeight-stage.offsetHeight),
   onUpdate:self=>draw(self.progress),onRefresh:self=>draw(self.progress)
  });
 }
 function shotProgress(p){
  shot.style.setProperty('--p',p.toFixed(4));shot.style.setProperty('--read',ease((p-.10)/.77).toFixed(4));
  const key=shot.dataset.sequence;
  const n=key==='map'?1:key==='disposition'?(p>.69?2:p>.33?1:0):key==='reconcile'?+(p>.52):0;
  if(n!==lastAuto){if(!manual)choose(n);lastAuto=n}
 }
 function follow(el,self){
  const p=self.progress;
  el.style.setProperty('--travel',ease((p-.12)/.74).toFixed(4));
  if(el.matches('article,.indexlist a')){
   const top=(1-p)*innerHeight-p*el.offsetHeight;
   el.style.setProperty('--row',ease((innerHeight*.98-top)/(innerHeight*.4)).toFixed(3));
  }
  if(el.matches('.offer')&&!wide.matches)el.style.setProperty('--pan',String(p-.5));
 }
 function scrollToCard(i){
  const section=suite.parentElement,start=section.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(suite).top);
  const left=cards[i].offsetLeft-cards[0].offsetLeft,ratio=clamp(left/Math.max(1,rail.scrollWidth-rail.clientWidth));
  scrollTo({top:start+ratio*(section.offsetHeight-suite.offsetHeight),behavior:'instant'})
 }
 function wireRail(){
  if(!suite)return;
  const step=direction=>{const current=rail.scrollLeft;const positions=cards.map(x=>Math.min(rail.scrollWidth-rail.clientWidth,x.offsetLeft-cards[0].offsetLeft));let next=direction>0?positions.findIndex(x=>x>current+4):positions.findLastIndex(x=>x<current-4);if(next>=0)scrollToCard(next)};
  for(const [selector,direction] of [['#backOffer',-1],['#nextOffer',1]])suite.querySelector(selector).addEventListener('click',e=>{if(!wide.matches||reduce.matches)return;e.stopImmediatePropagation();step(direction)},{capture:true});
  rail.addEventListener('keydown',e=>{if(!wide.matches||reduce.matches||!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();e.stopImmediatePropagation();step(e.key==='ArrowRight'?1:-1)},{capture:true});
  rail.addEventListener('focusin',e=>{if(!wide.matches||reduce.matches||!e.target.matches('.offer'))return;scrollToCard(cards.indexOf(e.target))});
 }
 wireRail();
 if(!window.gsap || !window.ScrollTrigger)return;
 const media=gsap.matchMedia();
 media.add('(prefers-reduced-motion:no-preference)',()=>{
  root.classList.add('motion-ready');
  if(shot)pinnedRange(shot,shot.firstElementChild,shotProgress,'product-'+shot.dataset.sequence);
  followers.forEach(el=>ScrollTrigger.create({
   trigger:el,start:'top bottom',end:'bottom top',
   onRefresh:self=>follow(el,self),onUpdate:self=>follow(el,self)
  }));
  return ()=>{
   root.classList.remove('motion-ready');
   followers.forEach(el=>['--travel','--row','--pan'].forEach(k=>el.style.removeProperty(k)));
   if(shot){shot.style.removeProperty('--p');shot.style.removeProperty('--read');lastAuto=-1}
  };
 });
 if(suite)media.add('(prefers-reduced-motion:no-preference) and (min-width:850px) and (min-height:625px)',()=>{
  function pan(p) {
   rail.scrollLeft=p*(rail.scrollWidth-rail.clientWidth);
   suite.style.setProperty('--suite',p.toFixed(4));
   for(const card of cards){
    const b=card.getBoundingClientRect();
    card.style.setProperty('--pan',String(Math.max(-1,Math.min((b.left+b.width*.5-innerWidth*.5)/innerWidth,1))));
   }
  }
  pinnedRange(suite.parentElement,suite,pan,'horizontal-products');
  return ()=>{suite.style.removeProperty('--suite');cards.forEach(c=>c.style.removeProperty('--pan'))};
 });
})();
