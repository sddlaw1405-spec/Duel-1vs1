"""Install baked weapon records and 4x4 atlas; existing operator packs remain unchanged."""
import json,os,sys
from PIL import Image,ImageOps
src,out=sys.argv[1:3]
m=json.load(open(os.path.join(out,'manifest.json')));new=json.load(open(os.path.join(src,'weapons.json')));mount=json.load(open(os.path.join(src,'mounts.json')))
atlas=Image.new('RGB',(2048,2048),(84,86,86))
for i in new:
 im=Image.open(os.path.join(src,'tex'+i+'.png')).convert('RGB').resize((504,504),Image.Resampling.LANCZOS)
 im=ImageOps.expand(im,border=4,fill=(48,49,49));atlas.paste(im,(int(i)%4*512,int(i)//4*512))
atlas.save(os.path.join(out,'weapons.jpg'),quality=85,optimize=True)
idx=0;buf=bytearray()
def flush():
 global buf,idx
 if not buf:return
 with open(os.path.join(out,f'guns{idx}.bin'),'wb') as f:f.write(buf)
 buf=bytearray();idx+=1
for i,parts in new.items():
 for e in parts.values():
  raw=open(os.path.join(src,e.pop('file')),'rb').read()
  if len(buf)+len(raw)>230*1024:flush()
  e.update(pack=f'guns{idx}.bin',offset=len(buf),length=len(raw));buf.extend(raw)
 m['weapons'][i]=parts
flush();m['weaponAtlas']='weapons.jpg';m['weaponMounts']=mount;json.dump(m,open(os.path.join(out,'manifest.json'),'w'),separators=(',',':'))
