from pathlib import Path
from PIL import Image
import re,json,shutil
s=Path('outputs/RewindTrail');w=Path('work');a=s/'public/assets';src=s/'src';ref=w/'refined'
for key,path in [('roll',ref/'frame-0.jpg'),('transfer',ref/'frame-4.3.jpg'),('register',ref/'frame-10.4.jpg'),('material',w/'material.png'),('mill',w/'cinema.png'),('survey',w/'survey.png')]:
 im=Image.open(path);im.thumbnail((1536,1000));im.save(a/(key+'.webp'),'WEBP',quality=85,method=5)
shutil.copy2(ref/'sequence.mp4',a/'rewind.mp4')
for f in ['Baskervville','Barlow','BarlowSemi','Plex']:
 for suf in ['.ttf','-OFL.txt']:shutil.copy2(w/(f+suf),a/(f+suf))
raw=(w/'cinematic-template.html').read_text()
css=raw.split('<style>')[1].split('</style>')[0].replace('/*FONT_CSS*/','')
fonts=''.join("@font-face{font-family:%s;src:url(%s.ttf);font-weight:%s;font-display:swap}"%(fam,file,weight) for fam,file,weight in [('Barlow','Barlow',400),('Barlow','BarlowSemi',600),('Baskervville','Baskervville',400),('Plex','Plex',400)])
(a/'film.css').write_text(fonts+css+(ref/'hero.css').read_text()+':root{--photo:url(mill.webp);--mat:url(material.webp);--wire:url(survey.webp)}')
j=(w/'cinematic.js').read_text();j=j[:j.index('const film=')]+'let activeRecord=-1;\n'+j[j.index('const svgMark'):j.index('function drawModel')]+(ref/'transport.js').read_text().replace('__STILLS__',json.dumps(['assets/'+i+'.webp' for i in ('roll','transfer','register')])).replace('__ANCHORS__',(ref/'anchor.json').read_text())
(a/'film.js').write_text(j.replace("$('[data-inspect]').addEventListener","$('[data-inspect]')?.addEventListener"))
hero=(ref/'hero.html').read_text().replace('__POSTER__','assets/roll.webp').replace('__FILM__','assets/rewind.mp4')
hero=hero.replace('every rewind and slit.</p>','every rewind and slit.</p><div class="hero-actions"><a class="btn pearl" href="demo/index.html">Explore the demo ↗</a><a class="textlink" href="pilot/index.html">Request a paid pilot</a></div>')
(src/'hero.inc').write_text(hero)
body=raw.split('<section id="records">')[1].split('</main>')[0]
body='<section id="records">'+body
for old,new in [('href="#source-ticket"','parent-roll-map'),('href="#review"','splice-disposition'),('href="#reversal"','rewind-reconciliation'),('href="#review" data-inspect="A"','customer-evidence')]:
 body=body.replace('<a class="offer" '+old+'>','<a class="offer" href="products/'+new+'/index.html">')
body=body.replace('Where is zero?','Where is zero?').replace('Back to film ↑','Open the review desk ↗').replace('href="#film">Open','href="demo/index.html">Open')
(src/'home-records.inc').write_text(body)
md=next(Path('outputs').glob('01-*.md')).read_text()
products=[]
for m in re.finditer(r'### /products/([\w-]+) · (.*?)\n\n\*\*(.*?)\*\* (.*?)\n\n(.*?)\n\n\*\*Use case:\*\* (.*?) \*\*Prototype image:',md,re.S):
 slug,name,title,lead,items,case=m.groups()
 steps=re.findall(r'\d+\. \*\*(.*?)\*\* (.*?)(?:\n|$)',items)
 products.append(dict(slug=slug,name=name,title=title,lead=lead,steps=steps,case=case))
(src/'products.json').write_text(json.dumps(products,indent=2))
print([p['name'] for p in products])
