import subprocess
from pathlib import Path
bin='work/media-tools/imageio_ffmpeg/binaries/ffmpeg-macos-aarch64-v9.0'
movie='/Users/prajaktagaikwad/Desktop/Screen Recording 2026-12-12 at 13.05.48.mov'
args=[bin,'-y','-hide_banner','-loglevel','error']
for start,length in [(12.3,8),(48.5,14),(68,6)]: args+=['-ss',str(start),'-t',str(length),'-i',movie]
f=[]
for i,speed in enumerate([1,2,1]): f.append(f'[{i}:v]crop=iw:ih*0.9:0:ih*0.1,scale=800:450,setsar=1,setpts=(PTS-STARTPTS)/{speed},fps=24[v{i}]')
f.append('[v0][v1][v2]concat=n=3:v=1:a=0[v]')
subprocess.run(args+['-filter_complex',';'.join(f),'-map','[v]','-c:v','libx264','-crf','17','-preset','veryfast','-pix_fmt','yuv420p','work/reference-cut.mp4'],check=True)
