const fs=require('node:fs'),path=require('node:path');
const {products,header,footer}=require('./layout.cjs');
const {home,product,pages}=require('./content.cjs'),extra=require('./forms.cjs');
const content={'':home,...pages,...extra,demo:()=>fs.readFileSync(path.join(__dirname,'demo.inc'),'utf8')};
products.forEach((p,i)=>content['products/'+p.slug]=()=>product(i));
const titles={'':'Trace each splice through every rewind and slit',demo:'Shipment review desk',results:'Evaluation scorecard','resources/three-held-rolls':'Three held rolls','404':'Page unavailable'};
class Site{
 data(){return {routes:Object.keys(content),pagination:{data:'routes',size:1,alias:'route'},permalink:d=>d.route==='404'?'404.html':(d.route?d.route+'/':'')+'index.html'}}
 render(d){const r=d.route,title=titles[r]||products.find(p=>r==='products/'+p.slug)?.name||r.replace(/-/g,' ').replace(/^./,c=>c.toUpperCase()),root=r==='404'?'/':!r?'./':'../'.repeat(r.split('/').length);
 const motion=!r||r.startsWith('products/');
 const scrollAssets='<link rel="stylesheet" href="~/assets/vendor/lenis.css">'+
  ['vendor/gsap.min','vendor/ScrollTrigger.min','vendor/lenis.min','scroll-motion'].map(name=>'<script defer src="~/assets/'+name+'.js"></script>').join('');
 const body=require('./plates.cjs')(r,content[r]());const desc=(body.match(/class="introtext">([^<]+)/)?.[1]||'Trace supplier splices through rewinds and slit rolls. Inspect the simulated review desk and scope a paid converter evaluation.').replaceAll('"','&quot;');
 return ('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#24212a"><meta name="description" content="'+desc+'"><title>'+title+' | RewindTrail</title><link rel="icon" type="image/svg+xml" sizes="16x16" href="~/assets/brand/favicon-16.svg"><link rel="icon" type="image/svg+xml" sizes="any" href="~/assets/brand/favicon.svg"><link rel="stylesheet" href="~/assets/film.css"><link rel="stylesheet" href="~/assets/site.css">'+scrollAssets+(motion?'<link rel="stylesheet" href="~/assets/sequences.css"><link rel="stylesheet" href="~/assets/backgrounds.css"><script defer src="~/assets/backgrounds.js"></script><script defer src="~/assets/sequences.js"></script>':'')+'<link rel="stylesheet" href="~/assets/refinements.css"><link rel="stylesheet" href="~/assets/team.css"><script defer src="~/assets/site.js"></script>'+(!r?'<script defer src="~/assets/film.js"></script>':r==='demo'?'<script defer src="~/assets/desk.js"></script>':'')+'</head><body id="page-top" class="'+(!r?'homepage':'inner route-'+r.replaceAll('/','-'))+'"><a class="skip" href="'+(!r?'#records':'#main')+'">'+(!r?'Skip case film':'Skip to content')+'</a>'+header()+'<main id="main">'+body+'</main>'+footer()+'</body></html>').replaceAll('~/',root)}
}
module.exports=Site;
