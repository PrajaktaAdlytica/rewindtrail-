from pathlib import Path
import subprocess,io
from PIL import Image
import numpy as np
ff='work/media-tools/imageio_ffmpeg/binaries/ffmpeg-macos-aarch64-v9.0'
v=Path('work/rewinder/feed.mp4')
for t in [.12,.65,2.66,4.40]:
 b=subprocess.check_output([ff,'-hide_banner','-loglevel','error','-ss',str(t),'-i',str(v),'-frames:v','1','-f','image2pipe','-c:v','png','-'])
 a=np.asarray(Image.open(io.BytesIO(b)).convert('RGB')).astype(float)
 h=len(a)//2
 mask=(a[:,:,0]>180)&(a[:,:,0]>a[:,:,1]*1.42)&(a[:,:,1]>a[:,:,2]*1.16)
 # The technical pass isolates the splice from the amber workshop lights.
 y,x=np.where(mask[h:]); assert x.size>600
 confirmed=np.count_nonzero(mask[:h][y,x])/x.size
 print(f'{t:.2f}s: wireframe splice centroid ({x.mean():.0f}, {y.mean():.0f}); matching warm physical pixels {confirmed:.1%}')
 assert confirmed>.77
