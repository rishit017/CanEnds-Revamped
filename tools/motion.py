"""Decode every frame for a local motion log. No reference footage goes in public/."""
import subprocess,sys,csv
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
ffmpeg=next(Path("node_modules/@ffmpeg-installer").glob("*/ffmpeg.exe"))
for n,fps,cols in [('skycookie.mp4',30,12),('explode.mov',60,24)]:
    w,h=(204,150) if fps==30 else (160,90)
    video=subprocess.check_output([str(ffmpeg),'-loglevel','error','-i',str(Path(sys.argv[1])/n),'-an','-vf',f'scale={w}:{h}','-f','rawvideo','-pix_fmt','rgb24','-'])
    data=np.frombuffer(video,dtype=np.uint8).reshape(-1,h,w,3)
    out=Image.new('RGB',(cols*w,((len(data)+cols-1)//cols)*(h+14)),'#222222')
    with open('audit/'+n+'.csv','w',newline='') as file:
        writer=csv.writer(file)
        writer.writerow(['frame','seconds','upper_left_delta','centre_delta','right_delta','bottom_delta'])
        for i,f in enumerate(data):
            x,y=i%cols*w,i//cols*(h+14)
            out.paste(Image.fromarray(f),(x,y))
            ImageDraw.Draw(out).text((x,y+h),str(i),'white')
            d=np.abs(f.astype(float)-data[max(0,i-1)]).mean(axis=2)
            writer.writerow([i,round(i/fps,4),*[round(a.mean(),3) for a in [d[:h//2,:w//2],d[h//3:2*h//3,w//3:2*w//3],d[h//5:4*h//5,w//2:],d[4*h//5:,w//3:]]]])
    print(n,len(data))
    out.save('audit/'+n+'.jpg',quality=85)
    out.thumbnail((1520,1500))
    out.save('audit/'+n+'-review.jpg',quality=90)

