const products=require('./products.json');
const url=(s='')=>'~/'+(s.split('?')[0]?s.split('?')[0]+'/':'')+'index.html'+(s.includes('?')?'?'+s.split('?')[1]:'');
const link=(title,path,cls='textlink')=>'<a class="'+cls+'" href="'+url(path)+'">'+title+'</a>';
const brand='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M30 24H12C-1 24-1 5 12 5S25 20 14 20 7 10 13 10 18 15 14 15" stroke="currentColor" pathLength="1" stroke-width="3.4" stroke-linecap="round" fill="none"/></svg><span class="brand-name">RewindTrail</span>';
const groups={
 Products:[['All products','products'],...products.map(p=>[p.name,'products/'+p.slug])],
 Solutions:[['Operating scenarios','solutions'],['Why change','why-change'],['Platform','platform']],
 Resources:[['Resource library','resources'],['Three held rolls','resources/three-held-rolls'],['Evaluation scorecard','results'],['Review controls','trust']],
 Company:[['About','about'],['Team','team'],['Contact','contact'],['Request a guided demo','request-demo']]
};
function header(){
 const groupsNav=Object.entries(groups).map(([group,items])=>`<details><summary>${group}</summary><div>${items.map(([title,path])=>link(title,path,'navitem')).join('')}</div></details>`).join('');
 return `<header class="mast"><a href="${url()}" class="wordmark">${brand}</a>
 <button class="menub" type="button" aria-expanded="false" aria-controls="sitenav"><span class="menu-glyph" aria-hidden="true"></span><span>Menu</span></button>
 <nav id="sitenav" aria-label="Main navigation">${groupsNav}${link('Pricing','pricing','direct')}${link('Demo','demo','direct')}${link('Sign in','sign-in','direct')}</nav>
 ${link('Request a paid pilot <span class="nav-arrow" aria-hidden="true">↗</span>','pilot','navpilot')}<i class="reading-line" aria-hidden="true"></i></header>`;
}
function footer(){
 const directories=Object.entries(groups).map(([group,items])=>`<div class="foot-group"><h3>${group}</h3>${items.map(([title,path])=>link(title,path,'')).join('')}</div>`).join('');
 const account=[['Pricing','pricing'],['Pilot','pilot'],['Sign in','sign-in'],['Privacy','privacy'],['Terms','terms']];
 return `<footer class="foot" id="site-footer"><div class="foot-directory">${directories}</div>
 <div class="foot-signature"><a class="wordmark" href="${url()}">${brand}</a><p>Factory quality &amp; changeovers<br>Shipment review for flexible film converters.</p></div>
 <div class="fine"><span>© 2026 RewindTrail</span><nav aria-label="Account and legal">${account.map(([title,path])=>link(title,path,'')).join('')}</nav><a href="#page-top" class="to-top">Back to top ↑</a></div></footer>`;
}
const cta=()=>`<section class="closing pilot-invite" id="evaluation-invite"><div class="pilot-copy"><p class="ey">Paid evaluation</p><h2>Reopen one<br><em>closed shipment.</em></h2><p>Bring the roll ticket, the inspection map and the reviewer who made the call. We’ll scope a blind comparison with your current process.</p><div class="pilot-actions">${link('Request a paid pilot <span aria-hidden="true">↗</span>','pilot','btn pearl')}${link('Inspect the demo','demo')}</div></div><figure class="pilot-photo"><img src="~/assets/mill.webp" loading="lazy" alt="A roll of film feeding across the guides of a converting line"><figcaption>Splice Disposition <span>Retrospective pilot</span></figcaption></figure></section>`;
const label=t=>'<p class="ey">'+t+'</p>';
function rows(items){return '<div class="ledger">'+items.map(([a,b])=>'<article><h3>'+a+'</h3><p>'+b+'</p></article>').join('')+'</div>'}
function block(title,items,k=''){return '<section class="spread"><div>'+ (k?label(k):'')+'<h2>'+title+'</h2></div>'+rows(items)+'</section>'}
const flags=['Source map','Customer rule','Rewind pass','Reviewer export'];
const artTitles=['Parent inspection map','Shipment candidates','Reference ends','Reviewed finding'];
function art(i){
 let content=[
 '<div class="paper"><small>INSPECTION MAP &nbsp; M17 v1</small><h3>Parent P17</h3><div class="measure"><b></b></div><p>Head 0 m <span>1,000 m</span></p><strong>S1 &nbsp;·&nbsp; 160 m</strong></div>',
 '<div class="dispatch"><small>SL17 v2 &nbsp; / &nbsp; THREE LANES</small>'+['A','B','C'].map((v,n)=>'<div><b>'+v+'</b><span class="lane l'+n+'"><i></i></span><strong>'+['150 m','100 m','?'][n]+'</strong></div>').join('')+'</div>',
 '<div class="flip"><small>W1 v3 &nbsp; / &nbsp; W2 v1</small><h3>120 m <em>⇄</em> 840 m</h3><div class="measure"><b></b></div><p>Retained head <span>Opposite end</span></p></div>',
 '<div class="packet"><small>SHIPMENT QUALITY &nbsp; / &nbsp; RT-017</small><h3>Evidence record</h3><dl><dt>Rule</dt><dd>AL v4</dd><dt>Coordinate</dt><dd>120 m</dd><dt>Finding</dt><dd>Restricted</dd></dl></div>'][i];
 return '<figure class="specimen specimen-'+i+'" aria-label="'+artTitles[i]+' from the simulated case"><div class="facing">'+content+'</div><figcaption>DEMO · SIMULATED DATA</figcaption></figure>';
}
function listings(items){return '<div class="indexlist">'+items.map(([title,lead,path])=>'<a href="'+url(path)+'"><h3>'+title+'</h3><p>'+lead+'</p><b aria-hidden="true">↗</b></a>').join('')+'</div>'}
function intro(k,title,lead,i=0,action=''){return '<section class="opening art-'+i+'"><div>'+label(k)+'<h1>'+title+'</h1><p class="introtext">'+lead+'</p>'+action+'</div>'+art(i)+'</section>'}
function faq(items){return '<section class="spread faq-desk" id="review-questions"><h2>Questions from<br>the review desk.</h2><div class="faqs">'+items.map(([q,a],i)=>'<details '+(!i?'open':'')+'><summary>'+q+'<i aria-hidden="true"></i></summary><div class="faq-answer"><p>'+a+'</p></div></details>').join('')+'</div></section>'}
module.exports={products,url,link,header,footer,cta,label,rows,block,art,listings,intro,faq};
