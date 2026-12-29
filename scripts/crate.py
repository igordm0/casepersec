# Zamienia crate.glb i wypalone tekstury (Blender) na małe pliki dla gry: python3 scripts/crate.py <katalog z bk_*.png i crate.glb> gfx
import json, struct, sys
import numpy as np
from PIL import Image

src, dst = sys.argv[1], sys.argv[2]
b = open(f'{src}/crate.glb', 'rb').read()
n = struct.unpack('<I', b[12:16])[0]
j = json.loads(b[20 : 20 + n])
bin_ = b[28 + n :]
T = {5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}
K = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}


def acc(i):
    a = j['accessors'][i]
    v = j['bufferViews'][a['bufferView']]
    o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    return np.frombuffer(bin_, T[a['componentType']], a['count'] * K[a['type']], o).reshape(-1, K[a['type']])


out, head = b'', []


def put(x):
    global out
    out += b'\0' * (-len(out) % 4)
    o = len(out)
    out += x.tobytes()
    return o


for nd in j['nodes']:
    p = j['meshes'][nd['mesh']]['primitives'][0]
    pos, nor, uv = (acc(p['attributes'][k]) for k in ('POSITION', 'NORMAL', 'TEXCOORD_0'))
    idx = acc(p['indices'])
    assert len(pos) < 65536
    head.append(dict(name=nd['name'], at=nd.get('translation', [0, 0, 0]), n=len(pos), c=int(idx.size), p=put(pos.astype('<f4')), o=put(np.round(nor * 127).astype('i1')), u=put(np.round(np.clip(uv, 0, 1) * 65535).astype('<u2')), i=put(idx.astype('<u2'))))
h = json.dumps(head, separators=(',', ':')).encode()
open(f'{dst}/crate.bin', 'wb').write(struct.pack('<I', len(h)) + h + b'\0' * (-len(h) % 4) + out)
im = lambda k, m: Image.open(f'{src}/bk_{k}.png').convert(m)
im('col', 'RGB').save(f'{dst}/crate-col.webp', quality=80, method=6)
im('nrm', 'RGB').save(f'{dst}/crate-nrm.webp', quality=84, method=6)
Image.merge('RGB', [im('ao', 'L'), im('rgh', 'L'), im('met', 'L')]).save(f'{dst}/crate-orm.webp', quality=78, method=6)
im('msk', 'L').resize((512, 512), Image.LANCZOS).convert('RGB').save(f'{dst}/crate-msk.webp', quality=70, method=6)
print({x['name']: x['n'] for x in head}, len(out))
