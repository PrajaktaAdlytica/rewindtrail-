(()=>{
const q=s=>document.querySelector(s),params=new URLSearchParams(location.search);
const fresh=()=>({version:1,verified:false,revision:3,decisions:{},history:[],exported:0});
let state;try{state=JSON.parse(sessionStorage.getItem('rewind-review-v1'))}catch{}if(!state?.history||!state.decisions)state=fresh();
let active=['A','B','C'].includes(params.get('roll'))?params.get('roll'):'A',focus=params.get('view')==='export'?'export':params.has('roll')?'rule':'source',case18=false;
const length=1000-40,first=length-(160-40),position=length-first;
const stamp=()=>new Date().toISOString();
function save(){try{sessionStorage.setItem('rewind-review-v1',JSON.stringify(state))}catch{}}
function actor(){return case18?'Jo Lin':'Mira Shah'}
function log(action,subject=active){if(!case18)state.version++;state.history.push({item:subject,reviewer:actor(),action,at:stamp(),revision:case18?'W18 v1':'W1 v'+state.revision});save();window.recordEvent?.('demo_step_completed')}
function report(t){q('#workstatus').textContent=t}
const rev=()=>case18?'W18 v1':'W1 v'+state.revision;
function sources(){return case18?[['Parent ticket','T18 v1','Original parent record'],['Inspection map','M18 v2','S2 at 90 m from original head'],['Rewind ticket','W18 v1','Trim recorded. Amount and direction unreadable.'],['Customer rule','CE v3','First 100 m from the delivery end']]:[['Parent ticket','T17 v2 · 2 Nov','1,000 m from the original head'],['Inspection map','M17 v1 · 2 Nov','S1 at 160 m · full web width'],['Rewind tickets',rev()+' / W2 v1','40 m head trim · two reversals'],['Slit sheet','SL17 v2','S1 crosses lanes A, B and C'],['Delivery tag',{A:'DA v1',B:'DB v2',C:'DC v1'}[active],active==='C'?'Delivery-end arrow missing':'Final reference end confirmed'],['Order rule',active==='B'?'BE v2':'AL v4','Restricted within first '+(active==='B'?100:150)+' m, inclusive']]}
const sourceRows=()=>sources().map(([a,b,c])=>'<tr><th>'+a+'</th><td>'+b+'</td><td>'+c+'</td></tr>').join('');
const missing=()=>case18||active==='C';
const rule=()=>active==='B'?100:150;
const finding=()=>missing()?'Unresolved':position<=rule()?'Restricted':'Outside this rule';
function record(status,reason){state.decisions[active]={status,reason,reviewer:actor(),at:stamp(),sources:sources().map(x=>x[1]),coordinate:missing()?null:position};log(status);draw();report(status+' recorded for '+active+'.')}
function ready(){return !case18&&['A','B'].every(k=>['Restricted','Outside this rule'].includes(state.decisions[k]?.status))}
function packet(){return {label:'DEMO · SIMULATED DATA',case:'RT-017',version:state.version,scope:'Customer splice check only',findings:['A','B'].map(k=>({roll:k,...state.decisions[k]})),openItems:[{roll:'C',reason:'Delivery-end arrow missing',possibleMetres:[120,840]}],history:state.history.filter(x=>x.item!=='D')}}
function setView(view){focus=view;draw()}
function draw(){
 q('#owner').textContent='Assigned reviewer · '+actor()+' / shipment quality';q('#workref').textContent='RT-0'+(case18?'18':'17')+' / Daughter '+active;q('#worktitle').textContent=case18?'A trim without an amount.':{A:'Check the first 150 metres.',B:'Check the first 100 metres.',C:'Which end was delivered?'}[active];
 q('#items').innerHTML=(case18?['D']:['A','B','C']).map(k=>'<button type="button" data-roll="'+k+'" aria-pressed="'+(active===k)+'"><b>Roll '+k+'</b><span>'+ (state.decisions[k]?.status||'On hold')+'</span></button>').join('');
 document.querySelectorAll('[data-roll]').forEach(b=>b.onclick=()=>{active=b.dataset.roll;draw();report('Roll '+active+' selected')});
 document.querySelectorAll('[data-view]').forEach(b=>{b.setAttribute('aria-pressed',String(focus===b.dataset.view));b.onclick=()=>setView(b.dataset.view)});
 const pane=q('#workspace');
 if(focus==='source'){
 pane.innerHTML='<div class="suggest"><b>Proposed convention</b><p>'+(case18?'The record mentions a trim. Its amount and direction cannot be established.':'Read “40 m head trim” on '+rev()+'. The engineer checks the reference end before using the offset.')+'</p></div><table class="sources"><caption>Versioned source panel</caption><tbody>'+sourceRows()+'</tbody></table>'+(!case18&&!state.verified?'<button class="btn" id="verify">Use verified example inputs</button>':'<button class="btn" id="nextview">Inspect rule and decision →</button>')+(state.verified&&!case18?' <button class="plain" id="revise">Load revised rewind ticket</button>':'');
 }else if(focus==='rule'){
 const verified=state.verified&&!missing();
 pane.innerHTML='<p class="ey">'+(missing()?'Evidence gap':verified?'Verified coordinates':'Proposed coordinates')+'</p><h3>'+finding()+(missing()?'':' · '+position+' m')+'</h3><p>'+(case18?'The original mark is at 90 m. Without the trim amount and direction, its position against CE v3 cannot be calculated.':active==='C'?'DC v1 has no delivery-end arrow. The 120 m reading breaches AL v4. The 840 m reading clears it. Request the marked ticket.':'160 − 40 = 120 m. The first reversal reads 840 m on 960 m of film. The second returns to 120 m. The prohibited interval is [0, '+rule()+'] m.')+'</p>'+(!case18?'<div class="ruleline" style="--zone:'+100*rule()/960+'%"><i></i>'+(missing()?'<i class="alternative"></i>':'')+'</div><div class="rends"><span>Delivery end · 0 m</span><span>960 m</span></div>':'')+'<p class="smallsource">Source · '+sources().slice(-2).map(x=>x[1]).join(' / ')+'</p>'+(!missing()&&!verified?'<button class="btn" id="verify">Use verified example inputs</button>':verified?'<button class="btn" id="confirm">Confirm '+finding().toLowerCase()+'</button>':'')+'<label class="reason">Reason for an open item<select id="why"><option>'+ (case18?'Trim amount and direction missing':active==='C'?'Delivery-end mark missing':'Additional source review required')+'</option><option>Request a legible source revision</option></select></label><button id="hold" class="outline">Keep unresolved</button>';
 }else{
 const history=state.history.filter(x=>case18?x.item==='D':x.item!=='D');
 pane.innerHTML='<h3>Decision history</h3><ol class="history">'+(history.length?history.map(x=>'<li><b>'+x.item+' · '+x.action+'</b><span>'+x.reviewer+' · '+x.revision+' · '+new Date(x.at).toLocaleTimeString()+'</span></li>').join(''):'<li>Awaiting the first reviewer action.</li>')+'</ol><div class="suggest"><b>Evidence packet</b><p>'+ (case18?'Insufficient evidence. This case stays open.':ready()?'A and B are confirmed. C is listed separately under open items.':'Confirm both supported findings on A and B to prepare the reviewed export.')+'</p></div>'+ (ready()?'<details><summary>Preview reviewed record</summary><pre id="json"></pre></details><button class="btn" id="download">Download reviewed record</button>':'')+'<p class="smallsource">'+(ready()?(state.exported===state.version?'Exported':'Ready')+' · v'+state.version:'No current reviewed export')+'</p>';
 if(!case18&&!ready()&&!state.history.some(x=>x.item!=='D')){const btn=document.createElement('button');btn.className='outline';btn.textContent='Load a reviewed example';btn.onclick=()=>{active='A';state.verified=true;log('Engineer-verified example inputs loaded','P17');record(finding(),'Verified reference and applicable rule');active='B';record(finding(),'Verified reference and applicable rule');active='A';setView('export');report('Reviewed example loaded. C remains open.')};pane.append(btn)}
 if(q('#json'))q('#json').textContent=JSON.stringify(packet(),null,2);
 }
 if(q('#verify'))q('#verify').onclick=()=>{state.verified=true;log('Engineer-verified example inputs loaded','P17');setView('rule');report('Verified inputs loaded.')};
 if(q('#revise'))q('#revise').onclick=()=>{state.revision++;state.verified=false;for(const k of ['A','B','C'])if(state.decisions[k])state.decisions[k].status='Review required';log('Source revision changed · previous decisions require review','P17');draw();report('Review required for the revised source.')};
 if(q('#nextview'))q('#nextview').onclick=()=>setView('rule');
 if(q('#confirm'))q('#confirm').onclick=()=>record(finding(),'Verified reference and applicable rule');
 if(q('#hold'))q('#hold').onclick=()=>record('Unresolved',q('#why').value);
 if(q('#download'))q('#download').onclick=()=>{const b=new Blob([JSON.stringify(packet(),null,2)],{type:'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='RT-017-DEMO-v'+state.version+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);state.exported=state.version;save();draw();report('Reviewed packet downloaded.');window.recordEvent?.('demo_exported')};
}
q('#casepick').onchange=e=>{case18=e.target.value==='18';active=case18?'D':'A';setView('source');report('Case changed.')};
q('#resetcase').onclick=()=>{if(confirm('Reset both simulated cases and their local decision histories?')){state=fresh();save();active='A';case18=false;q('#casepick').value='17';setView('source');report('Demo reset.')}};
draw();window.recordEvent?.('demo_started');
})();
