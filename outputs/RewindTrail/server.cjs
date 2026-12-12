const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {DatabaseSync}=require('node:sqlite');
const root=path.join(__dirname,'_site'),dir=process.env.REWINDTRAIL_DATA||path.join(__dirname,'.data');
fs.mkdirSync(dir,{recursive:true,mode:0o700});
const db=new DatabaseSync(path.join(dir,'intake.sqlite'));
db.exec('CREATE TABLE IF NOT EXISTS inquiries (id TEXT PRIMARY KEY, received TEXT NOT NULL, kind TEXT NOT NULL, details TEXT NOT NULL)');
const mime={'.html':'text/html; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.css':'text/css','.js':'text/javascript','.ttf':'font/ttf','.mp4':'video/mp4','.txt':'text/plain'};
const json=(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data))};
async function intake(req,res){
 if(req.method!=='POST')return json(res,405,{error:'POST required'});
 if(!req.headers['content-type']?.startsWith('application/json'))return json(res,415,{error:'JSON required'});
 if(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)return json(res,403,{error:'Origin mismatch'});
 let raw=[],size=0;for await(const chunk of req){size+=chunk.length;if(size>20000)return json(res,413,{error:'Request too large'});raw.push(chunk)}
 let f;try{f=JSON.parse(Buffer.concat(raw).toString('utf8'))}catch{return json(res,400,{error:'Invalid JSON'})}
 const clean=require('./lib/inquiry.cjs')(f);
 if(!clean)return json(res,422,{error:'Check required fields'});
 db.prepare('INSERT OR IGNORE INTO inquiries VALUES(?,?,?,?)').run(f.id,new Date().toISOString(),f.kind,JSON.stringify(clean));
 return json(res,201,{received:true,reference:'RT-'+f.id.slice(0,8).toUpperCase()});
}
const server=http.createServer(async(req,res)=>{try{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 if(pathname==='/api/intake')return await intake(req,res);
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end()}
 let file=path.resolve(root,'.'+pathname);
 if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(404);return res.end()}
 let stat;try{stat=await fs.promises.stat(file);if(stat.isDirectory()){if(!pathname.endsWith('/')){res.writeHead(308,{Location:pathname+'/'+new URL(req.url,'http://localhost').search});return res.end()}file=path.join(file,'index.html');stat=await fs.promises.stat(file)}}catch{file=path.join(root,'404.html');stat=await fs.promises.stat(file);res.statusCode=404}
 res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.setHeader('X-Content-Type-Options','nosniff');
 if(res.statusCode===404){const html=(await fs.promises.readFile(file,'utf8')).replace('<head>','<head><base href="/">');return res.end(req.method==='HEAD'?'':html)}
 let start=0,end=stat.size-1;res.setHeader('Accept-Ranges','bytes');
 if(req.headers.range){const match=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range);if(match){start=Number(match[1]);end=match[2]?Math.min(Number(match[2]),end):end;if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+stat.size});return res.end()}res.statusCode=206;res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+stat.size)}}
 res.setHeader('Content-Length',end-start+1);if(req.method==='HEAD')return res.end();
 const stream=fs.createReadStream(file,{start,end});res.on('close',()=>stream.destroy());stream.on('error',()=>res.destroy());stream.pipe(res);
}catch(e){if(!res.headersSent)json(res,400,{error:'Request could not be processed'});else res.end()}});
server.listen(Number(process.env.PORT||4173),'127.0.0.1',()=>console.log('RewindTrail is running at http://127.0.0.1:'+server.address().port+'/'));
