"""Pack the CC0 character's actual GLB base color textures, in corresponding 512px tiles."""
import sys,os,struct,json,io
from PIL import Image
src,out=sys.argv[1:3]
m=Image.new('RGB',(1024,1024))
for i,name in enumerate(['soldier','army-soldier-in-desert-camouflage','soldier-in-camouflage-uniform','soldier-in-snow-camouflage']):
 p=os.path.join(src,name+'.glb')
 if not os.path.exists(p):p=os.path.join(src,'soldier.glb')
 b=open(p,'rb').read();l=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+l]);bb=b[28+l:];tex=j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index'];v=j['bufferViews'][j['images'][j['textures'][tex]['source']]['bufferView']];im=Image.open(io.BytesIO(bb[v['byteOffset']:v['byteOffset']+v['byteLength']])).convert('RGB').resize((508,508),Image.Resampling.LANCZOS)
 x=i%2*512;y=i//2*512;m.paste(im,(x+2,y+2));m.paste(im.crop((0,0,1,508)).resize((2,508)),(x,y+2));m.paste(im.crop((507,0,508,508)).resize((2,508)),(x+510,y+2));m.paste(im.crop((0,0,508,1)).resize((508,2)),(x+2,y));m.paste(im.crop((0,507,508,508)).resize((508,2)),(x+2,y+510))
m.save(os.path.join(out,'operators.jpg'),quality=85,optimize=True)
