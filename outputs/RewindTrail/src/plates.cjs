// Each editorial opening shows the artifact the reader is about to inspect.
const caption='<figcaption>DEMO · SIMULATED DATA</figcaption>';
const figure=(name,contents,cap=caption)=>'<figure class="plate plate-'+name+'">'+contents+cap+'</figure>';
const plates={
 platform:figure('stack','<div class="stacklayers"><span>Source ticket <b>T17 v2</b></span><span>Verified geometry <b>120 m</b></span><span>Shipment review <b>AL v4</b></span></div>'),
 solutions:figure('lanes','<div class="ribbons">'+[['A','Restricted'],['B','Outside this rule'],['C','Direction missing']].map(([k,v])=>'<div><b>'+k+'</b><i></i><strong>'+v+'</strong></div>').join('')+'</div>'),
 products:figure('material','<div class="folio-index"><small>MODULE INDEX</small><p>Parent<br>Disposition<br>Reconciliation<br>Evidence</p></div>',''),
 resources:figure('archive','<div class="folders"><span>Review controls</span><span>Evaluation scorecard</span><span>Three held rolls</span></div>',''),
 'resources/three-held-rolls':figure('annotated','<div class="photolabel">RT-017<br><b>Full-width splice S1</b></div>'),
 pilot:figure('protocol','<div class="protocolpaper"><small>BLIND REVIEW PROTOCOL</small><strong>50 <em>chains</em></strong><p>Authorized sample</p><p>Independent reviewer</p><p>Agreed baseline</p></div>',''),
 results:figure('paired','<div class="pair"><div>Incumbent<b>—</b></div><div>RewindTrail<b>—</b></div></div><strong>Awaiting pilot</strong>',''),
 trust:figure('chain','<div class="custody">'+['Data owner','Quality engineer','Shipment reviewer'].map((k,i)=>'<div><span>'+k+'</span><strong>'+['Authorize','Verify','Approve'][i]+'</strong></div>').join('')+'</div>',''),
 about:figure('mill','','<figcaption>Illustrative converting line</figcaption>'),
 contact:figure('mail','<div class="routecard"><small>REWINDTRAIL CORRESPONDENCE</small><h3>Quality desk.</h3><p>Converter inquiries<br>Integrator introductions</p></div>',''),
 'request-demo':figure('print','<div class="contactprint">'+['roll','transfer','register'].map((s,i)=>'<div><img src="~/assets/'+s+'.webp" alt=""><span>'+['Unwind','Transfer','Register'][i]+'</span></div>').join('')+'</div>'),
};
function customize(route,html){
 if(plates[route])html=html.replace(/<figure class="specimen[^]*?<\/figure>/,plates[route]);
 return html;
}
module.exports=customize;
