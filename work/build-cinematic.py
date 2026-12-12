from pathlib import Path
from base64 import b64encode
from PIL import Image
from io import BytesIO
w=Path('work')
s=(w/'cinematic-template.html').read_text().replace('/*SCRIPT*/',(w/'cinematic.js').read_text())
parts=[]
for key,name,weight in [('Barlow','Barlow',400),('BarlowSemi','Barlow',600),('Baskervville','Baskervville',400),('Plex','Plex',400)]:
 data=b64encode((w/(key+'.ttf')).read_bytes()).decode()
 parts += [f"@font-face{{font-family:'{name}';font-weight:{weight};src:url(data:font/ttf;base64,{data}) format('truetype');font-display:swap}}", '/* '+(w/(key+'-OFL.txt')).read_text()+' */']
assets=[]
for term,file,quality in [('photo','cinema',91),('wire','survey',88),('mat','material',87)]:
 buf=BytesIO();im=Image.open(w/(file+'.png')).convert('RGB');im.save(buf,'WEBP',quality=quality,method=6)
 assets.append('--'+term+':url(data:image/webp;base64,'+b64encode(buf.getvalue()).decode()+')')
parts.append(':root{'+ ';'.join(assets)+'}')
s=s.replace('/*FONT_CSS*/','\n'.join(parts))
s=s.replace('.record-row p{max-width:', '.record-row h3{background:linear-gradient(to right,#18251f var(--inkAmount,100%),#667265 var(--inkAmount,100%));color:transparent;background-clip:text;-webkit-background-clip:text}.record-row p{max-width:')
def uri(file, mime):
 return 'data:'+mime+';base64,'+b64encode((w/'rewinder'/file).read_bytes()).decode()
s=s.replace('__FEED_POSTER__',uri('atlas.webp','image/webp')).replace('__FEED_VIDEO__',uri('feed.mp4','video/mp4'))
fallback=w/'rewinder'/'feed.webm'
s=s.replace('__FEED_FALLBACK__',('<source src="'+uri('feed.webm','video/webm')+'" type="video/webm">') if fallback.exists() else '')
dest=Path('outputs/04-RewindTrail-offline-motion-study.html')
(w/'cinematic-ready.html').write_text(s)
(w/'cinematic-ready.html').replace(dest)
