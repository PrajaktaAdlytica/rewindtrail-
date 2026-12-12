import subprocess
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
fonts={'Baskervville':'baskervville/Baskervville%5Bwght%5D.ttf','Barlow':'barlow/Barlow-Regular.ttf','BarlowSemi':'barlow/Barlow-SemiBold.ttf','Plex':'ibmplexmono/IBMPlexMono-Regular.ttf'}
def get(item):
 name,link=item
 u='https://raw.githubusercontent.com/google/fonts/main/ofl/'+link
 for suffix,path in [(u,Path('work',name+'.ttf')),(u.rsplit('/',1)[0]+'/OFL.txt',Path('work',name+'-OFL.txt'))]:
  subprocess.run(['curl','-fsSL','--max-time','22',suffix,'-o',str(path)],check=True)
 return name
with ThreadPoolExecutor(max_workers=4) as pool: print(list(pool.map(get,fonts.items())))
