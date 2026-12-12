(()=>{
const nav=document.querySelector('#sitenav'),menu=document.querySelector('.menub');
function close(){menu.setAttribute('aria-expanded','false');menu.lastElementChild.textContent='Menu';nav.classList.remove('is-open');nav.querySelectorAll('details').forEach(d=>d.open=false)}
menu.onclick=()=>{const open=!nav.classList.contains('is-open');close();if(open){nav.classList.add('is-open');menu.setAttribute('aria-expanded','true');menu.lastElementChild.textContent='Close'}};
nav.querySelectorAll('details').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)nav.querySelectorAll('details').forEach(other=>{if(other!==d)other.open=false})}));
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.mast'))close()});document.addEventListener('keydown',e=>{if(e.key==='Escape'){const focus=nav.querySelector('details[open] summary');const mobile=nav.classList.contains('is-open');close();(mobile?menu:focus)?.focus()}});
matchMedia('(max-width:990px)').addEventListener('change',close);
const allowed=['annotated_case_opened','demo_started','demo_step_completed','demo_exported','guided_demo_requested','pilot_inquiry_received'];
window.recordEvent=k=>{if(!allowed.includes(k))return;try{let data=JSON.parse(sessionStorage.getItem('rewind-counts')||'{}');data[k]=(data[k]||0)+1;sessionStorage.setItem('rewind-counts',JSON.stringify(data))}catch{}};
if(location.pathname.includes('/three-held-rolls/'))window.recordEvent('annotated_case_opened');
document.querySelectorAll('form[data-kind]').forEach(form=>{
 const topic=new URLSearchParams(location.search).get('topic');if(form.elements.topic&&topic)form.elements.topic.value=({'demo-feedback':'Demo feedback',privacy:'Privacy inquiry'})[topic]||'General inquiry';
 const records=[...form.querySelectorAll('[name="records"]')];function validate(){if(records[0])records[0].setCustomValidity(records.some(r=>r.checked)?'':'Select at least one record type.')}records.forEach(r=>r.onchange=validate);validate();
 let token='',last='';
 form.onsubmit=async e=>{e.preventDefault();const status=form.querySelector('[role="status"]'),button=form.querySelector('button[type="submit"]');
 if(location.protocol==='file:'){status.textContent='Preview complete. No inquiry was sent. Open the running site to submit.';return}
 const raw=new FormData(form),data=Object.fromEntries(raw);data.kind=form.dataset.kind;data.records=raw.getAll('records');const signature=JSON.stringify(data);
 if(signature!==last){last=signature;token=crypto.randomUUID()}button.disabled=true;status.textContent='Recording your inquiry…';
 try{const res=await fetch('/api/intake',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,id:token})});if(!res.ok)throw Error();const reply=await res.json();if(!reply.received)throw Error();
 status.textContent='Received in the site intake database. Reference '+reply.reference+'.';if(data.kind==='pilot')recordEvent('pilot_inquiry_received');if(data.kind==='request-demo')recordEvent('guided_demo_requested');form.reset();validate();last='';
 }catch{status.textContent='The inquiry could not be recorded. Your entries are here. Please retry.'}finally{button.disabled=false}
 }
});
const access=document.querySelector('#access');if(access)access.onsubmit=e=>{e.preventDefault();location.href='../demo/index.html'};
})();
