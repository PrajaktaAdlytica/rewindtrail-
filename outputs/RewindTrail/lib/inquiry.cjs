module.exports = function validateInquiry(f) {
 if(!f||!['contact','pilot','request-demo'].includes(f.kind)||!/^[-a-f0-9]{36}$/i.test(f.id)||f.consent!=='on')return null;
 const fields=['name','email','organization','role',...(f.kind==='pilot'?['message','baseline']:f.kind==='contact'?['message','topic']:['product'])];
 const valid=fields.every(k=>typeof f[k]==='string'&&f[k].trim().length&&f[k].length<=(k==='message'?2400:180));
 if(!valid||!/^\S+@\S+\.\S+$/.test(f.email)||f.kind==='pilot'&&(!Array.isArray(f.records)||!f.records.length||!f.records.every(k=>['Parent tickets','Inspection maps','Rewind and slit records','Customer rules','Historical decisions'].includes(k))))return null;
 const clean={};for(const k of ['name','organization','email','role','topic','message','baseline','product','reviewOwner','dataOwner'])if(typeof f[k]==='string')clean[k]=f[k].trim().slice(0,k==='message'?2400:180);
 clean.consent=true;if(f.kind==='pilot')clean.records=[...new Set(f.records)];
 return clean;
};
