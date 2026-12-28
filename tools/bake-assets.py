"""Offline GLB conversion for DUEL. Run Blender -b -t 2 -P tools/bake-assets.py -- SOURCE_DIR OUTPUT_DIR.
Source models and CC0 provenance listed in public/assets/CREDITS.md.
Quantized baked geometry retains original triangle shapes, UVs and named moving parts.
"""
import bpy, math, sys, os, gzip, struct, json, glob, array
from mathutils import Vector
src,out=sys.argv[sys.argv.index('--')+1:][:2];os.makedirs(out,exist_ok=True)
chars={'recon':'soldier','assault':'army-soldier-in-desert-camouflage','urban':'soldier-in-camouflage-uniform','winter':'soldier-in-snow-camouflage'}
guns=['tactical-shooter-hill-town-attacker-assault-rifle-b84190ac','fps-weapon-set-and-firing-range-battle-rifle-5ba2a611','tactical-shooter-hill-town-bolt-sniper-rifle-4bf1076c','target-pistol','fps-weapon-set-and-firing-range-smg-e216f9a5','fps-weapon-set-and-firing-range-pump-shotgun-2eb64e5c','lmg','tactical-shooter-hill-town-service-pistol-bc484087','knife','smg2','marksman','fps-weapon-set-and-firing-range-compact-pistol-1ac660a7']
front=[-.72,-.67,-.90,-.31,-.52,-.87,-.79,-.28,-.48,-.47,-.82,-.34];rear=[.43,.43,.48,.16,.29,.48,.43,.15,.18,.26,.46,.17];sight=[.137,.158,.18,.112,.148,.115,.145,.105,.15,.152,.162,.116]
manifest={'weapons':{},'operators':{},'atlas':'operators.jpg'}
def load(name):
 bpy.ops.wm.read_factory_settings(use_empty=True)
 bpy.ops.import_scene.gltf(filepath=os.path.join(src,name+'.glb'))
 return [o for o in bpy.context.scene.objects if o.type=='MESH']
def bounds(obs):
 pts=[o.matrix_world@Vector(v) for o in obs for v in o.bound_box]
 return [min(p[i] for p in pts) for i in range(3)],[max(p[i] for p in pts) for i in range(3)]
def decimate(obs,budget):
 total=sum(len(o.data.polygons) for o in obs)
 for o in obs:
  if len(o.data.polygons)<50 or total<=budget:continue
  bpy.context.view_layer.objects.active=o
  m=o.modifiers.new('Runtime LOD','DECIMATE');m.ratio=max(.03,min(1,budget/total));bpy.ops.object.modifier_apply(modifier=m.name)
def color(mat):
 if mat is None:return [.3,.32,.33]
 c=mat.diffuse_color[:3]
 if mat.use_nodes:
  n=next((x for x in mat.node_tree.nodes if x.type=='BSDF_PRINCIPLED'),None)
  if n:c=n.inputs['Base Color'].default_value[:3]
 return [max(.025,min(1,max(0,x)**.7)) for x in c]
def pack(name,rows,stride):
 a=array.array('h')
 for row in rows:
  p,n,c=row[:3],row[3:6],row[6:9]
  vals=[round(x*10000) for x in p]+[round(x*30000) for x in n]+[round(c[0]*1000),round(c[1]*10000),round(c[2]*10000)]
  if stride==12: vals += [int(row[9]),int(row[10]),round(row[11]*10000)]
  a.extend(max(-32768,min(32767,v)) for v in vals)
 if sys.byteorder!='little':a.byteswap()
 with gzip.open(os.path.join(out,name+'.gz'),'wb',compresslevel=9) as f:f.write(a.tobytes())
 return {'file':name+'.gz','count':len(rows),'stride':stride}
def clamp(v):return max(0,min(1,v))
def weights(p):
 x,y,z=p;side=abs(x);j=0 if x<0 else 1
 if y<.92 and (side<.245 or y<.60):
  a,b,foot=(3,4,11) if j==0 else (5,6,12)
  if y<.22:return b,foot,clamp((y-.06)/.16)
  if y>.73:return a,0,clamp((.96-y)/.23)
  return a,b,clamp((y-.38)/.20)
 if y>1.49:return 2,1,clamp((y-1.49)/.14)
 arm=(7,8) if j==0 else (9,10)
 edge=.22 if y>1.20 else .245
 if y<1.53 and side>edge:
  if y>1.27:return arm[0],1,clamp((side-edge)/.065)
  return *arm,clamp((y-1.00)/.22)
 return 1,0,clamp((y-.88)/.25)
def baked_char(obs,lo,hi,tile):
 rows=[];legs=[];scale=1.79/(hi[2]-lo[2]);cx=(hi[0]+lo[0])*.5;cz=(hi[1]+lo[1])*.5
 for o in obs:
  m=o.data;m.calc_loop_triangles();uv=m.uv_layers.active.data;nm=o.matrix_world.to_3x3().inverted().transposed()
  for tri in m.loop_triangles:
   block=[]
   for li,vi in zip(tri.loops,tri.vertices):
    q=o.matrix_world@m.vertices[vi].co;n=(nm@m.corner_normals[li].vector).normalized();p=[(q.x-cx)*scale,(q.z-lo[2])*scale,(q.y-cz)*scale];u,v=uv[li].uv
    # 2x2 atlas, 2px padding per tile; WebGL uploads top row first.
    u=(tile%2*512+2+clamp(u)*508)/1024;v=(tile//2*512+2+clamp(1-v)*508)/1024
    a,b,w=weights(p);block.append([*p,n.x,n.z,n.y,18+u,v,0,a,b,w])
   rows.extend(block)
   if max(r[1] for r in block)<.99 and max(abs(r[0]) for r in block)<.29:legs.extend(block)
 return rows,legs
for tile,(key,name) in enumerate(chars.items()):
 if not os.path.exists(os.path.join(src,name+'.glb')):name='soldier'
 print('OP',key,name,flush=True)
 for lod,budget in [('h',6300),('l',2300)]:
  obs=load(name);lo,hi=bounds(obs);decimate(obs,budget);body,legs=baked_char(obs,lo,hi,tile);manifest['operators'][key+lod]={'body':pack(key+lod+'-body',body,12),'legs':pack(key+lod+'-legs',legs,12)}
  if key=='recon' and lod=='h':
   manifest['hands']={}
   for sign,hand in [(-1,'left'),(1,'right')]:
    block=[]
    for a in range(0,len(body),3):
     tri=body[a:a+3]
     if not all(r[0]*sign>.235 and .65<r[1]<1.18 for r in tri):continue
     for r in tri:
      x,y,z,nx,ny,nz=r[:6];p=[(x-sign*.315)*.98,(z+.005)*.90-max(0,y-.85)*.48,(y-.82)*.96];block.append([*p,nx,nz,ny,*r[6:9]])
    manifest['hands'][hand]=pack('hand-'+hand,block,9)
def baked_gun(obs,lo,hi,i):
 groups={'body':[],'mag':[],'action':[]}
 # Map source axis (+Z muzzle in glTF) to existing viewmodel coordinates. 
 scale=(rear[i]-front[i])/max(.001,hi[1]-lo[1])
 # Preserve normalized optic alignment and keep the original animation attachment anchors.
 height=sight[i]+(.035 if i in (1,2,4,9,10) else 0)
 for o in obs:
  mesh=o.data;mesh.calc_loop_triangles();nm=o.matrix_world.to_3x3().inverted().transposed();name=o.name.lower()
  group='mag' if name.startswith('magazine') else 'action' if name.startswith(('bolt.','slide.','charge.','pump.','fore-end.','foreend.')) else 'body'
  for tri in mesh.loop_triangles:
   mat=mesh.materials[tri.material_index] if tri.material_index<len(mesh.materials) else None;c=color(mat)
   for li,vi in zip(tri.loops,tri.vertices):
    v=o.matrix_world@mesh.vertices[vi].co;n=(nm@mesh.corner_normals[li].vector).normalized()
    p=[(v.x-(lo[0]+hi[0])/2)*scale*.95,(v.z-hi[2])*scale+height,front[i]+(v.y-lo[1])*scale]
    groups[group].append([*p,n.x,n.z,n.y,*c])
 return groups
for i,name in enumerate(guns):
 print('GUN',i,name,flush=True);obs=load(name);lo,hi=bounds(obs);decimate(obs,7500);g=baked_gun(obs,lo,hi,i)
 m={k:pack('w'+str(i)+'-'+k,v,9) for k,v in g.items() if v}
 obs=load(name);lo,hi=bounds(obs);decimate(obs,1500);g=baked_gun(obs,lo,hi,i);world=sum(g.values(),[]);m['world']=pack('w'+str(i)+'-world',world,9);manifest['weapons'][str(i)]=m
with open(os.path.join(out,'manifest.json'),'w') as f:json.dump(manifest,f,separators=(',',':'))
