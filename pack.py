import base64,io,struct,json
from pathlib import Path
from PIL import Image
p=Path('nature')
def b64(data):return base64.b64encode(data).decode()
imgs={}
models={}
for name in ['CommonTree_5','Pine_5','Bush_Common_Flowers']:
 gltf=json.loads((p/(name+'.gltf')).read_text())
 buf=(p/(name+'.bin')).read_bytes()
 def get(i):
  a=gltf['accessors'][i];v=gltf['bufferViews'][a['bufferView']];offset=v.get('byteOffset',0)+a.get('byteOffset',0)
  fmt='<'+{'SCALAR':'1','VEC2':'2','VEC3':'3','VEC4':'4'}[a['type']]+{5123:'H',5126:'f',5125:'I'}[a['componentType']]
  assert not v.get('byteStride')
  return list(struct.iter_unpack(fmt,buf[offset:offset+struct.calcsize(fmt)*a['count']]))
 arr=[]
 for prim in gltf['meshes'][0]['primitives']:
  m=gltf['materials'][prim['material']];print(name,m['name'])
  idx=m['pbrMetallicRoughness']['baseColorTexture']['index'];im=gltf['images'][gltf['textures'][idx]['source']]['uri']
  if im not in imgs:
   atlas=Image.open(p/im)
   dim=384 if 'Bark' in im else 512
   atlas.thumbnail((dim,dim),Image.Resampling.LANCZOS)
   out=io.BytesIO();atlas.save(out,format='WEBP',quality=85,method=5)
   imgs[im]='data:image/webp;base64,'+b64(out.getvalue())
  a=prim['attributes'];data=io.BytesIO()
  for P,N,UV,C in zip(*(get(a[k]) for k in ['POSITION','NORMAL','TEXCOORD_0','COLOR_0'])):
   data.write(struct.pack('<hhhbbbBhh',*[round(w*2048) for w in P],*[round(w*127) for w in N],round(C[0]*255),*[round(w*2048) for w in UV]))
  inds=b''.join(struct.pack('<H',*v) for v in get(prim['indices']))
  arr.append([im,b64(data.getvalue()),b64(inds)])
 models[name]=arr
Path('grove-data.js').write_text('const botanicalMaps='+json.dumps(imgs)+', botanicalSkins='+json.dumps(models)+';\n')
