"""Generate static original white water-drop artwork. No wallet randomness here."""
import math,random,struct,zlib
from pathlib import Path
W,H=320,480
# Reproducible art placement only; never used by key generation.
rng=random.Random(507)
drops=[]
for _ in range(240):
 x,y=rng.randrange(-8,W+8),rng.randrange(-8,H+8)
 r=rng.choice([3,4,5,6,7,9,11,14,18])
 if all(math.hypot(x-a,y-b)>r+c+5 for a,b,c,_ in drops):drops.append((x,y,r,rng.uniform(.82,1.12)))
 if len(drops)>=64:break
pixels=[]
for y in range(H):
 for x in range(W):
  base=239-9*y/H+2*math.sin(x/74+y/90)
  value=base
  for cx,cy,r,aspect in drops:
   if abs(x-cx)>r*1.7 or abs(y-cy)>r*1.9:continue
   dx=(x-cx)/r;dy=(y-cy)/(r*aspect);d=math.hypot(dx,dy)
   # Contact shadow, a curved dark rim, refracted body and upper specular glint.
   shadow=math.hypot(dx-.16,dy-.24)
   value-=18*math.exp(-((shadow-1.03)/.18)**2)
   if d<1:
    v=base+9*dy-10*math.exp(-((d-.88)/.12)**2)*(max(0,-dy)+.3)
    v+=24*math.exp(-((dx+.30)**2+(dy+.48)**2)/.040)
    v+=12*math.exp(-((dx-.30)**2+(dy-.63)**2)/.065)
    blend=min(1,(1-d)*r)
    value=value*(1-blend)+v*blend
  v=max(0,min(255,round(value)))
  pixels.append((max(0,v-2),v,min(255,v+2)))
raw=b''.join(b'\0'+bytes(c for rgb in pixels[y*W:(y+1)*W] for c in rgb) for y in range(H))
def chunk(t,b):return struct.pack('>I',len(b))+t+b+struct.pack('>I',zlib.crc32(t+b)&0xffffffff)
png=b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',W,H,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(raw,9))+chunk(b'IEND',b'')
Path('ui-v6/assets/waterdrops-white.png').write_bytes(png)
data=bytearray()
for r,g,b in pixels:data.extend(struct.pack('<H',((r>>3)<<11)|((g>>2)<<5)|(b>>3)))
source='#include "agentos_art.h"\n/* Opaque RGB565, 307200 bytes. No per-frame blur or alpha blending. */\nstatic const uint8_t waterdrop_pixels[] = {\n'
source+='\n'.join(','.join('0x%02x'%n for n in data[i:i+32])+',' for i in range(0,len(data),32))
source+='\n};\nconst lv_image_dsc_t agentos_waterdrops = {.header={.magic=LV_IMAGE_HEADER_MAGIC,.cf=LV_COLOR_FORMAT_RGB565,.w=320,.h=480,.stride=640},.data_size=sizeof(waterdrop_pixels),.data=waterdrop_pixels};\n'
Path('firmware/agentos/src/agentos_wallpaper.c').write_text(source)
print('Generated static droplet wallpaper:',len(drops),'drops,',len(png),'PNG bytes; native',len(data),'bytes')
