"""Offline asset conversion. Blender -b -t 2 -P tools/bake-weapons.py -- SOURCES OUT.
Generic licensed artwork; compact UV mesh + base-color texture atlas for WebGL.
"""
import bpy,sys,glob,os,math,gzip,array,json,shutil
from mathutils import Vector
src,out=sys.argv[sys.argv.index('--')+1:][:2];os.makedirs(out,exist_ok=True)
def find(n):return glob.glob(src+'/**/'+n,recursive=True)[0]
# file, muzzle axis/sign, display length (arbitrary game scale), grip fraction
models=[
 ('wood_furniture_assault_rifle_low.glb',0,1,.96,.29),
 ('AR_Carbine.glb',0,1,.87,.29),
 ('bolt_action_sniper_rifle_low.glb',0,1,1.14,.28),
 ('markxix-style.fbx',0,1,.29,.15),
 ('compact_submachine_gun_low.glb',0,1,.62,.22),
 ('Pump_Tactical.glb',0,1,1.01,.32),
 ('belt_fed_light_machine_gun_low.glb',0,1,1.03,.29),
 ('Compact_9mm.glb',0,1,.21,.17),
 ('knife.glb',0,1,.34,.25),
 ('drum_magazine_submachine_gun_low.glb',1,-1,.66,.23),
 ('dragunov-style.fbx',0,1,1.10,.25),
 ('compact_polymer_pistol_low.glb',0,-1,.25,.16),
]
def load(f):
 bpy.ops.wm.read_factory_settings(use_empty=True)
 if f.endswith('.fbx'):bpy.ops.import_scene.fbx(filepath=f)
 else:bpy.ops.import_scene.gltf(filepath=f)
 return [o for o in bpy.context.scene.objects if o.type=='MESH']
def decimate(obs,budget):
 total=sum(len(o.data.polygons) for o in obs)
 for o in obs:
  if len(o.data.polygons)<50 or total<=budget:continue
  bpy.context.view_layer.objects.active=o;m=o.modifiers.new('LOD','DECIMATE');m.ratio=max(.03,min(1,budget/total));bpy.ops.object.modifier_apply(modifier=m.name)
def image_for(obs):
 for o in obs:
  for m in o.data.materials:
   if not m or not m.use_nodes:continue
   n=next((x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'),None)
   if n and n.inputs['Base Color'].is_linked:
    image=n.inputs['Base Color'].links[0].from_node
    if image.type=='TEX_IMAGE':return image.image
 return next((i for i in bpy.data.images if 'basecolor' in i.name.lower() or i.name=='Image_0'),None)
def pack(name,rows):
 a=array.array('h')
 for row in rows:
  p,n,c=row[:3],row[3:6],row[6:9]
  vals=[round(x*10000) for x in p]+[round(x*30000) for x in n]+[round(c[0]*1000),round(c[1]*10000),0]
  a.extend(max(-32768,min(32767,v)) for v in vals)
 if sys.byteorder!='little':a.byteswap()
 with gzip.open(os.path.join(out,name+'.gz'),'wb',compresslevel=9) as f:f.write(a.tobytes())
 return {'file':name+'.gz','count':len(rows),'stride':9}
def bake(obs,ax,sign,L,grip,i,bounds):
 lo,hi,muzzle=bounds;span=hi[ax]-lo[ax];scale=L/span;cross=1-ax
 def coord(v):
  frac=(v[ax]-lo[ax])/span if sign>0 else (hi[ax]-v[ax])/span
  # length is calibrated for gameplay; source width/height kept proportional
  return [(v[cross]-(lo[cross]+hi[cross])*.5)*scale*(1 if ax==0 and sign>0 or ax==1 and sign<0 else -1),(v[2]-muzzle)*scale,(grip-frac)*L]
 groups={'body':[],'mag':[],'action':[]}
 for o in obs:
  mesh=o.data;mesh.calc_loop_triangles();uv=mesh.uv_layers.active;nm=o.matrix_world.to_3x3().inverted().transposed();name=o.name.lower()
  group='mag' if 'magazine' in name else 'action' if any(k in name for k in ['slide','forend','bolt','charging_handle']) else 'body'
  for tri in mesh.loop_triangles:
   block=[]
   for li,vi in zip(tri.loops,tri.vertices):
    v=o.matrix_world@mesh.vertices[vi].co;n=(nm@mesh.corner_normals[li].vector).normalized();p=coord(v);u,v=uv.data[li].uv if uv else (.5,.5)
    u=(i%4*512+4+max(0,min(1,u))*504)/2048;v=(i//4*512+4+max(0,min(1,1-v))*504)/2048
    block.append([*p,n[cross]*(1 if ax==0 and sign>0 or ax==1 and sign<0 else -1),n[2],-n[ax]*sign,22+u,v,0])
   # Single mesh source: keep its geometry intact; only named source parts move independently.
   groups[group].extend(block)
 return groups
manifest={};metadata={}
for i,details in enumerate(models):
 if not details or len(sys.argv[sys.argv.index('--')+1:])>2 and i!=int(sys.argv[sys.argv.index('--')+3]):continue
 name,ax,sign,L,grip=details;f=find(name);obs=load(f)
 ps=[o.matrix_world@v.co for o in obs for v in o.data.vertices];lo=[min(p[j] for p in ps) for j in range(3)];hi=[max(p[j] for p in ps) for j in range(3)];span=hi[ax]-lo[ax];edge=hi[ax] if sign>0 else lo[ax]
 last=[p[2] for p in ps if abs(p[ax]-edge)<span*.045];muzzle=(min(last)+max(last))/2
 im=image_for(obs);assert im is not None,name
 im.filepath_raw=os.path.join(out,f'tex{i}.png');im.file_format='PNG';im.save()
 print('bake',i,name,im.name,flush=True)
 bounds=lo,hi,muzzle
 decimate(obs,7500);g=bake(obs,ax,sign,L,grip,i,bounds)
 m={k:pack('w'+str(i)+'-'+k,v) for k,v in g.items() if v}
 obs=load(f);decimate(obs,1500);g=bake(obs,ax,sign,L,grip,i,bounds);m['world']=pack('w'+str(i)+'-world',sum(g.values(),[]))
 manifest[str(i)]=m
 metadata[str(i)]={'front':round((grip-1)*L,4),'rear':round(grip*L,4),'sight':round(max(.025,min(.14,(hi[2]-muzzle)*L/span)),4)}
json.dump(manifest,open(os.path.join(out,'weapons.json'),'w'),separators=(',',':'));json.dump(metadata,open(os.path.join(out,'mounts.json'),'w'),separators=(',',':'))
