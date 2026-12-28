"""Combine individual gzip records into compact static HTTP packs (max 240 KiB)."""
import json,os,sys
d=sys.argv[1]
p=os.path.join(d,'manifest.json');m=json.load(open(p))
parts=[]
def visit(x):
 if isinstance(x,dict):
  if 'file' in x:parts.append(x)
  else:
   for v in x.values():visit(v)
visit(m)
index=-1;buf=bytearray()
def flush():
 global buf,index
 if buf:
  with open(os.path.join(d,'pack%d.bin'%index),'wb') as f:f.write(buf)
  buf=bytearray()
for entry in parts:
 f=entry['file'];raw=open(os.path.join(d,f),'rb').read()
 if index<0 or len(buf)+len(raw)>230*1024:flush();index+=1
 entry.update(pack='pack%d.bin'%index,offset=len(buf),length=len(raw));del entry['file'];buf.extend(raw)
 os.remove(os.path.join(d,f))
flush()
json.dump(m,open(p,'w'),separators=(',',':'))
