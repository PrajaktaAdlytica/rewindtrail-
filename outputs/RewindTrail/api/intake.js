const validate = require('../lib/inquiry.cjs');

module.exports = async function intake(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({error: 'POST required'});
  if (!req.headers['content-type']?.startsWith('application/json')) return res.status(415).json({error: 'JSON required'});
  const origin = req.headers.origin;
  if (origin && origin !== 'https://' + req.headers.host) return res.status(403).json({error: 'Origin mismatch'});
  if (Number(req.headers['content-length']) > 20000) return res.status(413).json({error: 'Request too large'});
  const f = req.body;
  if (Buffer.byteLength(JSON.stringify(f ?? null)) > 20000) return res.status(413).json({error: 'Request too large'});
  const details = validate(f);
  if (!details) return res.status(422).json({error: 'Check required fields'});
  const {put, head} = await import('@vercel/blob');
  const key = 'inquiries/' + f.id + '.json';
  try {
    await put(key, JSON.stringify({id:f.id, received:new Date().toISOString(), kind:f.kind, details}), {
      access:'private', addRandomSuffix:false, allowOverwrite:false, contentType:'application/json'
    });
  } catch {
    // A retry may arrive after the first submission has already been saved.
    try { await head(key); }
    catch { return res.status(503).json({error:'Please retry your inquiry.'}); }
  }
  return res.status(201).json({received:true,reference:'RT-'+f.id.slice(0,8).toUpperCase()});
};
