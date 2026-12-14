"""
Models for the soyabean, mustard, palmolein and vanaspati stories.
Imported by blender/build_story.py. Built at the origin, base on z = 0, front facing -Y.
Shared helpers and the base packs (tin, jerry can, pouch) come from build_cottonseed.py.
"""

import bmesh
import bpy
import math
import random
from mathutils import Matrix, Vector

from build_cottonseed import (
    add_mat, apply_modifiers, cylinder, join, link, material, mesh_obj, noise_displace, smooth, uv_sphere,
)


# ---------------------------------------------------------------- helpers
def lathe(name, prof, seg=48, solid=0.0):
    """Surface of revolution from (r, z) points, bottom to top. A first point with r = 0 closes the base."""
    bm = bmesh.new()
    rings = []
    for r, z in prof:
        if r == 0:
            rings.append([bm.verts.new((0, 0, z))])
        else:
            rings.append([bm.verts.new((r * math.cos(2 * math.pi * i / seg), r * math.sin(2 * math.pi * i / seg), z)) for i in range(seg)])
    for k in range(len(rings) - 1):
        a, b = rings[k], rings[k + 1]
        for i in range(seg):
            j = (i + 1) % seg
            if len(a) == 1:
                bm.faces.new((a[0], b[i], b[j]))
            elif len(b) == 1:
                bm.faces.new((a[i], a[j], b[0]))
            else:
                bm.faces.new((a[i], a[j], b[j], b[i]))
    bm.normal_update()
    obj = mesh_obj(name, bm)
    if solid:
        m = obj.modifiers.new("solid", "SOLIDIFY")
        m.thickness = solid
        apply_modifiers(obj)
    return obj


def box(name, size, loc, bevel=0.0, seg=4):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    bmesh.ops.translate(bm, vec=loc, verts=bm.verts)
    obj = mesh_obj(name, bm)
    if bevel:
        b = obj.modifiers.new("bevel", "BEVEL")
        b.width = bevel
        b.segments = seg
        b.limit_method = "NONE"
        apply_modifiers(obj)
    return obj


def tube(name, pts, radius, taper=None, res=3):
    """A bevelled bezier tube through pts; taper gives a radius factor per point."""
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = radius
    cu.bevel_resolution = res
    cu.use_fill_caps = True
    sp = cu.splines.new("BEZIER")
    sp.bezier_points.add(len(pts) - 1)
    for i, (bp, co) in enumerate(zip(sp.bezier_points, pts)):
        bp.co = co
        bp.handle_left_type = bp.handle_right_type = "AUTO"
        if taper:
            bp.radius = taper[i]
    c = link(bpy.data.objects.new(name + "_c", cu))
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(c.evaluated_get(dg))
    bpy.data.objects.remove(c)
    return link(bpy.data.objects.new(name, me))


def kadhai(M, name, food, scale=1.0):
    """The cottonseed kadhai (same profile), with its own food. food(M, oz) returns parts."""
    prof = [(0.0, 0.0), (0.05, 0.004), (0.09, 0.016), (0.12, 0.032), (0.145, 0.052), (0.158, 0.068), (0.163, 0.076)]
    bowl = lathe(name + "_bowl", prof, seg=64, solid=0.004)
    add_mat(bowl, M["iron"])
    smooth(bowl)
    parts = [bowl]
    for sx in (-1, 1):
        bm = bmesh.new()
        R, rr, n1, n2 = 0.022, 0.0048, 32, 10
        vs = [[bm.verts.new((sx * (0.166 + (R + rr * math.cos(2 * math.pi * j / n2)) * math.cos(2 * math.pi * i / n1)),
                             rr * math.sin(2 * math.pi * j / n2),
                             0.074 + (R + rr * math.cos(2 * math.pi * j / n2)) * math.sin(2 * math.pi * i / n1))) for j in range(n2)] for i in range(n1)]
        for i in range(n1):
            for j in range(n2):
                bm.faces.new((vs[i][j], vs[(i + 1) % n1][j], vs[(i + 1) % n1][(j + 1) % n2], vs[i][(j + 1) % n2]))
        bm.normal_update()
        hh = mesh_obj(name + "_ring", bm)
        add_mat(hh, M["iron"])
        smooth(hh)
        parts.append(hh)
    oz = 0.045
    rr = 0.12 + (0.145 - 0.12) * (oz - 0.032) / (0.052 - 0.032)
    oil = cylinder(name + "_oil", rr, 0.002, z0=oz - 0.002, seg=64)
    add_mat(oil, M["oil"])
    smooth(oil, math.radians(40))
    parts.append(oil)
    parts += food(M, oz)
    obj = join(parts, name)
    if scale != 1.0:
        obj.data.transform(Matrix.Scale(scale, 4))
    return obj


# ---------------------------------------------------------------- soyabean
def make_tanker(M):
    """A road tanker for loose oil, at 1:20 (about 11 m long in life). Plain steel tank, no markings."""
    parts = []
    # tank: an elliptical barrel along X with domed ends
    bm = bmesh.new()
    seg, x0, x1, ry, rz, zc = 40, -0.275, 0.150, 0.060, 0.052, 0.108
    xs = []
    for k in range(9):  # rear dome
        t = k / 8
        xs.append((x0 + 0.03 * (1 - math.cos(t * math.pi / 2)), math.sin(t * math.pi / 2) ** 0.6))
    for k in range(1, 12):
        xs.append((x0 + 0.03 + (x1 - x0 - 0.06) * k / 12, 1.0))
    for k in range(9):  # front dome
        t = k / 8
        xs.append((x1 - 0.03 + 0.03 * math.sin(t * math.pi / 2), math.cos(t * math.pi / 2) ** 0.6))
    rings = []
    for x, f in xs:
        if f < 1e-3:
            rings.append([bm.verts.new((x, 0, zc))])
        else:
            rings.append([bm.verts.new((x, ry * f * math.cos(2 * math.pi * i / seg), zc + rz * f * math.sin(2 * math.pi * i / seg))) for i in range(seg)])
    for k in range(len(rings) - 1):
        a, b = rings[k], rings[k + 1]
        for i in range(seg):
            j = (i + 1) % seg
            if len(a) == 1:
                bm.faces.new((a[0], b[j], b[i]))
            elif len(b) == 1:
                bm.faces.new((a[i], a[j], b[0]))
            else:
                bm.faces.new((a[i], a[j], b[j], b[i]))
    bm.normal_update()
    tank = mesh_obj("Tank", bm)
    add_mat(tank, M["steel"])
    smooth(tank)
    parts.append(tank)
    for k, x in enumerate((-0.20, -0.07, 0.06)):  # manholes and a walkway
        mh = cylinder("manhole%d" % k, 0.014, 0.007, z0=zc + rz - 0.002, x=x)
        add_mat(mh, M["steel"])
        smooth(mh, math.radians(40))
        parts.append(mh)
    walk = box("walk", (0.40, 0.03, 0.003), (-0.07, 0, zc + rz + 0.002))
    add_mat(walk, M["chassis"])
    parts.append(walk)
    chassis = box("chassis", (0.53, 0.07, 0.018), (-0.005, 0, 0.044), bevel=0.003)
    add_mat(chassis, M["chassis"])
    parts.append(chassis)
    # cab, glass, bumper, lights
    cab = box("cab", (0.105, 0.125, 0.12), (0.215, 0, 0.11), bevel=0.012)
    add_mat(cab, M["cab"])
    smooth(cab, math.radians(30))
    parts.append(cab)
    glass = box("glass", (0.004, 0.11, 0.045), (0.2675, 0, 0.138), bevel=0.004)
    add_mat(glass, M["glass"])
    parts.append(glass)
    for sy in (-1, 1):
        side = box("sideglass", (0.05, 0.004, 0.04), (0.225, sy * 0.0625, 0.138), bevel=0.003)
        add_mat(side, M["glass"])
        parts.append(side)
        lamp = cylinder("lamp", 0.008, 0.004, z0=0, seg=20)
        lamp.data.transform(Matrix.Translation((0.268, sy * 0.045, 0.072)) @ Matrix.Rotation(math.pi / 2, 4, "Y"))
        add_mat(lamp, M["lamp"])
        parts.append(lamp)
    bumper = box("bumper", (0.012, 0.13, 0.016), (0.272, 0, 0.048), bevel=0.003)
    add_mat(bumper, M["chassis"])
    parts.append(bumper)
    grille = box("grille", (0.004, 0.07, 0.03), (0.2685, 0, 0.078), bevel=0.002)
    add_mat(grille, M["chassis"])
    parts.append(grille)
    # wheels: tyre, hub
    for x in (0.215, -0.13, -0.19):
        for sy in (-1, 1):
            tyre = cylinder("tyre", 0.027, 0.018, z0=-0.009, seg=32)
            tyre.data.transform(Matrix.Translation((x, sy * 0.058, 0.027)) @ Matrix.Rotation(math.pi / 2, 4, "X"))
            add_mat(tyre, M["tyre"])
            smooth(tyre, math.radians(40))
            hub = cylinder("hub", 0.013, 0.0195, z0=-0.00975, seg=24)
            hub.data.transform(Matrix.Translation((x, sy * 0.058, 0.027)) @ Matrix.Rotation(math.pi / 2, 4, "X"))
            add_mat(hub, M["steel"])
            parts += [tyre, hub]
    return join(parts, "Tanker")


def make_pod(M):
    """A dry soya pod: three beans in a fuzzy, slightly curved husk, about 5 cm long."""
    parts = []
    for k in range(3):
        x = (k - 1) * 0.0145
        z = 0.0062 + 0.0016 * (1 - (k - 1) ** 2)
        parts.append(uv_sphere("podseg%d" % k, (0.0105, 0.0072, 0.0060), (x, 0, z), (0, 0.12 * (k - 1), 0), seg=20, rings=12))
    for sx in (-1, 1):
        parts.append(uv_sphere("podtip", (0.007, 0.0035, 0.0032), (sx * 0.026, 0, 0.0058 + 0.0012), (0, -sx * 0.25, 0), seg=12, rings=8))
    pod = join(parts, "Pod")
    noise_displace(pod, 0.0008, 0.0016)
    add_mat(pod, M["pod"])
    smooth(pod)
    return pod


def make_bean(M):
    b = uv_sphere("Bean", (0.0045, 0.0040, 0.0037), seg=14, rings=10)
    add_mat(b, M["bean"])
    smooth(b)
    return b


def pakoras(M, oz):
    rnd = random.Random(7)
    out = []
    for k, (px, py) in enumerate(((-0.05, -0.03), (0.035, -0.045), (0.06, 0.03), (-0.02, 0.05), (-0.075, 0.035), (0.0, -0.005))):
        p = uv_sphere("pakora%d" % k, (0.032, 0.027, 0.018), (px, py, oz + 0.007), (rnd.uniform(-0.2, 0.2), rnd.uniform(-0.2, 0.2), rnd.uniform(0, 6)), seg=40, rings=24)
        noise_displace(p, 0.008, 0.006)
        noise_displace(p, 0.0025, 0.0018)
        add_mat(p, M["fried"])
        smooth(p)
        out.append(p)
    return out


# ---------------------------------------------------------------- mustard
def _flower(M, name, at, up):
    """Four yellow petals in a cross around a small centre, facing `up`."""
    parts = []
    rot = Vector((0, 0, 1)).rotation_difference(Vector(up).normalized()).to_matrix().to_4x4()
    for k in range(4):
        a = math.pi / 2 * k + 0.4
        p = uv_sphere(name + "p%d" % k, (0.0085, 0.0052, 0.0012), (0.0078 * math.cos(a), 0.0078 * math.sin(a), 0.0015), (0.3, 0, a), seg=8, rings=5)
        p.data.transform(Matrix.Translation(at) @ rot)
        add_mat(p, M["petal"])
        parts.append(p)
    c = uv_sphere(name + "c", (0.003, 0.003, 0.003), (0, 0, 0.0018), seg=8, rings=5)
    c.data.transform(Matrix.Translation(at) @ rot)
    add_mat(c, M["pod_green"])
    parts.append(c)
    return parts


def make_plant(M):
    """A flowering mustard plant, stylised to about 45 cm: stem, two branches, flower heads, pods, leaves."""
    rnd = random.Random(3)
    parts = []
    stems = [
        [(0, 0, 0), (0.004, 0.002, 0.16), (0.012, 0.0, 0.32), (0.018, -0.004, 0.44)],
        [(0.008, 0.0, 0.20), (0.05, 0.01, 0.28), (0.075, 0.016, 0.37)],
        [(0.006, 0.0, 0.17), (-0.04, -0.012, 0.25), (-0.062, -0.02, 0.34)],
    ]
    for i, pts in enumerate(stems):
        st = tube("stem%d" % i, pts, 0.0032 if i == 0 else 0.0022, taper=[1.0] + [0.85] * (len(pts) - 2) + [0.6])
        add_mat(st, M["stem"])
        smooth(st)
        parts.append(st)
        tip = Vector(pts[-1])
        d = (Vector(pts[-1]) - Vector(pts[-2])).normalized()
        # flower head: a loose dome of flowers at the tip
        for f in range(14):
            a = f * 2.4
            r = 0.004 + 0.0075 * (f % 4)
            at = tip + d * (0.006 - 0.004 * (f % 4)) + Vector((r * math.cos(a), r * math.sin(a), 0))
            parts += _flower(M, "fl%d_%d" % (i, f), at, (math.cos(a) * 0.6, math.sin(a) * 0.6, 1.0))
        # pods (siliques) lower down the stem, angled up and out
        for k in range(8 if i == 0 else 6):
            t = 0.04 + 0.018 * k
            base = tip - d * t
            a = k * 2.1 + i
            out = Vector((math.cos(a), math.sin(a), 0)) * 0.55 + Vector((0, 0, 1)) * 0.85
            ln = 0.03 + rnd.uniform(-0.004, 0.004)
            pod = tube("pod%d_%d" % (i, k), [tuple(base), tuple(base + out * ln * 0.5), tuple(base + out * ln)], 0.0018, taper=[0.7, 1.0, 0.35], res=2)
            add_mat(pod, M["pod_green"])
            smooth(pod)
            parts.append(pod)
    for k, (a, z) in enumerate(((0.3, 0.03), (2.4, 0.05), (4.3, 0.08))):
        leaf = uv_sphere("leaf%d" % k, (0.05, 0.012, 0.002), (0.035 * math.cos(a), 0.035 * math.sin(a), z + 0.02), (0, -0.95, a), seg=16, rings=8)
        noise_displace(leaf, 0.003, 0.012)
        add_mat(leaf, M["leaf"])
        smooth(leaf)
        parts.append(leaf)
    return join(parts, "Plant")


def make_mseed(M):
    s = uv_sphere("MSeed", (0.0011, 0.0011, 0.001), seg=10, rings=7)
    add_mat(s, M["mseed"])
    smooth(s)
    return s


def make_tadka(M):
    """A small iron tadka pan with oil, mustard seeds, dried red chillies and curry leaves."""
    rnd = random.Random(11)
    prof = [(0.0, 0.0), (0.035, 0.002), (0.058, 0.012), (0.07, 0.026), (0.075, 0.036)]
    pan = lathe("tadka_bowl", prof, seg=48, solid=0.003)
    add_mat(pan, M["iron"])
    smooth(pan)
    handle = tube("tadka_handle", [(0.072, 0, 0.034), (0.13, 0, 0.05), (0.19, 0, 0.062)], 0.0045, taper=[1.0, 0.9, 0.8])
    add_mat(handle, M["iron"])
    smooth(handle)
    oil = cylinder("tadka_oil", 0.058, 0.0015, z0=0.011, seg=48)
    add_mat(oil, M["oil"])
    parts = [pan, handle, oil]
    for k in range(40):
        a, r = rnd.uniform(0, 6.283), 0.052 * math.sqrt(rnd.random())
        s = uv_sphere("ts%d" % k, (0.0016, 0.0016, 0.0014), (r * math.cos(a), r * math.sin(a), 0.0128), seg=8, rings=5)
        add_mat(s, M["mseed"])
        parts.append(s)
    for k, (x, y, rz) in enumerate(((-0.02, 0.012, 0.4), (0.018, -0.016, 2.2), (0.012, 0.024, 4.0))):
        pts = [(x - 0.022 * math.cos(rz), y - 0.022 * math.sin(rz), 0.016), (x, y, 0.019), (x + 0.02 * math.cos(rz + 0.4), y + 0.02 * math.sin(rz + 0.4), 0.016)]
        ch = tube("chilli%d" % k, pts, 0.0052, taper=[1.0, 0.9, 0.25], res=3)
        noise_displace(ch, 0.0008, 0.004)
        add_mat(ch, M["chilli"])
        smooth(ch)
        parts.append(ch)
    for k, (x, y, rz) in enumerate(((0.03, 0.01, 0.9), (-0.03, -0.02, 2.6), (0.0, -0.035, 1.3), (-0.035, 0.03, 5.0))):
        lf = uv_sphere("curry%d" % k, (0.012, 0.0048, 0.0008), (x, y, 0.0142), (0.1, 0, rz), seg=12, rings=6)
        add_mat(lf, M["curry"])
        smooth(lf)
        parts.append(lf)
    return join(parts, "TadkaPan")


def make_jar(M):
    """A ceramic pickle jar (barni): brown glaze below, cream above, with a lid. About 20 cm tall."""
    prof = [(0.0, 0.0), (0.05, 0.0), (0.056, 0.006), (0.068, 0.04), (0.075, 0.085), (0.072, 0.12), (0.06, 0.155),
            (0.044, 0.172), (0.040, 0.18), (0.043, 0.184), (0.043, 0.19)]
    jar = lathe("jar_body", prof, seg=56)
    add_mat(jar, M["glaze_brown"])
    add_mat(jar, M["glaze_cream"])
    me = jar.data
    for poly in me.polygons:
        poly.material_index = 1 if poly.center.z > 0.098 else 0
    smooth(jar)
    lid = lathe("jar_lid", [(0.0, 0.205), (0.022, 0.204), (0.046, 0.197), (0.05, 0.19), (0.05, 0.186), (0.04, 0.186)], seg=56)
    add_mat(lid, M["glaze_cream"])
    smooth(lid)
    knob = lathe("jar_knob", [(0.0, 0.224), (0.012, 0.221), (0.014, 0.214), (0.008, 0.208), (0.009, 0.203)], seg=32)
    add_mat(knob, M["glaze_brown"])
    smooth(knob)
    return join([jar, lid, knob], "PickleJar")


# ---------------------------------------------------------------- palmolein
def _fruitlet(name, at, normal, scale=1.0):
    f = uv_sphere(name, (0.016 * scale, 0.016 * scale, 0.023 * scale), (0, 0, 0), seg=10, rings=7)
    rot = Vector((0, 0, 1)).rotation_difference(Vector(normal).normalized()).to_matrix().to_4x4()
    f.data.transform(Matrix.Translation(at) @ rot)
    return f


def make_bunch(M):
    """An oil palm fruit bunch, about 30 cm: fruitlets packed on a core, dark at the tips, red-orange below."""
    rnd = random.Random(5)
    parts = []
    cx, cz, ax, az = 0.0, 0.15, 0.105, 0.13
    core = uv_sphere("core", (ax, ax, az), (cx, 0, cz), seg=24, rings=16)
    add_mat(core, M["bur_palm"])
    parts.append(core)
    n = 230
    for i in range(n):
        y = 1 - 2 * (i + 0.5) / n
        r = math.sqrt(1 - y * y)
        a = i * 2.39996
        nx, ny, nz = r * math.cos(a), r * math.sin(a), y
        if nz < -0.82:
            continue  # it rests on its base
        at = Vector((cx + nx * ax, ny * ax, cz + nz * az))
        normal = Vector((nx / ax, ny / ax, nz / az))
        f = _fruitlet("fr%d" % i, at + normal.normalized() * 0.01, normal, rnd.uniform(1.0, 1.2))
        shade = nz + rnd.uniform(-0.35, 0.35)
        add_mat(f, M["fruit_dark"] if shade > 0.45 else (M["fruit_orange"] if shade < -0.2 else M["fruit_red"]))
        smooth(f)
        parts.append(f)
    stalk = cylinder("stalk", 0.026, 0.07, z0=cz + az - 0.01, seg=20)
    add_mat(stalk, M["bur_palm"])
    smooth(stalk, math.radians(40))
    parts.append(stalk)
    return join(parts, "Bunch")


def make_fruit(M):
    f = _fruitlet("Fruit", (0, 0, 0), (0.3, 0, 1))
    add_mat(f, M["fruit_red"])
    smooth(f)
    return f


def samosas(M, oz):
    rnd = random.Random(9)
    out = []
    for k, (px, py) in enumerate(((-0.05, -0.02), (0.045, -0.04), (0.055, 0.045), (-0.03, 0.055), (0.0, 0.005))):
        bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=True, segments=3, radius1=0.044, radius2=0.0, depth=0.058, matrix=Matrix.Translation((0, 0, 0.029)))
        s = mesh_obj("samosa%d" % k, bm)
        bev = s.modifiers.new("bev", "BEVEL")
        bev.width = 0.012
        bev.segments = 5
        bev.limit_method = "NONE"
        sub = s.modifiers.new("sub", "SUBSURF")
        sub.levels = 2
        apply_modifiers(s)
        noise_displace(s, 0.003, 0.005)
        s.data.transform(Matrix.Translation((px, py, oz - 0.012)) @ Matrix.Rotation(rnd.uniform(0, 6.28), 4, "Z") @ Matrix.Rotation(rnd.uniform(-0.25, 0.25), 4, "X"))
        add_mat(s, M["fried_gold"])
        smooth(s)
        out.append(s)
    return out


# ---------------------------------------------------------------- vanaspati
def make_katori(M):
    """A steel katori of vanaspati, spooned into a soft mound, with a steel spoon beside it."""
    bowl = lathe("katori_bowl", [(0.0, 0.0), (0.03, 0.0), (0.045, 0.006), (0.056, 0.022), (0.06, 0.038), (0.062, 0.04)], seg=56, solid=0.0015)
    add_mat(bowl, M["steel"])
    smooth(bowl)
    fat = lathe("katori_fat", [(0.0, 0.066), (0.012, 0.064), (0.03, 0.054), (0.046, 0.043), (0.056, 0.036), (0.0565, 0.03)], seg=56)
    sub = fat.modifiers.new("sub", "SUBSURF")
    sub.levels = 2
    apply_modifiers(fat)
    noise_displace(fat, 0.003, 0.0025)
    add_mat(fat, M["fat"])
    smooth(fat)
    spoon_bowl = uv_sphere("spoon_bowl", (0.022, 0.014, 0.005), (0.088, -0.03, 0.005), (0, 0, 0.5), seg=24, rings=12)
    add_mat(spoon_bowl, M["steel"])
    smooth(spoon_bowl)
    handle = tube("spoon_handle", [(0.103, -0.017, 0.006), (0.133, 0.007, 0.009), (0.173, 0.035, 0.012)], 0.0026, taper=[0.7, 0.9, 1.3])
    add_mat(handle, M["steel"])
    smooth(handle)
    scoop = uv_sphere("scoop", (0.014, 0.009, 0.006), (0.088, -0.03, 0.009), (0, 0, 0.5), seg=20, rings=10)
    noise_displace(scoop, 0.0012, 0.003)
    add_mat(scoop, M["fat"])
    smooth(scoop)
    return join([bowl, fat, spoon_bowl, handle, scoop], "Katori")


def make_thali(M):
    """A steel thali of boondi laddoos."""
    plate = lathe("thali_plate", [(0.0, 0.003), (0.118, 0.003), (0.124, 0.007), (0.13, 0.016), (0.132, 0.016)], seg=64, solid=0.002)
    add_mat(plate, M["steel"])
    smooth(plate)
    base = uv_sphere("laddoo_base", (0.022, 0.022, 0.021), (0, 0, 0), seg=56, rings=36)
    noise_displace(base, 0.0026, 0.0014)
    add_mat(base, M["laddoo"])
    smooth(base)
    spots = [(0, 0, 0.026)] + [(0.046 * math.cos(a), 0.046 * math.sin(a), 0.026) for a in [k * math.pi / 3 for k in range(6)]]
    spots += [(0.024 * math.cos(a), 0.024 * math.sin(a), 0.062) for a in (0.5, 2.6, 4.7)] + [(0, 0, 0.094)]
    parts = [plate]
    for k, sp in enumerate(spots):
        o = link(bpy.data.objects.new("laddoo%d" % k, base.data.copy()))
        o.data.transform(Matrix.Translation(sp) @ Matrix.Rotation(k * 1.3, 4, "Z"))
        parts.append(o)
    bpy.data.objects.remove(base)
    return join(parts, "Thali")


def puris(M, oz):
    out = []
    for k, (px, py, rz) in enumerate(((-0.035, -0.03, 0.2), (0.045, 0.01, 1.1), (-0.01, 0.06, 2.0))):
        p = uv_sphere("puri%d" % k, (0.046, 0.044, 0.024), (px, py, oz + 0.010), (0.08 * k, 0.06, rz), seg=32, rings=16)
        noise_displace(p, 0.004, 0.010)
        add_mat(p, M["puri"])
        smooth(p)
        out.append(p)
    return out
