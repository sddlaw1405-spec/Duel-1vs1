"""Optional actual GLES2 software playback of npm run test:graphics capture.
Requires Mesa EGL/GLES2 and Pillow; not a production dependency."""
import os, ctypes as C, json, base64, sys, time, io
from PIL import Image,ImageDraw
os.environ.setdefault('EGL_PLATFORM','surfaceless')
E=C.CDLL('libEGL.so.1'); G=C.CDLL('libGLESv2.so.2')
I=C.c_int; U=C.c_uint; F=C.c_float; P=C.c_void_p; B=C.c_ubyte
def fn(lib,name,restype,*args):
 f=getattr(lib,name);f.restype=restype;f.argtypes=args;return f
getDisplay=fn(E,'eglGetDisplay',P,P);init=fn(E,'eglInitialize',U,P,C.POINTER(I),C.POINTER(I));bindAPI=fn(E,'eglBindAPI',U,U)
choose=fn(E,'eglChooseConfig',U,P,C.POINTER(I),C.POINTER(P),I,C.POINTER(I));surface=fn(E,'eglCreatePbufferSurface',P,P,P,C.POINTER(I));context=fn(E,'eglCreateContext',P,P,P,P,C.POINTER(I));make=fn(E,'eglMakeCurrent',U,P,P,P,P)
D=getDisplay(None);major=I();minor=I();assert init(D,C.byref(major),C.byref(minor));assert bindAPI(0x30A0)
attrs=(I*13)(0x3033,1,0x3040,4,0x3024,8,0x3023,8,0x3022,8,0x3025,24,0x3038);cfg=P();num=I()
assert choose(D,attrs,C.byref(cfg),1,C.byref(num)) and num.value
S=surface(D,cfg,(I*5)(0x3057,800,0x3056,450,0x3038));CT=context(D,cfg,None,(I*3)(0x3098,2,0x3038));assert S and CT and make(D,S,S,CT)
def gl(n,r,*a):return fn(G,'gl'+n,r,*a)
createShader=gl('CreateShader',U,U);source=gl('ShaderSource',None,U,I,C.POINTER(C.c_char_p),C.POINTER(I));compileShader=gl('CompileShader',None,U);shaderiv=gl('GetShaderiv',None,U,U,C.POINTER(I));shaderlog=gl('GetShaderInfoLog',None,U,I,C.POINTER(I),P)
create=gl('CreateProgram',U);attach=gl('AttachShader',None,U,U);attrib=gl('BindAttribLocation',None,U,U,C.c_char_p);link=gl('LinkProgram',None,U);programiv=gl('GetProgramiv',None,U,U,C.POINTER(I));programlog=gl('GetProgramInfoLog',None,U,I,C.POINTER(I),P)
use=gl('UseProgram',None,U);getloc=gl('GetUniformLocation',I,U,C.c_char_p)
j=json.load(open(sys.argv[1] if len(sys.argv)>1 else '/tmp/duel15-gl.json'));prog=create()
for typ,src in j['shaders'].items():
 sh=createShader(int(typ));encoded=C.c_char_p(src.encode());source(sh,1,C.byref(encoded),None);compileShader(sh);ok=I();shaderiv(sh,0x8B81,C.byref(ok))
 if not ok.value:
  log=C.create_string_buffer(8192);shaderlog(sh,8192,None,log);raise RuntimeError(log.value.decode())
 attach(prog,sh)
for i,n in enumerate(['a','n','tint','joint']):attrib(prog,i,n.encode())
link(prog);ok=I();programiv(prog,0x8B82,C.byref(ok))
if not ok.value:
 log=C.create_string_buffer(8192);programlog(prog,8192,None,log);raise RuntimeError(log.value.decode())
use(prog);enable=gl('Enable',None,U);enable(0x0B71)
if 'atlas' in j:
 tex=U();gl('GenTextures',None,I,C.POINTER(U))(1,C.byref(tex))
 gl('BindTexture',None,U,U)(0x0DE1,tex)
 raw=C.create_string_buffer(base64.b64decode(j['atlas']))
 gl('TexImage2D',None,U,I,I,I,I,I,U,U,P)(0x0DE1,0,0x1908,*j['atlasSize'],0,0x1908,0x1401,raw)
 for param,val in [(0x2801,0x2601),(0x2800,0x2601),(0x2802,0x812F),(0x2803,0x812F)]:gl('TexParameteri',None,U,U,I)(0x0DE1,param,val)
if j.get('operatorJPEG'):
 for key,unit in [('operatorJPEG',1),('worldJPEG',0),('weaponJPEG',2)]:
  if not j.get(key):continue
  im=Image.open(io.BytesIO(base64.b64decode(j[key]))).convert('RGBA');raw=C.create_string_buffer(im.tobytes());tex=U();gl('ActiveTexture',None,U)(0x84C0+unit);gl('GenTextures',None,I,C.POINTER(U))(1,C.byref(tex));gl('BindTexture',None,U,U)(0x0DE1,tex);gl('TexImage2D',None,U,I,I,I,I,I,U,U,P)(0x0DE1,0,0x1908,*im.size,0,0x1908,0x1401,raw)
  for param,val in [(0x2801,0x2601),(0x2800,0x2601),(0x2802,0x812F),(0x2803,0x812F)]:gl('TexParameteri',None,U,U,I)(0x0DE1,param,val)
 gl('Uniform1i',None,I,I)(getloc(prog,b'operatorAtlas'),1);gl('Uniform1i',None,I,I)(getloc(prog,b'weaponAtlas'),2);gl('Uniform1i',None,I,I)(getloc(prog,b'materialAtlas'),0);gl('ActiveTexture',None,U)(0x84C0)
gen=gl('GenBuffers',None,I,C.POINTER(U));bind=gl('BindBuffer',None,U,U);data=gl('BufferData',None,U,C.c_ssize_t,P,U);ids=(U*len(j['buffers']))();gen(len(ids),ids)
for k,b in enumerate(j['buffers']):
 if b is None:continue
 raw=base64.b64decode(b);buf=C.create_string_buffer(raw);bind(0x8892,ids[k]);data(0x8892,len(raw),buf,0x88E4)
locs={}
def loc(n):
 if n not in locs:locs[n]=getloc(prog,n.encode())
 return locs[n]
ops={'viewport':gl('Viewport',None,I,I,I,I),'clearColor':gl('ClearColor',None,F,F,F,F),'clear':gl('Clear',None,U),'enableVertexAttribArray':gl('EnableVertexAttribArray',None,U),'disableVertexAttribArray':gl('DisableVertexAttribArray',None,U),'vertexAttrib3f':gl('VertexAttrib3f',None,U,F,F,F),'vertexAttribPointer':gl('VertexAttribPointer',None,U,I,U,B,I,P),'draw':gl('DrawArrays',None,U,I,I),'uniform1f':gl('Uniform1f',None,I,F),'uniform3f':gl('Uniform3f',None,I,F,F,F),'uniform3fv':gl('Uniform3fv',None,I,I,C.POINTER(F)),'uniformMatrix4fv':gl('UniformMatrix4fv',None,I,I,B,C.POINTER(F))}
err=gl('GetError',U);finish=gl('Finish',None);read=gl('ReadPixels',None,I,I,I,I,U,U,P);montage=Image.new('RGB',(800,((len(j['frames'])+3)//4)*132),'#101619');d=ImageDraw.Draw(montage)
for i,frame in enumerate(j['frames']):
 t=time.perf_counter()
 for op in frame['ops']:
  name,*a=op
  if name=='bind':bind(0x8892,ids[a[0]])
  elif name=='uniformMatrix4fv':ops[name](loc(a[0]),len(a[2])//16,a[1],(F*len(a[2]))(*a[2]))
  elif name=='uniform3fv':ops[name](loc(a[0]),1,(F*3)(*a[1]))
  elif name.startswith('uniform'):ops[name](loc(a[0]),*a[1:])
  else:ops[name](*a)
 finish();assert err()==0,frame['name'];pixels=(B*(800*450*4))();read(0,0,800,450,0x1908,0x1401,pixels);assert err()==0
 image=Image.frombytes('RGBA',(800,450),bytes(pixels)).transpose(Image.Transpose.FLIP_TOP_BOTTOM).convert('RGB');assert len(image.getcolors(maxcolors=360001))>100,frame['name']
 x=(i%4)*200;y=(i//4)*132;montage.paste(image.resize((200,112)),(x,y));d.text((x+3,y+114),frame['name'],fill='#e8ece7');print(frame['name'],round((time.perf_counter()-t)*1000),'ms',flush=True)
montage.save('/tmp/duel16-contact.png');print('GLES2 shaders compiled and all frames rendered')
