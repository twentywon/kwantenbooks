# glbmerge.py OLD.b64.txt NEW.b64.txt OUT.b64.txt name[,name…]  — replaces the named meshes of OLD with the ones of NEW (same node names), keeps everything else, drops data nobody uses
import sys, json, struct, base64
def load(p):
    b = base64.b64decode(open(p).read()); jl = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + jl]); o = 20 + jl; bl = struct.unpack('<I', b[o:o + 4])[0]; return j, b[o + 8:o + 8 + bl]
old, obin = load(sys.argv[1]); new, nbin = load(sys.argv[2]); names = sys.argv[4].split(',')
src = {id(old): obin, id(new): nbin}
views = []; accs = []; blob = bytearray()
def add_view(j, vi):
    v = dict(j['bufferViews'][vi]); data = src[id(j)][v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]
    while len(blob) % 4: blob.append(0)
    v['byteOffset'] = len(blob); v['buffer'] = 0; blob.extend(data); views.append(v); return len(views) - 1
vmap = {}
def view(j, vi):
    k = (id(j), vi)
    if k not in vmap: vmap[k] = add_view(j, vi)
    return vmap[k]
amap = {}
def acc(j, ai):
    k = (id(j), ai)
    if k not in amap:
        a = dict(j['accessors'][ai]); assert 'sparse' not in a
        if 'bufferView' in a: a['bufferView'] = view(j, a['bufferView'])
        accs.append(a); amap[k] = len(accs) - 1
    return amap[k]
def prims(j, mesh, mat=None):
    out = []
    for p in mesh['primitives']:
        assert 'extensions' not in p, 'compressed primitive'
        q = dict(p); q['attributes'] = {k: acc(j, v) for k, v in p['attributes'].items()}
        if 'indices' in p: q['indices'] = acc(j, p['indices'])
        if 'targets' in p: q['targets'] = [{k: acc(j, v) for k, v in t.items()} for t in p['targets']]
        if mat is not None: q['material'] = mat
        out.append(q)
    return out
nn = {n['name']: n for n in new['nodes']}; on = {n['name']: n for n in old['nodes']}
swap = {}
for k in names:
    a, b = on[k], nn[k]
    for t in ('translation', 'rotation', 'scale', 'matrix'):
        a.pop(t, None)
        if t in b: a[t] = b[t]
    swap[a['mesh']] = new['meshes'][b['mesh']]
for i, m in enumerate(old['meshes']):
    if i in swap:
        mat = m['primitives'][0].get('material'); m['primitives'] = prims(new, swap[i], mat); print('swapped', m['name'], 'material', old['materials'][mat]['name'] if mat is not None else None)
    else: m['primitives'] = prims(old, m)
for s in old.get('skins', []):
    if 'inverseBindMatrices' in s: s['inverseBindMatrices'] = acc(old, s['inverseBindMatrices'])
for an in old.get('animations', []):
    for s in an['samplers']: s['input'] = acc(old, s['input']); s['output'] = acc(old, s['output'])
for im in old.get('images', []):
    if 'bufferView' in im: im['bufferView'] = view(old, im['bufferView'])
old['accessors'] = accs; old['bufferViews'] = views
while len(blob) % 4: blob.append(0)
old['buffers'] = [{'byteLength': len(blob)}]
js = json.dumps(old, separators=(',', ':'), ensure_ascii=False).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
out = b'glTF' + struct.pack('<II', 2, 12 + 8 + len(js) + 8 + len(blob)) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(blob)) + b'BIN\0' + bytes(blob)
open(sys.argv[3], 'w').write(base64.b64encode(out).decode()); print('wrote', len(out) // 1024, 'KB')
