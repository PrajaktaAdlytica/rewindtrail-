from pathlib import Path
from PIL import Image
from base64 import b64encode
import json
from io import BytesIO
w=Path('work')
r=w/'refined'
def uri_bytes(data,kind):
 return 'data:'+kind+';base64,'+b64encode(data).decode()
def image(path,quality):
 buf=BytesIO(); im=Image.open(path).convert('RGB');im.save(buf,'WEBP',quality=quality,method=5)
 return uri_bytes(buf.getvalue(),'image/webp')
s=(w/'cinematic-template.html').read_text()
start=s.index('<section id="film"');end=s.index('<section id="records"')
s=s[:start]+(r/'hero.html').read_text()+s[end:]
old=(w/'cinematic.js').read_text()
sections=old[old.index('const svgMark'):old.index('function drawModel')]
head=old[:old.index('const film=')]
js=head+'let activeRecord=-1;\n'+sections+(r/'transport.js').read_text()
stills=[image(r/('frame-'+t+'.jpg'),87) for t in ['0','4.3','10.4']]
js=js.replace('__STILLS__',json.dumps(stills)).replace('__ANCHORS__',(r/'anchor.json').read_text())
s=s.replace('/*SCRIPT*/',js).replace('</style>','\n'+(r/'hero.css').read_text()+'\n</style>')
s=s.replace('__POSTER__',stills[0]).replace('__FILM__',uri_bytes((r/'sequence.mp4').read_bytes(),'video/mp4'))
css=[]
for key,name,weight in [('Barlow','Barlow',400),('BarlowSemi','Barlow',600),('Baskervville','Baskervville',400),('Plex','Plex',400)]:
 css.append("@font-face{font-family:'%s';font-weight:%s;src:url(%s) format('truetype');font-display:swap}"%(name,weight,uri_bytes((w/(key+'.ttf')).read_bytes(),'font/ttf')))
 css.append('/* '+(w/(key+'-OFL.txt')).read_text()+' */')
assets=['--'+key+':url('+image(w/(label+'.png'),86)+')' for key,label in [('mat','material'),('photo','cinema'),('wire','survey')]]
css.append(':root{'+ ';'.join(assets)+'}')
s=s.replace('/*FONT_CSS*/','\n'.join(css))
s=s.replace('.record-row p{max-width:', '.record-row h3{background:linear-gradient(to right,#18251f var(--inkAmount,100%),#667265 var(--inkAmount,100%));color:transparent;background-clip:text;-webkit-background-clip:text}.record-row p{max-width:')
s=s.replace('<title>','<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 32 32%27%3E%3Crect width=%2732%27 height=%2732%27 rx=%274%27 fill=%27%23101719%27/%3E%3Cpath d=%27M29 24H12C0 24 0 5 12 5S25 20 14 20 7 10 13 10 18 15 14 15%27 fill=%27none%27 stroke=%27%23e7ab81%27 stroke-width=%273.2%27 stroke-linecap=%27round%27/%3E%3C/svg%3E"><title>')
tmp=r/'prepared.html';tmp.write_text(s);tmp.replace(Path('outputs/04-RewindTrail-offline-motion-study.html'))
