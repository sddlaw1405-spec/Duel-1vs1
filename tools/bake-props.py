"""CC0 scene props -> unit bounds and compact static triangle records (Blender)."""
import bpy,bmesh,sys,glob,os,array,gzip,json
from mathutils import Vector
src,out=sys.argv[sys.argv.index('--')+1:][:2];os.makedirs(out,exist_ok=True)
budgets={'crate':600,'bench':700,'marketstall':1000,'desk':460,'cabinet':450,'vehicle':1800,'barrier':450,'train':2000,'metrobench':500,'ticket':450,'display':400}
manifest={}
for name,budget in budgets.items():
 f=os.path.join(src,name+'.glb');bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=f)
 obs=[o for o in bpy.context.scene.objects if o.type=='MESH'];ps=[o.matrix_world@Vector(v) for o in obs for v in o.bound_box];lo=[min(p[i] for p in ps) for i in range(3)];hi=[max(p[i] for p in ps) for i in range(3)];size=[max(.001,hi[i]-lo[i]) for i in range(3)];total=sum(len(o.data.polygons) for o in obs);data=array.array('h');count=0
 for o in obs:
  if o.data.users>1:o.data=o.data.copy()
  material=o.data.materials[0].name.lower() if o.data.materials else ''
  if name=='vehicle' and ('interior' in material or 'steering' in o.name.lower()):continue
  # The source has flat-shaded split corners. Weld coincident points before
  # simplifying; otherwise the decimator erases disconnected car body triangles.
  bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.00008);bm.to_mesh(o.data);bm.free()
  ratio=budget/total
  if name=='vehicle' and ('paint' in material or 'glass' in material):ratio=max(ratio,.52)
  if name=='train' and (material in ['shell','glass','accent']):ratio=max(ratio,.8)
  if len(o.data.polygons)>25 and ratio<1:
   if o.data.users>1:o.data=o.data.copy()
   bpy.context.view_layer.objects.active=o;m=o.modifiers.new('LOD','DECIMATE');m.ratio=max(.02,ratio);bpy.ops.object.modifier_apply(modifier=m.name)
  mesh=o.data;mesh.calc_loop_triangles();nm=o.matrix_world.to_3x3().inverted().transposed()
  for tri in mesh.loop_triangles:
   mat=mesh.materials[tri.material_index] if tri.material_index<len(mesh.materials) else None;c=[.45,.46,.47]
   if mat:
    c=mat.diffuse_color[:3];n=next((x for x in mat.node_tree.nodes if x.type=='BSDF_PRINCIPLED'),None) if mat.use_nodes else None
    if n:c=n.inputs['Base Color'].default_value[:3]
   c=[max(.025,min(1,max(0,x)**.65)) for x in c]
   for li,vi in zip(tri.loops,tri.vertices):
    v=o.matrix_world@mesh.vertices[vi].co;n=(nm@mesh.corner_normals[li].vector).normalized();p=[(v[i]-lo[i])/size[i]-.5 for i in range(3)]
    p=[p[0],p[2],p[1]];n=[n.x,n.z,n.y]
    data.extend([round(x*10000) for x in p]+[round(x*30000) for x in n]+[round(c[0]*1000),round(c[1]*10000),round(c[2]*10000)]);count+=1
 if sys.byteorder!='little':data.byteswap()
 with gzip.open(os.path.join(out,name+'.gz'),'wb',compresslevel=9) as f:f.write(data.tobytes())
 manifest[name]={'file':name+'.gz','count':count,'stride':9};print(name,count//3,flush=True)
json.dump(manifest,open(os.path.join(out,'props.json'),'w'),separators=(',',':'))
