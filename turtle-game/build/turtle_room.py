"""The turtle's living room: modelled, lit and baked in Blender (Cycles), then written out as the game's room files.
(The method and the room shell are those of the yumidogs living room; the furniture is the turtle's: paddling pool, basking stone, heat lamp.)

    python build/turtle_room.py [--res 2048] [--lm 1024] [--spp 192] [--out assets] [--stage model|bake|all] [--preview file.png]

Game space is x right, y up, z towards the player; Blender is x right, y away, z up, so (x, y, z) -> (x, -z, y).
Three meshes come out (room_floor, room_walls, room_props), each with one albedo atlas and three light maps:
base (sun, sky and bounced light), sun (the sun's direct light alone, so a real-time shadow can take it away again) and lamp.
"""
import bpy, bmesh, math, random, sys, os, json, struct, base64
from mathutils import Vector, Matrix
import numpy as np

ARGV = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
def arg(k, d):
    return type(d)(ARGV[ARGV.index(k) + 1]) if k in ARGV else d
RES, LMR, SPP = arg('--res', 2048), arg('--lm', 1024), arg('--spp', 192)
SKY, FILL = arg('--sky', 4.5), arg('--fill', 60.)
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(arg('--out', os.path.join(HERE, '..', 'assets')))
TMP = os.path.abspath(arg('--tmp', os.path.join(HERE, '_room')))
STAGE = arg('--stage', 'all'); PREVIEW = arg('--preview', '')
os.makedirs(TMP, exist_ok=True)
random.seed(7)

SUN_DIR = Vector((.7827, -.582, .2208)).normalized()      # game space: the way the sunlight travels
LAMP = (-1.25, .56, -1.05)                               # the bulb of the heat lamp, low over the basking stone
STONE = (-1.25, -1.05); POOL = (1.25, -.85)
G = lambda x, y, z: Vector((x, -z, y))

# ---------------------------------------------------------------- scene
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
COL = scene.collection

def link(ob, grp):
    COL.objects.link(ob); ob['grp'] = grp; return ob

def mesh_obj(name, bm, grp, mat, smooth=True):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = smooth
    if mat: me.materials.append(mat)
    return link(bpy.data.objects.new(name, me), grp)

def box(name, x0, x1, y0, y1, z0, z1, grp, mat, bev=0., seg=2, soft=0, bulge=None, cuts=3):
    """axis-aligned box in game space; soft>0 rounds it into a cushion (subdivision levels); bulge=(top, side) puffs it"""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    c = Vector(((x0 + x1) / 2, -(z0 + z1) / 2, (y0 + y1) / 2)); s = Vector((x1 - x0, z1 - z0, y1 - y0))
    for v in bm.verts: v.co = Vector((c.x + v.co.x * s.x, c.y + v.co.y * s.y, c.z + v.co.z * s.z))
    if bev > 0: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bev, segments=seg, profile=.5, affect='EDGES')
    if soft:
        bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=cuts, use_grid_fill=True)
        ob = mesh_obj(name, bm, grp, mat)
        m = ob.modifiers.new('s', 'SUBSURF'); m.levels = soft; m.render_levels = soft
        apply_mods(ob)
        if bulge:
            me = ob.data
            for v in me.vertices:
                u = (v.co.x - c.x) / (s.x / 2); w = (v.co.y - c.y) / (s.y / 2); h = (v.co.z - c.z) / (s.z / 2)
                k = max(0, 1 - u * u) * max(0, 1 - w * w)
                if h > .2: v.co.z += bulge[0] * k * min(1, (h - .2) / .5)
                if abs(w) > .4: v.co.y += math.copysign(bulge[1], w) * max(0, 1 - u * u) * max(0, 1 - h * h) * min(1, (abs(w) - .4) / .4)
        return ob
    return mesh_obj(name, bm, grp, mat, smooth=bev > 0)

def turn(ob, rx=0., ry=0., rz=0.):
    """turn an object about the middle of its own box (Blender axes, radians)"""
    me = ob.data; c = sum((v.co for v in me.vertices), Vector()) / len(me.vertices); R = Matrix.Rotation(rz, 4, 'Z') @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rx, 4, 'X')
    for v in me.vertices: v.co = c + R @ (v.co - c)
    return ob

def apply_mods(ob):
    dg = bpy.context.evaluated_depsgraph_get(); ev = ob.evaluated_get(dg)
    me = bpy.data.meshes.new_from_object(ev); old = ob.data; ob.modifiers.clear(); ob.data = me; bpy.data.meshes.remove(old)

def lathe(name, cx, cz, prof, grp, mat, seg=40, y0=0.):
    """profile of (radius, height) turned about the upright axis at (cx, cz)"""
    bm = bmesh.new(); rings = []
    for r, y in prof:
        rings.append([bm.verts.new(G(cx + math.cos(a) * r, y0 + y, cz + math.sin(a) * r)) for a in [i / seg * 2 * math.pi for i in range(seg)]])
    for a, b in zip(rings, rings[1:]):
        for i in range(seg):
            j = (i + 1) % seg
            try: bm.faces.new((a[i], b[i], b[j], a[j]))
            except ValueError: pass
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return mesh_obj(name, bm, grp, mat)

def tube(name, pts, rad, grp, mat, seg=12, res=10):
    """a round rod along game-space points"""
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = rad; cu.bevel_resolution = seg // 4; cu.resolution_u = res; cu.use_fill_caps = True
    sp = cu.splines.new('NURBS'); sp.points.add(len(pts) - 1)
    for p, q in zip(sp.points, pts): p.co = (*G(*q), 1)
    sp.use_endpoint_u = True; sp.order_u = min(4, len(pts))
    ob = bpy.data.objects.new(name, cu); COL.objects.link(ob)
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    bpy.data.objects.remove(ob); me.materials.append(mat)
    for p in me.polygons: p.use_smooth = True
    return link(bpy.data.objects.new(name, me), grp)

def torus(name, cx, y, cz, R, r, grp, mat, sy=1., seg=48, rs=20):
    bm = bmesh.new(); rings = []
    for i in range(seg):
        a = i / seg * 2 * math.pi
        rings.append([bm.verts.new(G(cx + math.cos(a) * (R + r * math.cos(b)), y + r * sy * math.sin(b), cz + math.sin(a) * (R + r * math.cos(b)))) for b in [j / rs * 2 * math.pi for j in range(rs)]])
    for i in range(seg):
        a, b = rings[i], rings[(i + 1) % seg]
        for j in range(rs):
            k = (j + 1) % rs; bm.faces.new((a[j], a[k], b[k], b[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return mesh_obj(name, bm, grp, mat)

def plane(name, corners, grp, mat, cuts=0):
    bm = bmesh.new(); f = bm.faces.new([bm.verts.new(G(*c)) for c in corners])
    if cuts: bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=cuts, use_grid_fill=True)
    return mesh_obj(name, bm, grp, mat, smooth=False)

# ---------------------------------------------------------------- materials (procedural; only colour and bump matter to the bake)
def mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
    for n in list(nt.nodes):
        if n.type != 'OUTPUT_MATERIAL' and n.type != 'BSDF_PRINCIPLED': nt.nodes.remove(n)
    b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Roughness'].default_value = .6
    try: b.inputs['Specular IOR Level'].default_value = .3
    except KeyError: pass
    return m, nt, b
N = lambda nt, t, **k: (lambda n: ([setattr(n, a, v) for a, v in k.items()], n)[1])(nt.nodes.new(t))
def L(nt, a, b): nt.links.new(a, b)
def coords(nt, scale=(1, 1, 1), loc=(0, 0, 0), rot=(0, 0, 0)):
    tc = N(nt, 'ShaderNodeTexCoord'); mp = N(nt, 'ShaderNodeMapping')
    mp.inputs['Scale'].default_value = scale; mp.inputs['Location'].default_value = loc; mp.inputs['Rotation'].default_value = rot
    L(nt, tc.outputs['Object'], mp.inputs['Vector']); return mp.outputs['Vector']
def noise(nt, vec, scale, detail=4, rough=.55, w=None):
    n = N(nt, 'ShaderNodeTexNoise', noise_dimensions='4D' if w is not None else '3D')
    n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail; n.inputs['Roughness'].default_value = rough
    L(nt, vec, n.inputs['Vector'])
    if w is not None: L(nt, w, n.inputs['W'])
    return n
def ramp(nt, fac, stops):
    r = N(nt, 'ShaderNodeValToRGB'); e = r.color_ramp.elements
    while len(e) < len(stops): e.new(.5)
    for el, (p, c) in zip(e, stops): el.position = p; el.color = (*c, 1) if len(c) == 3 else c
    L(nt, fac, r.inputs['Fac']); return r.outputs['Color']
def mix(nt, a, b, fac, mode='MIX'):
    m = N(nt, 'ShaderNodeMix', data_type='RGBA', blend_type=mode)
    for s, v in ((m.inputs[6], a), (m.inputs[7], b), (m.inputs[0], fac)):
        if hasattr(v, 'is_linked'): L(nt, v, s)
        elif isinstance(v, (int, float)): s.default_value = v
        else: s.default_value = (*v, 1)
    return m.outputs[2]
def math_(nt, op, a, b=None, c=None):
    m = N(nt, 'ShaderNodeMath', operation=op)
    for s, v in zip(m.inputs, (a, b, c)):
        if v is None: continue
        if hasattr(v, 'is_linked'): L(nt, v, s)
        else: s.default_value = v
    return m.outputs[0]
def bump(nt, bsdf, h, strength=.2, dist=.002):
    b = N(nt, 'ShaderNodeBump'); b.inputs['Strength'].default_value = strength; b.inputs['Distance'].default_value = dist
    L(nt, h, b.inputs['Height']); L(nt, b.outputs['Normal'], bsdf.inputs['Normal'])
def flat(name, col, rough=.6, bump_scale=0, bump_s=.1):
    m, nt, b = mat(name); b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough
    if bump_scale:
        n = noise(nt, coords(nt), bump_scale, 3); bump(nt, b, n.outputs['Fac'], bump_s, .001)
    return m
def img_mat(name, img, scale, loc=(0, 0, 0), rot=(0, 0, 0), rough=.8, bump_scale=0, proj='FLAT'):
    m, nt, b = mat(name); b.inputs['Roughness'].default_value = rough
    t = N(nt, 'ShaderNodeTexImage'); t.image = img; t.extension = 'REPEAT'; t.projection = proj
    if proj == 'BOX': t.projection_blend = .2
    v = coords(nt, scale, loc, rot); L(nt, v, t.inputs['Vector']); L(nt, t.outputs['Color'], b.inputs['Base Color'])
    if bump_scale:
        n = noise(nt, coords(nt), bump_scale, 3); bump(nt, b, n.outputs['Fac'], .25, .001)
    return m
def np_img(name, a):
    """float array h,w,3 (sRGB 0..1) -> image"""
    h, w = a.shape[:2]; im = bpy.data.images.new(name, w, h, alpha=False)
    px = np.ones((h, w, 4), np.float32); px[..., :3] = np.power(np.clip(a[::-1], 0, 1), 2.2); im.pixels.foreach_set(px.ravel()); im.pack(); return im

def m_floor():
    """oak boards along x: each board its own tone and its own grain"""
    m, nt, b = mat('oak_floor'); b.inputs['Roughness'].default_value = .45
    v = coords(nt)
    br = N(nt, 'ShaderNodeTexBrick', offset=.37, offset_frequency=2); L(nt, v, br.inputs['Vector'])
    br.inputs['Scale'].default_value = 1; br.inputs['Mortar Size'].default_value = .0009; br.inputs['Mortar Smooth'].default_value = .4
    br.inputs['Brick Width'].default_value = 1.35; br.inputs['Row Height'].default_value = .118; br.inputs['Bias'].default_value = -.1
    br.inputs['Color1'].default_value = (0, 0, 0, 1); br.inputs['Color2'].default_value = (1, 1, 1, 1); br.inputs['Mortar'].default_value = (.5, .5, .5, 1)
    idx = math_(nt, 'MULTIPLY', br.outputs['Color'], 37.)
    st = coords(nt, (1.1, 26, 1))                                   # grain stretched along the board
    g1 = noise(nt, st, 3.2, 6, .62, idx); g2 = noise(nt, st, 14, 3, .5, idx)
    wv = N(nt, 'ShaderNodeTexWave', wave_type='BANDS', bands_direction='Y'); L(nt, st, wv.inputs['Vector'])
    wv.inputs['Scale'].default_value = 1.6; wv.inputs['Distortion'].default_value = 5.5; wv.inputs['Detail'].default_value = 3; wv.inputs['Detail Scale'].default_value = 1.4
    L(nt, idx, wv.inputs['Phase Offset'])
    tone = ramp(nt, br.outputs['Color'], [(0, (.33, .185, .085)), (.5, (.42, .25, .12)), (1, (.5, .31, .155))])
    grain = ramp(nt, wv.outputs['Fac'], [(0, (.62, .6, .58)), (.45, (1, 1, 1)), (1, (.86, .84, .8))])
    c = mix(nt, tone, grain, .75, 'MULTIPLY')
    c = mix(nt, c, ramp(nt, g1.outputs['Fac'], [(.3, (.8, .78, .74)), (.7, (1.08, 1.06, 1.02))]), .8, 'MULTIPLY')
    c = mix(nt, c, (.1, .05, .025), br.outputs['Fac'], 'MIX')
    L(nt, c, b.inputs['Base Color'])
    h = math_(nt, 'SUBTRACT', math_(nt, 'MULTIPLY', g2.outputs['Fac'], .25), math_(nt, 'MULTIPLY', br.outputs['Fac'], 1.))
    bump(nt, b, h, .35, .0012); return m

def m_rug(cx, cz):
    """a braided wool rug: rings of twisted strands"""
    m, nt, b = mat('rug'); b.inputs['Roughness'].default_value = .95
    v = coords(nt, loc=(-cx, cz, 0)); sp = N(nt, 'ShaderNodeSeparateXYZ'); L(nt, v, sp.inputs[0])
    ln = N(nt, 'ShaderNodeVectorMath', operation='LENGTH'); L(nt, v, ln.inputs[0]); r = ln.outputs['Value']
    th = math_(nt, 'ARCTAN2', sp.outputs['Y'], sp.outputs['X'])
    ring = math_(nt, 'FLOOR', math_(nt, 'DIVIDE', r, .026))
    rf = math_(nt, 'FRACT', math_(nt, 'DIVIDE', r, .026))
    across = math_(nt, 'SINE', math_(nt, 'MULTIPLY', rf, math.pi))                       # a rounded cord
    tw = math_(nt, 'SINE', math_(nt, 'ADD', math_(nt, 'MULTIPLY', th, math_(nt, 'MULTIPLY', r, 150.)), math_(nt, 'MULTIPLY', ring, 2.4)))
    h = math_(nt, 'MULTIPLY', across, math_(nt, 'ADD', .75, math_(nt, 'MULTIPLY', tw, .25)))
    rn = N(nt, 'ShaderNodeTexWhiteNoise', noise_dimensions='1D'); L(nt, ring, rn.inputs['W'])
    n = noise(nt, coords(nt), 9, 4)
    col = ramp(nt, rn.outputs['Value'], [(0, (.085, .125, .17)), (.5, (.12, .165, .215)), (1, (.17, .215, .26))])
    col = mix(nt, col, ramp(nt, h, [(0, (.55, .55, .55)), (1, (1.08, 1.08, 1.08))]), 1., 'MULTIPLY')
    col = mix(nt, col, ramp(nt, n.outputs['Fac'], [(.3, (.9, .9, .9)), (.7, (1.08, 1.06, 1.04))]), .7, 'MULTIPLY')
    L(nt, col, b.inputs['Base Color']); bump(nt, b, h, .9, .004); return m

def m_leather():
    m, nt, b = mat('leather'); b.inputs['Roughness'].default_value = .5
    v = coords(nt); big = noise(nt, v, 3.5, 4); fine = noise(nt, v, 260, 5, .7)
    vo = N(nt, 'ShaderNodeTexVoronoi', feature='DISTANCE_TO_EDGE'); vo.inputs['Scale'].default_value = 520; L(nt, v, vo.inputs['Vector'])
    col = ramp(nt, big.outputs['Fac'], [(.25, (.2, .095, .04)), (.55, (.27, .135, .06)), (.8, (.33, .17, .08))])
    col = mix(nt, col, ramp(nt, fine.outputs['Fac'], [(.3, (.88, .86, .84)), (.7, (1.06, 1.05, 1.04))]), .8, 'MULTIPLY')
    L(nt, col, b.inputs['Base Color'])
    h = math_(nt, 'ADD', math_(nt, 'MULTIPLY', fine.outputs['Fac'], .5), math_(nt, 'MULTIPLY', ramp(nt, vo.outputs['Distance'], [(0, (0, 0, 0)), (.08, (1, 1, 1))]), .5))
    h = math_(nt, 'ADD', h, math_(nt, 'MULTIPLY', noise(nt, v, 14, 3).outputs['Fac'], 2.5))       # soft creases
    bump(nt, b, h, .22, .004); return m

def m_wood(name, c0, c1, along=(1, 9, 9), scale=5., rough=.5):
    m, nt, b = mat(name); b.inputs['Roughness'].default_value = rough
    v = coords(nt, along); wv = N(nt, 'ShaderNodeTexWave', wave_type='BANDS', bands_direction='Y'); L(nt, v, wv.inputs['Vector'])
    wv.inputs['Scale'].default_value = scale; wv.inputs['Distortion'].default_value = 4; wv.inputs['Detail'].default_value = 3; wv.inputs['Detail Scale'].default_value = 1.2
    n = noise(nt, v, 5, 5)
    col = mix(nt, ramp(nt, wv.outputs['Fac'], [(0, c0), (1, c1)]), ramp(nt, n.outputs['Fac'], [(.3, (.85, .83, .8)), (.7, (1.08, 1.06, 1.03))]), .8, 'MULTIPLY')
    L(nt, col, b.inputs['Base Color']); bump(nt, b, wv.outputs['Fac'], .08, .001); return m

def m_cloth(name, c0, c1, weave=900., fluff=0.):
    m, nt, b = mat(name); b.inputs['Roughness'].default_value = .95
    v = coords(nt); n = noise(nt, v, 30, 4); f = noise(nt, v, weave, 2, .6)
    col = mix(nt, ramp(nt, n.outputs['Fac'], [(.3, c0), (.7, c1)]), ramp(nt, f.outputs['Fac'], [(.3, (.9, .9, .9)), (.7, (1.07, 1.07, 1.07))]), .7, 'MULTIPLY')
    L(nt, col, b.inputs['Base Color'])
    if fluff:
        vo = N(nt, 'ShaderNodeTexVoronoi', feature='F1'); vo.inputs['Scale'].default_value = fluff; L(nt, v, vo.inputs['Vector'])
        bump(nt, b, math_(nt, 'SUBTRACT', 1., vo.outputs['Distance']), .8, .006)
    else: bump(nt, b, f.outputs['Fac'], .25, .0015)
    return m

def m_rock():
    """grey-brown slate: layered tones, hairline cracks, a little lichen"""
    m, nt, b = mat('stone'); v = coords(nt)
    base = ramp(nt, noise(nt, v, 7, 6, .62).outputs['Fac'], [(.3, (.05, .047, .042)), (.5, (.13, .12, .105)), (.72, (.21, .195, .17))])
    sep = N(nt, 'ShaderNodeSeparateXYZ'); L(nt, v, sep.inputs[0])
    strata = ramp(nt, math_(nt, 'SINE', math_(nt, 'ADD', math_(nt, 'MULTIPLY', sep.outputs['Z'], 260.), noise(nt, v, 9, 3).outputs['Fac'])), [(0, (.69, .64, .55)), (1, (1, 1, 1))])
    c = mix(nt, base, strata, .7, 'MULTIPLY')
    vor = N(nt, 'ShaderNodeTexVoronoi', feature='DISTANCE_TO_EDGE'); vor.inputs['Scale'].default_value = 11; L(nt, v, vor.inputs['Vector'])
    c = mix(nt, c, ramp(nt, vor.outputs['Distance'], [(0, (.044, .036, .027)), (.035, (1, 1, 1))]), .85, 'MULTIPLY')
    c = mix(nt, c, (.39, .38, .16), ramp(nt, noise(nt, v, 38, 3).outputs['Fac'], [(.66, (0, 0, 0)), (.7, (1, 1, 1))]))
    c = mix(nt, c, ramp(nt, noise(nt, v, 400, 1).outputs['Fac'], [(.35, (.58, .53, .46)), (.65, (1, 1, 1))]), .5, 'MULTIPLY')
    L(nt, c, b.inputs['Base Color']); b.inputs['Roughness'].default_value = .82
    bump(nt, b, math_(nt, 'ADD', vor.outputs['Distance'], noise(nt, v, 60, 5).outputs['Fac']), .45, .004)
    return m

def m_poolfloor():
    """the printed vinyl bottom of the paddling pool: pale aqua with soft white bubbles"""
    m, nt, b = mat('pool_in'); v = coords(nt)
    vor = N(nt, 'ShaderNodeTexVoronoi', feature='F1'); vor.inputs['Scale'].default_value = 9; L(nt, v, vor.inputs['Vector'])
    dots = ramp(nt, vor.outputs['Distance'], [(.16, (1, 1, 1)), (.2, (0, 0, 0))])
    c = mix(nt, (.36, .66, .74), (.74, .88, .9), dots)
    L(nt, c, b.inputs['Base Color']); b.inputs['Roughness'].default_value = .3
    return m

def tartan_img():
    n = 256; a = np.zeros((n, n, 3), np.float32)
    def stripes(t):
        c = np.tile(np.array([.62, .07, .08], np.float32), (n, 1)); u = (t % 1.)
        for lo, hi, col in ((.0, .16, (.06, .09, .2)), (.42, .5, (.05, .2, .12)), (.5, .58, (.06, .09, .2)), (.2, .215, (.9, .86, .7)), (.72, .735, (.85, .7, .2)), (.86, .9, (.03, .03, .05))):
            c[(u >= lo) & (u < hi)] = col
        return c
    t = np.arange(n) / n; sx = stripes(t); sy = stripes(t)
    X, Y = np.meshgrid(np.arange(n), np.arange(n)); tw = ((X + Y) // 2 % 2).astype(bool)            # 2/2 twill: warp and weft show in turn
    a[tw] = sx[X[tw]]; a[~tw] = sy[Y[~tw]]
    a = .5 * a + .5 * (.5 * sx[X] + .5 * sy[Y]); return np_img('tartan', a)

def art_img(seed, pal):
    rs = np.random.RandomState(seed); h, w = 320, 240; Y, X = np.mgrid[0:h, 0:w]; a = np.empty((h, w, 3), np.float32); a[:] = pal[0]
    for i in range(5):
        cx, cy, r = rs.uniform(.1, .9) * w, rs.uniform(.2, .95) * h, rs.uniform(.18, .42) * w
        m = ((X - cx) ** 2 + ((Y - cy) * rs.uniform(.8, 1.4)) ** 2 < r * r) & (Y > cy - r * rs.uniform(.0, .6)); a[m] = pal[1 + i % (len(pal) - 1)]
    a += rs.normal(0, .012, a.shape).astype(np.float32); return np_img('art%d' % seed, a)

# ---------------------------------------------------------------- the room
def build():
    M = {}
    M['floor'] = m_floor(); M['rug'] = m_rug(-.45, -.75)
    M['wall'] = flat('wall', (.78, .75, .69), .9, 320, .04); M['white'] = flat('white', (.86, .85, .82), .5)
    M['ceil'] = flat('ceil', (.88, .87, .85), .9)
    M['leather'] = m_leather(); M['oak'] = m_wood('oak', (.4, .25, .12), (.55, .36, .19)); M['walnut'] = m_wood('walnut', (.13, .07, .035), (.22, .12, .06), scale=7)
    M['black'] = flat('black', (.02, .02, .022), .45); M['brass'] = flat('brass', (.55, .4, .16), .35); M['steel'] = flat('steel', (.55, .56, .58), .3)
    M['canvas'] = m_cloth('canvas', (.52, .43, .31), (.6, .51, .38)); M['fleece'] = m_cloth('fleece', (.82, .78, .68), (.9, .87, .79), 500, 210)
    M['navy'] = m_cloth('navy', (.035, .055, .13), (.06, .085, .17), 700); M['curtain'] = m_cloth('curtain', (.8, .78, .72), (.87, .85, .8), 1200)
    M['tartan'] = img_mat('tartan', tartan_img(), (7, 7, 7), rot=(0, 0, .5), bump_scale=1100, proj='BOX')
    M['ceramic'] = flat('ceramic', (.8, .78, .74), .3); M['terra'] = flat('terra', (.5, .22, .12), .8, 200, .1); M['mat'] = flat('mat', (.2, .22, .23), .9, 600, .2)
    M['shade_in'] = flat('shade_in', (.85, .8, .7), .6)
    M['stone'] = m_rock(); M['vinyl'] = flat('vinyl', (.2, .52, .6), .32); M['pool_in'] = m_poolfloor(); M['sage'] = m_cloth('sage', (.42, .5, .38), (.5, .58, .45), 700, 120)
    books = [flat('book%d' % i, c, .7) for i, c in enumerate([(.55, .12, .1), (.1, .2, .35), (.75, .6, .25), (.15, .32, .25), (.8, .78, .72), (.3, .3, .33)])]

    # floor and rug
    plane('floor', [(-2.6, 0, 2.6), (2.6, 0, 2.6), (2.6, 0, -2.5), (-2.6, 0, -2.5)], 'floor', M['floor'])
    lathe('rug', -.45, -.75, [(0, .01), (.925, .01), (.943, .0075), (.95, 0)], 'floor', M['rug'], 96)

    # walls: the left one has the window opening (z -1.6..0, y .75..2.1), 15 cm deep
    WT = .15
    def wall_x(x, z0, z1, y0, y1, name, face):   # a wall slab on the x side
        return box(name, x - (WT if face > 0 else 0), x + (0 if face > 0 else WT), y0, y1, z0, z1, 'walls', M['wall'])
    wall_x(-2.6, -2.5, -1.6, 0, 2.6, 'wl_a', 1); wall_x(-2.6, 0, 2.6, 0, 2.6, 'wl_b', 1); wall_x(-2.6, -1.6, 0, 0, .75, 'wl_c', 1); wall_x(-2.6, -1.6, 0, 2.1, 2.6, 'wl_d', 1)
    box('wall_back', -2.75, 2.75, 0, 2.6, -2.65, -2.5, 'walls', M['wall']); box('wall_right', 2.6, 2.75, 0, 2.6, -2.5, 2.6, 'walls', M['wall'])
    box('ceiling', -2.75, 2.75, 2.6, 2.7, -2.65, 2.6, 'walls', M['ceil'])
    box('wall_front', -2.75, 2.75, 0, 2.6, 2.6, 2.75, 'bakeonly', M['wall'])
    # skirting
    for n, a in (('sk_back', (-2.6, 2.6, 0, .09, -2.5, -2.486)), ('sk_right', (2.586, 2.6, 0, .09, -2.5, 2.6)), ('sk_l1', (-2.6, -2.586, 0, .09, -2.5, 2.6))):
        box(n, *a, 'walls', M['white'], .003, 1)
    # window: frame, sill, bars
    fz0, fz1, fy0, fy1 = -1.6, 0., .75, 2.1
    for n, a in (('wf_t', (-2.7, -2.64, fy1 - .05, fy1, fz0, fz1)), ('wf_b', (-2.7, -2.64, fy0, fy0 + .05, fz0, fz1)), ('wf_l', (-2.7, -2.64, fy0, fy1, fz0, fz0 + .05)), ('wf_r', (-2.7, -2.64, fy0, fy1, fz1 - .05, fz1)),
                 ('wf_m', (-2.695, -2.645, fy0, fy1, -.825, -.775)), ('wf_h', (-2.69, -2.65, 1.62, 1.655, fz0, fz1)), ('sill', (-2.75, -2.53, fy0 - .035, fy0, fz0 - .04, fz1 + .04))):
        box(n, *a, 'walls', M['white'], .004, 1)
    # curtains: a rod and two gathered sheers that hang clear of the floor
    tube('rod', [(-2.5, 2.3, -2.2), (-2.5, 2.3, -.8), (-2.5, 2.3, .6)], .012, 'walls', M['black'], 8, 4)
    for cz0, cz1, nm in ((-2.08, -1.62, 'cur_a'), (.02, .48, 'cur_b')):
        bm = bmesh.new(); nu, nv = 40, 16; grid = []
        for j in range(nv + 1):
            y = 2.3 - (2.3 - .05) * j / nv; row = []
            for i in range(nu + 1):
                u = i / nu; z = cz0 + (cz1 - cz0) * u; fold = math.sin(u * math.pi * 7) * .028 * (.55 + .45 * j / nv) + math.sin(u * 31 + j * .3) * .004
                row.append(bm.verts.new(G(-2.47 + fold, y, z)))
            grid.append(row)
        for j in range(nv):
            for i in range(nu): bm.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))
        mesh_obj(nm, bm, 'walls', M['curtain'])

    # ---- sideboard (x .54..2.06, z -2.5..-2.02, y .22..78) on slim black legs
    box('sb_body', .54, 2.06, .22, .78, -2.48, -2.02, 'props', M['oak'], .006, 2)
    for i in range(3):
        a = .556 + i * .498; box('sb_door%d' % i, a, a + .49, .236, .764, -2.02, -2.006, 'props', M['oak'], .004, 2)
        kx = a + (.455 if i < 2 else .035); box('sb_knob%d' % i, kx - .011, kx + .011, .489, .511, -2.006, -1.984, 'props', M['brass'], .005, 2)
    for i, (lx, lz) in enumerate(((.62, -2.08), (1.98, -2.08), (.62, -2.42), (1.98, -2.42))):
        lathe('sb_leg%d' % i, lx, lz, [(0, 0), (.012, 0), (.018, .22), (0, .22)], 'props', M['black'], 12)
    # things on top: books, a vase, a framed photo, a small bowl
    x = .68
    for i, (w, h) in enumerate(((.035, .23), (.028, .2), (.04, .25), (.03, .21), (.045, .19))):
        box('book%d' % i, x, x + w, .78, .78 + h, -2.4, -2.4 + .16 + (i % 2) * .015, 'props', books[i], .002, 1); x += w + .002
    box('bookflat0', 1.02, 1.26, .78, .815, -2.42, -2.25, 'props', books[5], .002, 1); box('bookflat1', 1.035, 1.25, .815, .84, -2.41, -2.26, 'props', books[2], .002, 1)
    lathe('vase', 1.5, -2.26, [(0, 0), (.04, 0), (.062, .05), (.07, .12), (.05, .2), (.028, .25), (.032, .27), (.024, .27), (.02, .25), (0, .25)], 'props', M['ceramic'], 32, .78)
    turn(box('pframe', 1.76, 1.94, .784, 1.004, -2.33, -2.315, 'props', M['walnut'], .003, 1), math.radians(-9))
    turn(plane('pphoto', [(1.775, .799, -2.3135), (1.925, .799, -2.3135), (1.925, .989, -2.3135), (1.775, .989, -2.3135)], 'props', flat('pphoto', (.75, .72, .66), .6)), math.radians(-9))

    # ---- pictures on the back wall
    for i, (ax, pal) in enumerate(((-1.12, [(.84, .8, .72), (.7, .36, .22), (.2, .27, .36), (.82, .66, .4)]), (-.38, [(.82, .8, .74), (.24, .33, .3), (.74, .45, .3), (.86, .74, .55)]))):
        box('fr%d' % i, ax - .26, ax + .26, 1.28, 1.98, -2.5, -2.475, 'props', M['oak'], .004, 1)
        im = art_img(11 + i * 7, pal); pm = img_mat('art%d' % i, im, (1 / .46, 1, 1 / .64), loc=(-(ax - .23) / .46, 0, -1.31 / .64), rot=(math.pi / 2, 0, 0), rough=.9)
        plane('art%d' % i, [(ax - .23, 1.31, -2.474), (ax + .23, 1.31, -2.474), (ax + .23, 1.95, -2.474), (ax - .23, 1.95, -2.474)], 'props', pm)

    box('fr_r', 2.575, 2.6, 1.15, 1.95, -1.35, -.25, 'props', M['walnut'], .004, 1)
    pm = img_mat('art_r', art_img(5, [(.83, .8, .73), (.18, .26, .34), (.72, .4, .25), (.3, .38, .3), (.85, .7, .45)]), (1, 1 / 1.02, 1 / .72), loc=(0, -(.3) / 1.02, -1.19 / .72), rot=(math.pi / 2, 0, math.pi / 2), rough=.9)
    plane('art_r', [(2.574, 1.19, -.3), (2.574, 1.19, -1.3), (2.574, 1.91, -1.3), (2.574, 1.91, -.3)], 'props', pm)
    # ---- heat lamp: foot by the wall, a short arm, the shade low over the basking stone
    lathe('lamp_foot', -1.78, -1.5, [(0, 0), (.15, 0), (.155, .012), (.15, .024), (.02, .03), (0, .03)], 'props', M['black'], 40)
    tube('lamp_pole', [(-1.78, .03, -1.5), (-1.78, .5, -1.5), (-1.78, .74, -1.5), (-1.68, .84, -1.415), (-1.45, .8, -1.22), (-1.25, .7, -1.05), (-1.25, .64, -1.05)], .011, 'props', M['black'], 12, 14)
    lathe('lamp_shade', LAMP[0], LAMP[2], [(.01, .115), (.03, .11), (.07, .082), (.1, .036), (.112, 0)], 'props', M['black'], 40, LAMP[1] - .02)
    lathe('lamp_shade_in', LAMP[0], LAMP[2], [(.108, .002), (.096, .036), (.067, .079), (.028, .106), (0, .11)], 'props', M['shade_in'], 40, LAMP[1] - .02)
    bulb = lathe('bulb', 0, 0, [(0, -.03), (.024, -.022), (.034, 0), (.026, .024), (.014, .04), (0, .042)], 'x', flat('m_bulb', (1, .89, .63), .2), 20)
    bulb.location = G(LAMP[0], LAMP[1], LAMP[2])

    # ---- the basking stone: a flat slab of slate (the game knows its height as -.005+.09*sqrt(1-r^6), r over .33 by .27)
    from mathutils import noise as mnoise
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=5, radius=1)
    for v in bm.verts:
        n = v.co.normalized(); rho = math.hypot(n.x, n.y); ang = math.atan2(n.y, n.x)
        rr = 1 + .07 * mnoise.noise(Vector((math.cos(ang) * 1.6, math.sin(ang) * 1.6, 3.1))) + .025 * math.sin(ang * 9)
        if n.z >= 0:
            z = math.sqrt(max(0., 1 - rho ** 6)) + .05 * mnoise.noise(Vector((n.x * 4, n.y * 4, 7.7))) * (1 - rho ** 4)
            z += .035 * math.sin(z * 26) * rho ** 3
        else: z = n.z * .25
        q = 1 + .03 * mnoise.noise(Vector((n.x * 9, n.y * 9, n.z * 9)))
        v.co = Vector((STONE[0] + n.x * rr * q * .33, -STONE[1] + n.y * rr * q * .27, -.005 + z * .09))
    mesh_obj('stone', bm, 'props', M['stone'])

    # ---- a low oak bench on the back wall, under the pictures: a few books, a jar, a folded cloth
    box('bench_top', -1.27, -.23, .36, .4, -2.47, -2.2, 'props', M['oak'], .006, 2)
    for i, (lx, lz) in enumerate(((-1.2, -2.42), (-.3, -2.42), (-1.2, -2.25), (-.3, -2.25))):
        lathe('bench_leg%d' % i, lx, lz, [(0, 0), (.012, 0), (.018, .36), (0, .36)], 'props', M['black'], 12)
    box('bench_rail', -1.2, -.3, .1, .125, -2.345, -2.325, 'props', M['black'], .003, 1)
    box('bench_book0', -1.14, -.9, .4, .438, -2.43, -2.26, 'props', books[3], .002, 1); box('bench_book1', -1.125, -.915, .438, .468, -2.42, -2.27, 'props', books[4], .002, 1)
    lathe('bench_jar', -.7, -2.34, [(0, 0), (.045, 0), (.055, .02), (.055, .1), (.04, .125), (.04, .14), (.046, .14), (.046, .15), (0, .15)], 'props', M['ceramic'], 28, .4)
    box('bench_cloth', -.56, -.32, .4, .44, -2.42, -2.25, 'props', M['sage'], 0, 0, 2, (.004, 0))

    # ---- a sage ring cushion on the floor
    torus('ring_cushion', 2.1, .08, -1.7, .15, .08, 'props', M['sage'], 1.)

    # ---- the paddling pool: one blown-up ring (the game knows it as .008+.08*sin over r .58...7) round a printed bottom, pebbles on it
    torus('pool_ring', POOL[0], .046, POOL[1], .64, .06, 'props', M['vinyl'], .72, 96, 24)
    lathe('pool_floor', POOL[0], POOL[1], [(0, .008), (.6, .008)], 'props', M['pool_in'], 72)
    lathe('pool_valve', POOL[0] + .64 * math.cos(.9), POOL[1] + .64 * math.sin(.9), [(0, .094), (.012, .094), (.012, .088)], 'props', M['white'], 12)
    for i in range(14):
        a = random.random() * math.tau; r = random.random() * .5; px, pz = POOL[0] + math.cos(a) * r, POOL[1] + math.sin(a) * r; s = .7 + random.random() * .6
        lathe('peb%d' % i, px, pz, [(0, 0), (.02 * s, .001), (.025 * s, .006 * s), (.017 * s, .011 * s), (0, .013 * s)], 'props', M['stone'], 10, .008)

    # ---- stand-ins for what the game draws itself (they only shade the bake)
    lathe('px_pot', -1.95, -2.04, [(0, 0), (.15, 0), (.2, .34), (.18, .34), (0, .34)], 'bakeonly', M['ceramic'], 24)

    # ---- the view outside (the game paints it) and the food
    sky = plane('sky', [(-3.6, -.2, 1.2), (-3.6, -.2, -2.8), (-3.6, 3.0, -2.8), (-3.6, 3.0, 1.2)], 'x', flat('sky_mat', (.62, .79, .91), 1))

# ---------------------------------------------------------------- joining, unwrapping
def join_group(grp, name):
    obs = [o for o in bpy.data.objects if o.get('grp') == grp]
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.ops.object.join(); ob = bpy.context.view_layer.objects.active; ob.name = name; ob.data.name = name
    me = ob.data
    try: me.set_sharp_from_angle(angle=math.radians(42))
    except AttributeError: pass
    return ob

def cull_outside(ob):
    """drop the faces of the wall slabs that no one inside the room can see (the window reveal stays)"""
    bm = bmesh.new(); bm.from_mesh(ob.data); dead = []
    for f in bm.faces:
        c = f.calc_center_median(); x, y, z = c.x, c.z, -c.y; n = f.normal; nx, ny, nz = n.x, n.z, -n.y
        inside = -2.601 <= x <= 2.601 and -.001 <= y <= 2.601 and -2.501 <= z <= 2.601
        reveal = x < -2.6 and -1.61 <= z <= .01 and .74 <= y <= 2.11 and abs(nx) < .5
        back = (x < -2.59 and nx < -.5) or (x > 2.59 and nx > .5) or (z < -2.49 and nz < -.5) or (y > 2.59 and ny > .5) or (y < .001 and ny < -.5 and x < -2.5)
        if (not inside and not reveal) or (back and not reveal) or z > 2.6: dead.append(f)
    bmesh.ops.delete(bm, geom=dead, context='FACES'); bm.to_mesh(ob.data); bm.free()

def unwrap(ob, margin=.0035):
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(62), island_margin=margin, area_weight=0., correct_aspect=True, scale_to_bounds=False)
    try: bpy.ops.uv.pack_islands(margin=margin, rotate=True)
    except TypeError: bpy.ops.uv.pack_islands(margin=margin)
    bpy.ops.object.mode_set(mode='OBJECT')

# ---------------------------------------------------------------- light and baking
def lights():
    w = bpy.data.worlds.new('w'); scene.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (.62, .8, 1., 1); bg.inputs['Strength'].default_value = SKY
    sd = bpy.data.lights.new('sun', 'SUN'); sd.energy = 9.; sd.color = (1., .93, .82); sd.angle = math.radians(1.2)
    so = bpy.data.objects.new('sun', sd); COL.objects.link(so)
    d = G(*SUN_DIR); so.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    ld = bpy.data.lights.new('lamp', 'SPOT'); ld.energy = 60.; ld.color = (1., .72, .45); ld.shadow_soft_size = .035; ld.spot_size = math.radians(150); ld.spot_blend = .6
    lo = bpy.data.objects.new('lamp', ld); COL.objects.link(lo); lo.location = G(LAMP[0], LAMP[1] - .02, LAMP[2])
    fd = bpy.data.lights.new('fill', 'AREA'); fd.shape = 'RECTANGLE'; fd.size = 3.4; fd.size_y = 1.5; fd.energy = FILL; fd.color = (.82, .9, 1.)
    fo = bpy.data.objects.new('fill', fd); COL.objects.link(fo); fo.location = G(.2, 1.45, 2.56); fo.rotation_euler = (math.radians(-90), 0, 0)
    return w, so, lo

def setup_cycles():
    scene.render.engine = 'CYCLES'; c = scene.cycles; c.device = 'CPU'; c.samples = SPP; c.use_adaptive_sampling = True; c.adaptive_threshold = .02
    c.max_bounces = 6; c.diffuse_bounces = 4; c.glossy_bounces = 2; c.caustics_reflective = False; c.caustics_refractive = False
    c.use_denoising = True; c.sample_clamp_indirect = 6.
    try: c.denoiser = 'OPENIMAGEDENOISE'
    except Exception: pass
    scene.render.threads_mode = 'AUTO'; scene.view_settings.view_transform = 'Standard'

def bake_img(ob, name, res, kind, spp):
    """bake one map for a group object; returns float array h,w,3 (top row first)"""
    img = bpy.data.images.new(name, res, res, alpha=False, float_buffer=True); img.colorspace_settings.name = 'Non-Color' if kind != 'color' else 'sRGB'
    for m in ob.data.materials:
        nt = m.node_tree; n = nt.nodes.get('BAKE') or nt.nodes.new('ShaderNodeTexImage'); n.name = 'BAKE'; n.image = img; nt.nodes.active = n
        for x in nt.nodes: x.select = False
        n.select = True; nt.nodes.active = n
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    scene.cycles.samples = spp; b = scene.render.bake; b.margin = 12; b.margin_type = 'EXTEND'; b.use_clear = True
    if kind == 'color':
        b.use_pass_direct = False; b.use_pass_indirect = False; b.use_pass_color = True; bpy.ops.object.bake(type='DIFFUSE')
    else:
        b.use_pass_direct = True; b.use_pass_indirect = kind != 'direct'; b.use_pass_color = False; bpy.ops.object.bake(type='DIFFUSE')
    a = np.empty(res * res * 4, np.float32); img.pixels.foreach_get(a); a = a.reshape(res, res, 4)[::-1, :, :3].copy(); bpy.data.images.remove(img); return a

def save_webp(a, path, gamma, q=90):
    from PIL import Image
    Image.fromarray((np.clip(a, 0, 1) ** (1 / gamma) * 255 + .5).astype(np.uint8)).save(path, 'WEBP', quality=q, method=6)

def soft(a, sig):
    from scipy.ndimage import median_filter, gaussian_filter
    return gaussian_filter(median_filter(a, size=(3, 3, 1)), (sig, sig, 0))

def up(a, n):
    from PIL import Image
    if a.shape[0] == n: return a
    return np.stack([np.asarray(Image.fromarray(a[..., i]).resize((n, n), Image.BILINEAR)) for i in range(3)], -1)

def main():
    build()
    groups = {'room_floor': join_group('floor', 'room_floor'), 'room_walls': join_group('walls', 'room_walls'), 'room_props': join_group('props', 'room_props')}
    aux = join_group('bakeonly', 'bakeonly'); cull_outside(groups['room_walls'])
    for o in groups.values(): unwrap(o)
    world, sun, lamp = lights(); setup_cycles(); fill = bpy.data.objects['fill']
    sky = bpy.data.objects['sky']; sky.hide_render = True; bulb = bpy.data.objects['bulb']; bulb.hide_render = True
    for o in bpy.data.objects:
        if o.name.startswith('food_') or o.name == 'berry_cap': o.hide_render = True
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(TMP, 'room.blend'))
    print('tris:', {k: sum(len(p.vertices) - 2 for p in o.data.polygons) for k, o in groups.items()})
    if PREVIEW: preview(PREVIEW, world, sun, lamp)
    if STAGE == 'model': return
    bgs = world.node_tree.nodes['Background'].inputs['Strength']; W0 = bgs.default_value; S0 = sun.data.energy; L0 = lamp.data.energy
    raw = {}
    for name, ob in groups.items():
        hi = RES if name != 'room_walls' else max(1024, RES // 2)
        if '--resume' in ARGV and os.path.exists(os.path.join(TMP, name + '.npz')): print('kept', name, flush=True); continue
        lamp.hide_render = True; sun.hide_render = False; fill.hide_render = False; bgs.default_value = W0
        alb = bake_img(ob, name + '_a', hi, 'color', 1)
        full = bake_img(ob, name + '_b', LMR, 'full', SPP)
        bgs.default_value = 0; fill.hide_render = True
        sun_lo = bake_img(ob, name + '_s', LMR, 'direct', 24)
        sun_hi = bake_img(ob, name + '_S', hi, 'direct', 24) if name != 'room_walls' else None
        sun.hide_render = True; lamp.hide_render = False
        lm = bake_img(ob, name + '_l', LMR, 'full', max(64, SPP // 2))
        raw[name] = (alb, full, sun_lo, sun_hi, lm); np.savez_compressed(os.path.join(TMP, name + '.npz'), alb=alb, full=full, sun_lo=sun_lo, sun_hi=sun_hi if sun_hi is not None else sun_lo, lamp=lm)
        print('baked', name, flush=True)
    lamp.hide_render = False; sun.hide_render = False; fill.hide_render = False; bgs.default_value = W0
    env(world, sun, lamp)
    export(groups)

def preview(path, world, sun, lamp):
    cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); COL.objects.link(co); scene.camera = co
    aux = bpy.data.objects.get('bakeonly')
    views = [((.6, 1.5, 2.45), (-.4, .35, -1.0), 30), ((-.4, .5, .6), (-1.2, .25, -1.4), 34), ((-1.0, 1.0, .9), (1.3, .4, -2.2), 34)]
    scene.render.resolution_x = 800; scene.render.resolution_y = 600; scene.cycles.samples = 48; scene.view_settings.view_transform = 'Filmic' if 'Filmic' in [i.identifier for i in type(scene.view_settings).bl_rna.properties['view_transform'].enum_items] else 'AgX'
    for i, (p, t, f) in enumerate(views):
        co.location = G(*p); d = G(*t) - co.location; co.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler(); cam.lens = f
        scene.render.filepath = path.replace('.png', '-%d.png' % i); bpy.ops.render.render(write_still=True)
    scene.view_settings.view_transform = 'Standard'

def env(world, sun, lamp):
    """what the turtle's plush reflects: the room seen all round from just above the rug"""
    cam = bpy.data.cameras.new('e'); cam.type = 'PANO'
    try: cam.panorama_type = 'EQUIRECTANGULAR'
    except Exception: cam.cycles.panorama_type = 'EQUIRECTANGULAR'
    co = bpy.data.objects.new('e', cam); COL.objects.link(co); scene.camera = co; co.location = G(-.3, .45, -.5)
    co.rotation_euler = (math.pi / 2, 0, -math.pi / 2)
    lamp.hide_render = True
    scene.render.resolution_x = 512; scene.render.resolution_y = 256; scene.render.resolution_percentage = 100; scene.cycles.samples = 96
    scene.render.image_settings.file_format = 'HDR'; scene.render.filepath = os.path.join(TMP, 'env.hdr'); bpy.ops.render.render(write_still=True)
    scene.render.image_settings.file_format = 'PNG'

def export(groups):
    from PIL import Image
    # one exposure for everything: the sunlit floor lands near 3 (the light maps hold 0..4)
    R = {k: dict(np.load(os.path.join(TMP, k + '.npz'))) for k in groups}
    fl = R['room_floor']; sv = fl['sun_lo'].mean(-1); lit = sv > np.percentile(sv[sv > 1e-4], 80) * .8 if (sv > 1e-4).any() else sv > 9
    s = 2.35 / max(1e-6, np.median(fl['full'].mean(-1)[lit])) if lit.any() else 1.
    lamp_ref = np.percentile(fl['lamp'].mean(-1), 99.7); ls = .5 / max(1e-6, lamp_ref)
    amb = fl['full'].mean(-1)[(sv < 1e-4) & (fl['full'].mean(-1) > 1e-3)]
    info = {'scale': float(s), 'lamp_scale': float(ls), 'ambient_floor_median': float(np.median(amb) * s), 'ambient_p90': float(np.percentile(amb, 90) * s)}
    for k, r in R.items():
        hi = r['alb'].shape[0]
        smooth = soft(np.maximum(r['full'] - r['sun_lo'], 0), 1.6 * r['full'].shape[0] / 1024)                       # sky and bounced light: soft, so the small map will do
        base = up(smooth, hi) + r['sun_hi'] if r['sun_hi'].shape[0] == hi else smooth + r['sun_lo']
        sunm = r['sun_hi'] if r['sun_hi'].shape[0] == hi else r['sun_lo']
        Image.fromarray((lin2srgb(r['alb']) * 255 + .5).astype(np.uint8)).save(os.path.join(OUT, k + '_albedo.webp'), 'WEBP', quality=88, method=6)
        save_webp(base * s / 4, os.path.join(OUT, k + '_lm_base.webp'), 2.2, 92)
        save_webp(sunm * s / 4, os.path.join(OUT, k + '_lm_sun.webp'), 2.2, 92)
        save_webp(soft(r['lamp'], 1.4 * r['lamp'].shape[0] / 1024) * ls / 4, os.path.join(OUT, k + '_lm_lamp.webp'), 2.2, 90)
    # the env map, at the same exposure
    hdr = bpy.data.images.load(os.path.join(TMP, 'env.hdr')); w, h = hdr.size; a = np.empty(w * h * 4, np.float32); hdr.pixels.foreach_get(a); a = a.reshape(h, w, 4)[::-1, :, :3] * s
    open(os.path.join(OUT, 'env-hdr.b64.txt'), 'w').write(base64.b64encode(rgbe(a)).decode())
    # the model
    for o in bpy.data.objects: o.hide_render = False
    bpy.ops.object.select_all(action='DESELECT')
    for o in bpy.data.objects:
        if o.name in ('room_floor', 'room_walls', 'room_props', 'sky', 'bulb', 'berry_cap') or o.name.startswith('food_'): o.select_set(True)
    for k, o in groups.items():
        m = bpy.data.materials.new(k + '_mat'); m.use_nodes = True; o.data.materials.clear(); o.data.materials.append(m)
        for p in o.data.polygons: p.material_index = 0
    glb = os.path.join(TMP, 'room.glb')
    bpy.ops.export_scene.gltf(filepath=glb, export_format='GLB', use_selection=True, export_apply=True, export_yup=True, export_tangents=False, export_materials='EXPORT', export_extras=False, export_cameras=False, export_lights=False)
    b = open(glb, 'rb').read(); jl = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + jl]); rest = b[20 + jl:]
    j['images'] = []; j['textures'] = []; j['samplers'] = [{'magFilter': 9729, 'minFilter': 9987}]
    for m in j['materials']:
        if m['name'] in groups:
            pass
        k = m['name'][:-4] if m['name'].endswith('_mat') else None
        if k in groups:
            j['images'].append({'mimeType': 'image/webp', 'name': k + '_albedo', 'uri': k + '_albedo.webp'})
            j['textures'].append({'extensions': {'EXT_texture_webp': {'source': len(j['images']) - 1}}, 'sampler': 0})
            m['pbrMetallicRoughness'] = {'baseColorTexture': {'index': len(j['textures']) - 1}, 'metallicFactor': 0, 'roughnessFactor': .8}; m['doubleSided'] = True
    j['extensionsUsed'] = sorted(set(j.get('extensionsUsed', []) + ['EXT_texture_webp'])); j['extensionsRequired'] = ['EXT_texture_webp']
    js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
    out = b'glTF' + struct.pack('<II', 2, 12 + 8 + len(js) + len(rest)) + struct.pack('<I', len(js)) + b'JSON' + js + rest
    open(os.path.join(OUT, 'scene-glb.b64.txt'), 'w').write(base64.b64encode(out).decode())
    json.dump(info, open(os.path.join(TMP, 'info.json'), 'w')); print('exported', info, len(out) // 1024, 'KB')

def lin2srgb(a):
    a = np.clip(a, 0, 1); return np.where(a <= .0031308, a * 12.92, 1.055 * np.power(a, 1 / 2.4) - .055)

def rgbe(a):
    """float h,w,3 -> Radiance .hdr bytes (flat, no run-length coding)"""
    h, w = a.shape[:2]; m = np.maximum(a.max(-1), 1e-32); e = np.ceil(np.log2(m)).astype(np.int32); sc = np.ldexp(1., -e)[..., None] * 256
    out = np.zeros((h, w, 4), np.uint8); out[..., :3] = np.clip(a * sc, 0, 255).astype(np.uint8); out[..., 3] = np.clip(e + 128, 0, 255); out[m <= 1e-32] = 0
    return ('#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y %d +X %d\n' % (h, w)).encode() + out.tobytes()

if STAGE == 'export':
    bpy.ops.wm.open_mainfile(filepath=os.path.join(TMP, 'room.blend')); scene = bpy.context.scene; COL = scene.collection
    export({k: bpy.data.objects[k] for k in ('room_floor', 'room_walls', 'room_props')})
else:
    main()
