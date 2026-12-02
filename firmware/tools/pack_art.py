from pathlib import Path
from PIL import Image
root=Path(__file__).resolve().parents[1]
ids=['wallet','send','receive','history','swap','stake','nft','ai','apps','nfc','files','settings','prism','ninja']
out=['#include "agentos_art.h"']
header=['#pragma once','#include "lvgl.h"']
for name in ids:
 im=Image.open(root/'generated'/f'{name}.png').convert('RGBA')
 rgba=im.tobytes();raw=bytearray()
 for i in range(0,len(rgba),4):
  r,g,b,a=rgba[i:i+4];raw.extend((b,g,r,a))
 out.append(f'static const uint8_t {name}_pixels[] = {{')
 for i in range(0,len(raw),32):out.append(','.join(f'0x{x:02x}' for x in raw[i:i+32])+',')
 out.append('};')
 out.append(f'const lv_image_dsc_t agentos_{name} = {{.header = {{.magic = LV_IMAGE_HEADER_MAGIC, .cf = LV_COLOR_FORMAT_ARGB8888, .w = {im.width}, .h = {im.height}, .stride = {im.width*4}}}, .data_size = sizeof({name}_pixels), .data = {name}_pixels}};')
 header.append(f'extern const lv_image_dsc_t agentos_{name};')
out.append('const lv_image_dsc_t *const agentos_icons[12] = {'+','.join('&agentos_'+n for n in ids[:12])+'};')
header.append('extern const lv_image_dsc_t *const agentos_icons[12];')
(root/'agentos/src/agentos_art.c').write_text('\n'.join(out)+'\n')
(root/'agentos/include/agentos_art.h').write_text('\n'.join(header)+'\n')
print('Packed ARGB8888 resources:',sum((root/'generated'/f'{n}.png').stat().st_size for n in ids),'PNG bytes')
