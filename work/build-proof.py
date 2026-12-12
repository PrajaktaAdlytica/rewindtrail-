from pathlib import Path
from base64 import b64encode
from PIL import Image
from io import BytesIO
work=Path('work')
buf=BytesIO()
Image.open(work/'material.png').convert('RGB').save(buf,format='WEBP',quality=88,method=6)
s=(work/'motion-proof.template.html').read_text()
s=s.replace('__IMAGE__','data:image/webp;base64,'+b64encode(buf.getvalue()).decode())
parts=[]
for key,name,weight in [('Barlow','Barlow',400),('BarlowSemi','Barlow',600),('Baskervville','Baskervville',400),('Plex','Plex',400)]:
    data=b64encode((work/(key+'.ttf')).read_bytes()).decode()
    parts.append(f"@font-face{{font-family:'{name}';font-weight:{weight};src:url(data:font/ttf;base64,{data}) format('truetype');font-display:swap}}")
    parts.append('/* '+(work/(key+'-OFL.txt')).read_text()+' */')
s=s.replace('/*FONT_CSS*/','\n'.join(parts))
Path('outputs/04-RewindTrail-offline-motion-study.html').write_text(s)
