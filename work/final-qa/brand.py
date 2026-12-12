from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
import re
site=Path('outputs/RewindTrail');out=site/'public/assets/brand';out.mkdir(exist_ok=True)
curve=re.search('path d="([^"]+)',(site/'src/layout.cjs').read_text())[1]
font=TTFont(site/'public/assets/BarlowSemi.ttf');glyphs=font.getGlyphSet();units=font['head'].unitsPerEm
def svg(name,box,content):
 (out/(name+'.svg')).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}" role="img" aria-label="RewindTrail"><title>RewindTrail</title>{content}</svg>\n')
def mark(color):return f'<path d="{curve}" fill="none" stroke="{color}" stroke-width="3.4" stroke-linecap="round"/>'
x=42;paths=[];scale=29/units
for char in 'RewindTrail':
 g=glyphs[font.getBestCmap()[ord(char)]];p=SVGPathPen(glyphs);g.draw(TransformPen(p,(scale,0,0,-scale,x,25.5)));paths.append(p.getCommands());x+=g.width*scale-29*.06
for variant,ink,copper in [('primary','#242c28','#984f30'),('reversed','#fafbf7','#eeb68c'),('mono','#161c19','#161c19')]:
 svg('logo-'+variant,f'0 0 {int(x)+4} 32',mark(copper)+'<path fill="'+ink+'" d="'+' '.join(paths)+'"/>')
 svg('symbol-'+variant,'0 0 32 32',mark(copper))
for variant,bg,fg in [('dark','#21392f','#f4bd93'),('light','#fafbf7','#884226')]:
 svg('favicon-'+variant,'0 0 32 32',f'<rect width="32" height="32" rx="7" fill="{bg}"/><g transform="translate(2 2) scale(.875)">{mark(fg)}</g>')
svg('favicon-16','0 0 16 16','<rect width="16" height="16" rx="3" fill="#21392f"/><path d="M14 12H6C0 12 1 3 6 3s6 7 1 7c-3 0-3-4 0-4" fill="none" stroke="#f4bd93" stroke-width="1.75" stroke-linecap="round"/>')
s=(out/'favicon-light.svg').read_text().replace('<rect','<style>@media(prefers-color-scheme:dark){rect{fill:#21392f}path{stroke:#f4bd93}}</style><rect')
(out/'favicon.svg').write_text(s)
with ZipFile('outputs/RewindTrail-SVG-brand-kit.zip','w',ZIP_DEFLATED) as z:
 for f in sorted(out.glob('*.svg')):z.write(f,f.name)
 z.write('work/BarlowSemi-OFL.txt','Barlow-OFL.txt')
p=site/'src/site.11ty.js';p.write_text(p.read_text().replace('<link rel="icon" href="~/assets/mark.svg">','<link rel="icon" type="image/svg+xml" sizes="16x16" href="~/assets/brand/favicon-16.svg"><link rel="icon" type="image/svg+xml" sizes="any" href="~/assets/brand/favicon.svg">'))
