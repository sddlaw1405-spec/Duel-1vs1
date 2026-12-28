"""Pack real CC0 Poly Haven diffuse photographs into the world-material atlas."""
import os,sys,json
from PIL import Image,ImageOps
src,out=sys.argv[1:3]
a=Image.new('RGB',(1024,1024))
names=['cobblestone_01','precast_concrete_wall','brick_wall_04','corrugated_iron','concrete_tiles','wood_plank_wall','snow_floor','t_concrete_wall_002','asphalt_06','sand_01','wall_bricks_plaster','precast_concrete_wall','wood_plank_wall','concrete_tiles','sand_01','cobblestone_01']
for i,name in enumerate(names):
 im=Image.open(os.path.join(src,name+'.jpg')).convert('RGB').resize((256,256),Image.Resampling.LANCZOS)
 im=ImageOps.autocontrast(ImageOps.grayscale(im),cutoff=1).convert('RGB');im=Image.blend(Image.new('RGB',im.size,(128,128,128)),im,.72);a.paste(im,(i%4*256,i//4*256))
a.save(os.path.join(out,'world.jpg'),quality=85,optimize=True)
p=os.path.join(out,'manifest.json');m=json.load(open(p));m['worldAtlas']='world.jpg';json.dump(m,open(p,'w'),separators=(',',':'))
