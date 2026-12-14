"""
Cottonseed oil: models, story beats, poster renders and GLB export.

Run from the repo root (headless, no add-on needed):

    /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup \
        --python blender/build_cottonseed.py -- [--inspect] [--posters] [--hero] [--export]

With no flags it does everything. Outputs:
    blender/cottonseed.blend                 the scene (label images linked from blender/labels/out)
    src/content/stories/cottonseed.json      beat states shared with the web scene (glTF axes, metres)
    public/models/cottonseed.glb             meshes + materials, Meshopt-compressed, WebP textures
    blender/renders/*.png                    inspection renders and poster masters (git-ignored)

Sizes are real (see blender/README.md for sources). Labels are concept artwork only.
"""

import bpy
import bmesh
import json
import math
import os
import sys
from mathutils import Vector, Matrix, Euler

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
LABELS = os.path.join(HERE, "labels", "out")
RENDERS = os.path.join(HERE, "renders")
STORY_JSON = os.path.join(ROOT, "src", "content", "stories", "cottonseed.json")
GLB = os.path.join(ROOT, "public", "models", "cottonseed.glb")
BLEND = os.path.join(HERE, "cottonseed.blend")
os.makedirs(RENDERS, exist_ok=True)
os.makedirs(os.path.dirname(STORY_JSON), exist_ok=True)
os.makedirs(os.path.dirname(GLB), exist_ok=True)

ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
ALL = not ARGS

# ---------------------------------------------------------------- sizes (metres)
TIN_W = 0.235            # IS 10325:2000 square tin, 235 mm base
TIN15KG_H = 0.325        # 15 kg tin height (IS 10325 table, about 325 mm)
TIN15L_H = 0.292         # 15 L tin height (same table, about 292 mm)
RIM = 0.012              # seamed rim band at top and bottom
CORNER_R = 0.010
JERRY = (0.240, 0.140, 0.300)   # 5 L HDPE jerry can, W x D x H (supplier listings)
POUCH = (0.180, 0.265, 0.050)   # 1 L pillow pouch, W x H flat, filled thickness

# ---------------------------------------------------------------- colours
def srgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x / 12.92) if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c) + (1.0,)

STAGE = "#2E2219"        # cottonseed colour world: dried boll husk
FIELD = "#ECC22B"


# ---------------------------------------------------------------- helpers
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.unit_settings.system = "METRIC"
    sc.render.engine = "BLENDER_EEVEE"
    ee = sc.eevee
    for attr, val in (("taa_render_samples", 64), ("use_raytracing", True), ("use_shadows", True)):
        if hasattr(ee, attr):
            setattr(ee, attr, val)
    sc.view_settings.view_transform = "Standard"
    sc.view_settings.look = "None"
    return sc


def link(obj):
    bpy.context.scene.collection.objects.link(obj)
    return obj


def mesh_obj(name, bm):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    return link(bpy.data.objects.new(name, me))


def apply_modifiers(obj):
    """Bake modifiers into the mesh without needing an operator context."""
    dg = bpy.context.evaluated_depsgraph_get()
    ev = obj.evaluated_get(dg)
    me = bpy.data.meshes.new_from_object(ev)
    old = obj.data
    obj.modifiers.clear()
    obj.data = me
    if old.users == 0:
        bpy.data.meshes.remove(old)
    return obj


def smooth(obj, angle=None):
    me = obj.data
    if angle is None:
        me.shade_smooth()
        return
    # smooth faces whose neighbours meet below `angle`; keep hard creases flat
    bm = bmesh.new()
    bm.from_mesh(me)
    for e in bm.edges:
        e.smooth = not (len(e.link_faces) == 2 and e.calc_face_angle(0) > angle)
    for f in bm.faces:
        f.smooth = True
    bm.to_mesh(me)
    bm.free()


def material(name, color, metallic=0.0, roughness=0.5, image=None, coat=0.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    if hasattr(m, "use_nodes"):
        m.use_nodes = True
    nt = m.node_tree
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = srgb(color) if isinstance(color, str) else color
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if coat and "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
    if image:
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = bpy.data.images.load(os.path.join(LABELS, image), check_existing=True)
        tex.interpolation = "Cubic"
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    return m


def add_mat(obj, mat):
    obj.data.materials.append(mat)
    return len(obj.data.materials) - 1


def outline_rr(w, d, r, seg=6):
    """Simple CCW rounded-rectangle outline starting at the front-left corner midpoint."""
    a, b = w / 2 - r, d / 2 - r
    corners = [(-a, -b, 180.0), (a, -b, 270.0), (a, b, 0.0), (-a, b, 90.0)]
    pts = []
    for i, (cx, cy, deg0) in enumerate(corners):
        rng = range(seg // 2, seg + 1) if i == 0 else range(0, seg + 1)
        for s in rng:
            t = math.radians(deg0 + 90.0 * s / seg)
            pts.append((cx + r * math.cos(t), cy + r * math.sin(t)))
    cx, cy, deg0 = corners[0]
    for s in range(0, seg // 2):
        t = math.radians(deg0 + 90.0 * s / seg)
        pts.append((cx + r * math.cos(t), cy + r * math.sin(t)))
    return pts


def prism(name, outline, z0, z1, uv_sides=True, caps=True):
    """Extrude an outline into a closed prism. Side UVs: u = perimeter fraction, v = height."""
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new("UVMap")
    n = len(outline)
    lo = [bm.verts.new((x, y, z0)) for x, y in outline]
    hi = [bm.verts.new((x, y, z1)) for x, y in outline]
    lens = [0.0]
    for i in range(1, n + 1):
        p, q = outline[i - 1], outline[i % n]
        lens.append(lens[-1] + math.dist(p, q))
    total = lens[-1]
    sides = []
    for i in range(n):
        j = (i + 1) % n
        f = bm.faces.new((lo[i], lo[j], hi[j], hi[i]))
        u0, u1 = lens[i] / total, lens[i + 1] / total
        for loop, (u, v) in zip(f.loops, ((u0, 0), (u1, 0), (u1, 1), (u0, 1))):
            loop[uv].uv = (u, v)
        sides.append(f)
    if caps:
        top = bm.faces.new(hi)
        bot = bm.faces.new(list(reversed(lo)))
        for f in (top, bot):
            for loop in f.loops:
                loop[uv].uv = (0.5 + loop.vert.co.x, 0.5 + loop.vert.co.y)
            f.material_index = 1
    bm.normal_update()
    obj = mesh_obj(name, bm)
    return obj


def cylinder(name, r, h, z0=0.0, seg=32, x=0.0, y=0.0):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=h,
                          matrix=Matrix.Translation((x, y, z0 + h / 2)))
    return mesh_obj(name, bm)


def join(objs, name):
    """Join objects into the first one, merging their material slots."""
    base = objs[0]
    for o in objs[1:]:
        o.data.transform(o.matrix_world)
        o.matrix_world = Matrix.Identity(4)
    base.data.transform(base.matrix_world)
    base.matrix_world = Matrix.Identity(4)
    bm = bmesh.new()
    mats = []
    for o in objs:
        offset = len(mats)
        for m in o.data.materials:
            mats.append(m)
        tmp = bmesh.new()
        tmp.from_mesh(o.data)
        for f in tmp.faces:
            f.material_index += offset
        me_tmp = bpy.data.meshes.new("tmp")
        tmp.to_mesh(me_tmp)
        tmp.free()
        bm.from_mesh(me_tmp)
        bpy.data.meshes.remove(me_tmp)
    # dedupe material slots
    uniq = []
    remap = {}
    for i, m in enumerate(mats):
        if m not in uniq:
            uniq.append(m)
        remap[i] = uniq.index(m)
    for f in bm.faces:
        f.material_index = remap.get(f.material_index, 0)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for m in uniq:
        me.materials.append(m)
    # copy smooth flags were baked per-face by bmesh; remove sources
    for o in objs:
        old = o.data
        bpy.data.objects.remove(o)
        if old.users == 0:
            bpy.data.meshes.remove(old)
    obj = link(bpy.data.objects.new(name, me))
    return obj


# ---------------------------------------------------------------- materials
def materials():
    M = {}
    M["tin"] = material("Tinplate", "#C9CED2", metallic=1.0, roughness=0.26)
    M["tin_dark"] = material("TinplateSeam", "#A9AFB4", metallic=1.0, roughness=0.34)
    M["cap"] = material("CapYellow", "#E9B82A", roughness=0.42)
    M["hdpe"] = material("HDPE", "#F1F1EE", roughness=0.46)
    M["jcap"] = material("CapBlue", "#2C67B8", roughness=0.38)
    M["lint"] = material("CottonLint", "#F3F1EC", roughness=0.95)
    M["bur"] = material("CottonBur", "#5A3A22", roughness=0.78)
    M["seed"] = material("Cottonseed", "#2A1B12", roughness=0.7)
    M["iron"] = material("KadhaiIron", "#1E1D1C", metallic=0.85, roughness=0.42)
    M["oil"] = material("Oil", "#7A5512", roughness=0.05, coat=0.8)
    M["puri"] = material("Puri", "#94521C", roughness=0.5)
    M["floor"] = material("Floor", STAGE, roughness=0.9)
    M["label_tin15kg"] = material("Label_Tin15kg", "#FFFFFF", metallic=0.25, roughness=0.32, image="vivalite-gem_tin-15kg.png")
    M["label_tin15l"] = material("Label_Tin15L", "#FFFFFF", metallic=0.25, roughness=0.32, image="vivalite-gem_tin-15l.png")
    M["label_jerry"] = material("Label_Jerry5L", "#FFFFFF", roughness=0.4, image="vivalite-gem_jerrycan-5l.png")
    M["label_pouch"] = material("Label_Pouch1L", "#FFFFFF", roughness=0.16, coat=0.4, image="vivalite-gem_pouch-1l.png")
    return M


# ---------------------------------------------------------------- models
def make_tin(name, h, label_mat, M):
    """Square tin on the IS 10325 base. Printed body, seamed rims, spout cap, wire handle."""
    body_out = outline_rr(TIN_W, TIN_W, CORNER_R)
    body = prism(name + "_body", body_out, RIM * 0.6, h - RIM * 0.6)
    add_mat(body, label_mat)      # sides (index 0): printed label wrap
    add_mat(body, M["tin"])       # caps (index 1): bare tinplate
    smooth(body, math.radians(35))

    parts = [body]
    rim_out = outline_rr(TIN_W + 0.006, TIN_W + 0.006, CORNER_R + 0.003)
    for z0, z1 in ((0.0, RIM), (h - RIM, h)):
        rim = prism(name + "_rim", rim_out, z0, z1)
        add_mat(rim, M["tin_dark"])
        add_mat(rim, M["tin_dark"])
        smooth(rim, math.radians(35))
        parts.append(rim)

    # spout and cap at the front-right corner of the lid
    sx, sy = TIN_W / 2 - 0.05, -(TIN_W / 2 - 0.05)
    spout = cylinder(name + "_spout", 0.019, 0.010, z0=h, x=sx, y=sy)
    add_mat(spout, M["tin_dark"])
    cap = cylinder(name + "_cap", 0.023, 0.016, z0=h + 0.009, x=sx, y=sy, seg=40)
    add_mat(cap, M["cap"])
    capt = cylinder(name + "_captop", 0.019, 0.003, z0=h + 0.025, x=sx, y=sy, seg=40)
    add_mat(capt, M["cap"])
    for o in (spout, cap, capt):
        smooth(o, math.radians(40))
    parts += [spout, cap, capt]

    # folding wire handle lying across the lid
    lugs = []
    for lx in (-0.075, 0.075):
        lug = cylinder(name + "_lug", 0.007, 0.006, z0=h, x=lx, y=0.02)
        add_mat(lug, M["tin_dark"])
        lugs.append(lug)
    cu = bpy.data.curves.new(name + "_wire", "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = 0.0022
    cu.bevel_resolution = 3
    sp = cu.splines.new("BEZIER")
    sp.bezier_points.add(2)
    for bp, co in zip(sp.bezier_points, ((-0.075, 0.02, h + 0.004), (0, 0.02, h + 0.016), (0.075, 0.02, h + 0.004))):
        bp.co = co
        bp.handle_left_type = bp.handle_right_type = "AUTO"
    wire_c = link(bpy.data.objects.new(name + "_wire", cu))
    dg = bpy.context.evaluated_depsgraph_get()
    wme = bpy.data.meshes.new_from_object(wire_c.evaluated_get(dg))
    bpy.data.objects.remove(wire_c)
    wire = link(bpy.data.objects.new(name + "_wiremesh", wme))
    add_mat(wire, M["tin_dark"])
    smooth(wire)
    parts += lugs + [wire]
    return join(parts, name)


def make_jerrycan(M):
    W, D, H = JERRY
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=(W, D, H), verts=bm.verts)
    bmesh.ops.translate(bm, vec=(0, 0, H / 2), verts=bm.verts)
    body = mesh_obj("Jerry_body", bm)
    bev = body.modifiers.new("bevel", "BEVEL")
    bev.width = 0.024
    bev.segments = 6
    bev.limit_method = "NONE"
    apply_modifiers(body)

    def cutter(name, size, loc, bevel):
        bm2 = bmesh.new()
        bmesh.ops.create_cube(bm2, size=1.0)
        bmesh.ops.scale(bm2, vec=size, verts=bm2.verts)
        bmesh.ops.translate(bm2, vec=loc, verts=bm2.verts)
        c = mesh_obj(name, bm2)
        b = c.modifiers.new("bevel", "BEVEL")
        b.width = bevel
        b.segments = 6
        b.limit_method = "NONE"
        apply_modifiers(c)
        c.hide_render = True
        return c

    hole = cutter("cut_hole", (0.085, D * 3, 0.052), (-0.050, 0, 0.247), 0.02)
    shoulder = cutter("cut_shoulder", (0.18, D * 3, 0.16), (0.03 + 0.09, 0, 0.258 + 0.08), 0.018)
    for c in (hole, shoulder):
        m = body.modifiers.new("bool_" + c.name, "BOOLEAN")
        m.operation = "DIFFERENCE"
        m.object = c
        if hasattr(m, "solver"):
            m.solver = "EXACT"
    apply_modifiers(body)
    for c in (hole, shoulder):
        bpy.data.objects.remove(c)
    add_mat(body, M["hdpe"])
    smooth(body, math.radians(30))

    neck = cylinder("Jerry_neck", 0.019, 0.022, z0=0.252, x=0.075)
    add_mat(neck, M["hdpe"])
    cap = cylinder("Jerry_cap", 0.023, 0.024, z0=0.270, x=0.075, seg=40)
    add_mat(cap, M["jcap"])
    for o in (neck, cap):
        smooth(o, math.radians(40))

    # front label decal, 170 x 150 mm, a hair proud of the front face
    bm3 = bmesh.new()
    uv = bm3.loops.layers.uv.new("UVMap")
    lw, lh, lz = 0.17, 0.15, 0.12
    y = -D / 2 - 0.0006
    vs = [bm3.verts.new(c) for c in ((-lw / 2, y, lz - lh / 2), (lw / 2, y, lz - lh / 2), (lw / 2, y, lz + lh / 2), (-lw / 2, y, lz + lh / 2))]
    f = bm3.faces.new(vs)
    for loop, co in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))):
        loop[uv].uv = co
    bm3.normal_update()
    label = mesh_obj("Jerry_label", bm3)
    add_mat(label, M["label_jerry"])
    return join([body, neck, cap, label], "Jerry5L")


def make_pouch(M):
    W, H, T = POUCH
    nx, ny = 28, 40
    seal = 0.012
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new("UVMap")

    def thick(x, z):
        u = 2 * x / W
        zi = (z - seal) / (H - 2 * seal)
        if zi <= 0 or zi >= 1:
            return 0.0
        prof_z = math.sin(math.pi * zi) ** 0.45
        prof_x = max(0.0, 1 - u * u) ** 0.55
        return T / 2 * prof_x * prof_z

    grids = {}
    for side in (-1, 1):
        g = []
        for j in range(ny + 1):
            z = H * j / ny
            row = []
            for i in range(nx + 1):
                x = -W / 2 + W * i / nx
                row.append(bm.verts.new((x, side * thick(x, z), z)))
            g.append(row)
        grids[side] = g
    for side in (-1, 1):
        g = grids[side]
        for j in range(ny):
            for i in range(nx):
                quad = (g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i])
                if side == 1:
                    quad = tuple(reversed(quad))
                f = bm.faces.new(quad)
                for loop in f.loops:
                    co = loop.vert.co
                    u = co.x / W + 0.5
                    loop[uv].uv = (u if side == -1 else 1 - u, co.z / H)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bm.normal_update()
    obj = mesh_obj("Pouch1L", bm)
    add_mat(obj, M["label_pouch"])
    smooth(obj)
    return obj


def noise_displace(obj, strength, size, seed=0):
    tex = bpy.data.textures.new(obj.name + "_noise", "CLOUDS")
    tex.noise_scale = size
    tex.noise_depth = 2
    m = obj.modifiers.new("fluff", "DISPLACE")
    m.texture = tex
    m.strength = strength
    m.mid_level = 0.5
    m.texture_coords = "GLOBAL" if seed == 0 else "OBJECT"
    apply_modifiers(obj)


def uv_sphere(name, scale, loc=(0, 0, 0), rot=(0, 0, 0), seg=24, rings=16):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=1.0)
    bmesh.ops.scale(bm, vec=scale, verts=bm.verts)
    mat = Matrix.Translation(loc) @ Euler(rot).to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=mat, verts=bm.verts)
    return mesh_obj(name, bm)


def make_boll(M):
    """An opened cotton boll: four lint locules sitting in a dried, star-shaped bur."""
    parts = []
    for k in range(4):
        a = math.radians(45 + 90 * k)
        loc = (0.016 * math.cos(a), 0.016 * math.sin(a), 0.040)
        lobe = uv_sphere("lobe%d" % k, (0.024, 0.022, 0.026), loc, (0.42 * math.sin(a), -0.42 * math.cos(a), a))
        subd = lobe.modifiers.new("sub", "SUBSURF")
        subd.levels = 1
        apply_modifiers(lobe)
        noise_displace(lobe, 0.008, 0.0042)
        add_mat(lobe, M["lint"])
        smooth(lobe)
        parts.append(lobe)
    # bur: four pointed carpels curling back between the locules
    for k in range(4):
        a = math.radians(90 * k)
        bm = bmesh.new()
        # broad, cupped carpel that cradles the lint and curls out at a pointed tip
        L, Wd, n = 0.030, 0.036, 12
        rows = []
        for j in range(n + 1):
            t = j / n
            w = Wd * (math.sin(math.pi * min(1.0, 0.25 + t * 0.85)) ** 0.8) * (1 - 0.85 * t ** 2) / 2
            r = 0.006 + L * t
            z = 0.010 + 0.030 * math.sin(math.pi * t * 0.62) - 0.006 * t ** 3
            row = []
            for s in (-1, 0, 1):
                row.append(bm.verts.new((r - (0.004 if s else 0) * (1 - t), s * w, z - (0.0045 if s == 0 else 0) * (1 - t))))
            rows.append(row)
        for j in range(n):
            for s in range(2):
                bm.faces.new((rows[j][s], rows[j][s + 1], rows[j + 1][s + 1], rows[j + 1][s]))
        bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(a, 3, "Z"))
        carpel = mesh_obj("carpel%d" % k, bm)
        sol = carpel.modifiers.new("solid", "SOLIDIFY")
        sol.thickness = 0.0016
        apply_modifiers(carpel)
        add_mat(carpel, M["bur"])
        smooth(carpel)
        parts.append(carpel)
    stem = cylinder("stem", 0.003, 0.018, z0=0.0, seg=12)
    add_mat(stem, M["bur"])
    parts.append(stem)
    return join(parts, "Boll")


def make_seed(M):
    s = uv_sphere("Seed", (0.0046, 0.0031, 0.0031), seg=14, rings=10)
    noise_displace(s, 0.0006, 0.0012)
    add_mat(s, M["seed"])
    smooth(s)
    return s


def make_kadhai(M):
    prof = [(0.0, 0.0), (0.05, 0.004), (0.09, 0.016), (0.12, 0.032), (0.145, 0.052), (0.158, 0.068), (0.163, 0.076)]
    seg = 64
    bm = bmesh.new()
    rings = []
    for r, z in prof:
        if r == 0:
            rings.append([bm.verts.new((0, 0, z))])
            continue
        rings.append([bm.verts.new((r * math.cos(2 * math.pi * i / seg), r * math.sin(2 * math.pi * i / seg), z)) for i in range(seg)])
    for i in range(seg):
        bm.faces.new((rings[0][0], rings[1][(i + 1) % seg], rings[1][i]))
    for k in range(1, len(rings) - 1):
        a, b = rings[k], rings[k + 1]
        for i in range(seg):
            bm.faces.new((a[i], a[(i + 1) % seg], b[(i + 1) % seg], b[i]))
    bm.normal_update()
    bowl = mesh_obj("Kadhai_bowl", bm)
    sol = bowl.modifiers.new("solid", "SOLIDIFY")
    sol.thickness = 0.004
    apply_modifiers(bowl)
    add_mat(bowl, M["iron"])
    smooth(bowl)

    parts = [bowl]
    for sx in (-1, 1):
        bm = bmesh.new()
        R, rr, n1, n2 = 0.022, 0.0048, 32, 10
        verts = []
        for i in range(n1):
            a = 2 * math.pi * i / n1
            ring = []
            for j in range(n2):
                b = 2 * math.pi * j / n2
                x = (R + rr * math.cos(b)) * math.cos(a)
                z = (R + rr * math.cos(b)) * math.sin(a)
                y = rr * math.sin(b)
                ring.append(bm.verts.new((sx * (0.166 + x), y, 0.074 + z)))
            verts.append(ring)
        for i in range(n1):
            for j in range(n2):
                bm.faces.new((verts[i][j], verts[(i + 1) % n1][j], verts[(i + 1) % n1][(j + 1) % n2], verts[i][(j + 1) % n2]))
        bm.normal_update()
        h = mesh_obj("Kadhai_handle", bm)
        add_mat(h, M["iron"])
        smooth(h)
        parts.append(h)

    # oil surface at 45 mm: radius from the profile
    oz = 0.045
    rr = 0.12 + (0.145 - 0.12) * (oz - 0.032) / (0.052 - 0.032)
    oil = cylinder("Kadhai_oil", rr, 0.002, z0=oz - 0.002, seg=64)
    add_mat(oil, M["oil"])
    smooth(oil, math.radians(40))
    parts.append(oil)

    for k, (px, py, rz) in enumerate(((-0.035, -0.03, 0.2), (0.045, 0.01, 1.1), (-0.01, 0.06, 2.0))):
        p = uv_sphere("puri%d" % k, (0.046, 0.044, 0.024), (px, py, oz + 0.010), (0.08 * k, 0.06, rz), seg=32, rings=16)
        noise_displace(p, 0.004, 0.010)
        add_mat(p, M["puri"])
        smooth(p)
        parts.append(p)
    return join(parts, "Kadhai")


# ---------------------------------------------------------------- the story (glTF axes: Y up, +Z toward the viewer)
def seed_ring(n=28):
    out = []
    for i in range(n):
        a = 2 * math.pi * i / n + (0.3 if i % 2 else 0)
        r = 0.21 + 0.05 * math.sin(i * 1.7)
        y = 0.06 + 0.24 * ((i * 0.618) % 1)
        out.append([round(r * math.cos(a), 4), round(y, 4), round(r * math.sin(a), 4), round(a * 2.3 % 6.283, 3)])
    return out


def boll_spots():
    return [
        [-0.25, 0, 0.12, 0.4, 1.0], [0.27, 0, 0.16, 1.9, 0.9], [-0.14, 0, 0.30, 3.1, 1.1],
        [0.12, 0, 0.32, 4.4, 0.95], [0.30, 0, -0.14, 5.2, 1.0],
    ]


HIDE = {"p": [0, -0.6, 0], "ry": 0, "s": 0}

BEATS = [
    {   # 0: start, the tin turned to its Hindi side panel
        "id": "start",
        "camera": {"p": [0.10, 0.30, 1.25], "t": [0, 0.17, 0], "fov": 30, "fit": 0.8},
        "objects": {"Tin15kg": {"p": [0, 0, 0], "ry": -1.95, "s": 1}},
    },
    {   # 1: the label front
        "id": "label",
        "camera": {"p": [0.08, 0.26, 1.02], "t": [0, 0.165, 0], "fov": 30, "fit": 0.78},
        "objects": {"Tin15kg": {"p": [0, 0, 0], "ry": 0.38, "s": 1}},
    },
    {   # 2: close on the cap, seam and tinplate
        "id": "seal",
        "camera": {"p": [0.36, 0.58, 0.56], "t": [0.05, 0.30, 0.03], "fov": 28, "fit": 0.8},
        "objects": {"Tin15kg": {"p": [0, 0, 0], "ry": 0.38, "s": 1}},
    },
    {   # 3: cotton bolls and seed around the tin
        "id": "cotton",
        "camera": {"p": [0.0, 0.36, 1.30], "t": [0, 0.14, 0], "fov": 32, "fit": 0.95},
        "objects": {"Tin15kg": {"p": [0, 0, 0], "ry": 0.15, "s": 1}, "Bolls": {"s": 1}, "Seeds": {"s": 1}},
    },
    {   # 4: the four packs in a row, smallest to largest
        "id": "packs",
        "camera": {"p": [-0.03, 0.24, 1.55], "t": [-0.03, 0.15, 0], "fov": 30, "fit": 1.4},
        "objects": {
            "Pouch1L": {"p": [-0.33, 0, 0.26], "ry": 0.30, "s": 1},
            "Jerry5L": {"p": [-0.12, 0, 0.10], "ry": 0.20, "s": 1},
            "Tin15L": {"p": [0.13, 0, -0.04], "ry": 0.12, "s": 1},
            "Tin15kg": {"p": [0.39, 0, -0.18], "ry": 0.05, "s": 1},
        },
    },
    {   # 5: the kadhai, with the tin behind it
        "id": "kitchen",
        "camera": {"p": [0.0, 0.60, 0.82], "t": [0.03, 0.12, -0.08], "fov": 32, "fit": 1.05},
        "objects": {"Kadhai": {"p": [0, 0, 0.08], "ry": 0.3, "s": 1}, "Tin15kg": {"p": [0.13, 0, -0.34], "ry": -0.25, "s": 1}},
    },
]
OBJECTS = ["Tin15kg", "Tin15L", "Jerry5L", "Pouch1L", "Kadhai", "Bolls", "Seeds"]


def full_states():
    """Every object gets an explicit state in every beat (hidden = scale 0 below the floor)."""
    out = []
    for b in BEATS:
        objs = {}
        for name in OBJECTS:
            st = dict(HIDE)
            st.update(b["objects"].get(name, {}))
            if name in ("Bolls", "Seeds") and st["s"]:
                st["p"] = [0, 0, 0]
            objs[name] = st
        out.append({"id": b["id"], "camera": b["camera"], "objects": objs})
    return out


def write_story():
    data = {
        "product": "cottonseed-oil",
        "stage": STAGE,
        "exposure": 1,
        "model": "/models/cottonseed.glb",
        "labels": {
            "Label_Tin15kg": {"vivalite": "/models/labels/vivalite-gem_tin-15kg.webp", "wealthy": "/models/labels/wealthy_tin-15kg.webp"},
        },
        # same shape as blender/build_story.py writes for the other products
        "packs": ["Tin15kg", "Tin15L", "Jerry5L", "Pouch1L", "Kadhai"],
        "clusters": {"Bolls": {"node": "Boll", "spots": boll_spots(), "scale": 1.6, "tilt": 0.25}},
        "swirls": {"Seeds": {"node": "Seed", "spots": seed_ring(), "scale": 1.8}},
        "beats": full_states(),
    }
    with open(STORY_JSON, "w") as fh:
        json.dump(data, fh, indent=1)
    return data


# ---------------------------------------------------------------- scene setup for renders
def g2b(p):
    """glTF (Y up) -> Blender (Z up)."""
    return Vector((p[0], -p[2], p[1]))


def stage(sc, colour, floor=True):
    w = bpy.data.worlds.new("World")
    sc.world = w
    if hasattr(w, "use_nodes"):
        w.use_nodes = True
    bg = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs["Color"].default_value = srgb(colour)
    bg.inputs["Strength"].default_value = 1.0
    if floor:
        bm = bmesh.new()
        bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=6)
        fl = mesh_obj("Floor", bm)
        add_mat(fl, material("FloorStage", colour, roughness=0.92))
    # key, rim and fill
    def area(name, loc, power, size, colour="#FFF4E6"):
        L = bpy.data.lights.new(name, "AREA")
        L.energy = power
        L.size = size
        L.color = srgb(colour)[:3]
        o = link(bpy.data.objects.new(name, L))
        o.location = loc
        d = Vector((0, 0, 0.15)) - o.location
        o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
        return o
    area("Key", (-0.9, -1.1, 1.2), 150, 1.2)
    area("Rim", (0.9, 0.9, 0.9), 90, 0.8, "#FFD9A0")
    area("Fill", (1.2, -0.8, 0.3), 30, 1.5, "#E8EEF5")
    area("Top", (0.0, 0.0, 1.6), 25, 1.0)


def camera_for(sc, cam_state, aspect):
    cam = sc.camera
    if cam is None:
        cd = bpy.data.cameras.new("Cam")
        cam = link(bpy.data.objects.new("Cam", cd))
        sc.camera = cam
    fov = math.radians(cam_state["fov"])
    cam.data.sensor_fit = "VERTICAL"
    cam.data.angle_y = fov
    t = Vector(cam_state["t"])
    p = Vector(cam_state["p"])
    fit = cam_state.get("fit", 1.0)
    # Same framing rule as src/components/story/framing.ts:
    # pull back on narrow frames so the subject fits, and aim lower so it sits in the
    # upper part of a tall phone frame, above the text cards.
    # and keep the subject in the left 60% of wide frames, clear of the text card.
    desk = min(1.0, max(0.0, (aspect - 1.1) / 0.3))
    eff = aspect * (1 - 0.45 * desk)
    k = max(1.0, fit / eff)
    p = t + (p - t) * k
    dist = (t - p).length
    lift = min(1.0, max(0.0, (0.8 - aspect) / 0.3)) * 0.09 * dist
    t = t - Vector((0, lift, 0))
    if desk > 0:
        width = 2 * dist * math.tan(fov / 2) * aspect
        shift = 0.21 * desk * width
        dx, dz = t.x - p.x, t.z - p.z
        h = math.hypot(dx, dz) or 1.0
        r = Vector((-dz / h, 0, dx / h)) * shift
        p = p + r
        t = t + r
    loc = g2b(p)
    tgt = g2b(t)
    cam.location = loc
    cam.rotation_euler = (tgt - loc).to_track_quat("-Z", "Y").to_euler()
    cam.data.clip_start = 0.01
    return cam


def place(objs, bolls, seeds, beat):
    for name, st in beat["objects"].items():
        if name == "Bolls":
            for o in bolls:
                o.hide_render = st["s"] == 0
            continue
        if name == "Seeds":
            for o in seeds:
                o.hide_render = st["s"] == 0
            continue
        o = objs[name]
        o.hide_render = st["s"] == 0
        o.location = g2b(st["p"])
        o.rotation_euler = (0, 0, st["ry"])
        o.scale = (max(st["s"], 1e-4),) * 3


def render(sc, path, w, h, transparent=False):
    sc.render.resolution_x = w
    sc.render.resolution_y = h
    sc.render.resolution_percentage = 100
    sc.render.film_transparent = transparent
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA" if transparent else "RGB"
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    print("RENDERED", path)


# ---------------------------------------------------------------- main
def build():
    sc = reset()
    M = materials()
    objs = {
        "Tin15kg": make_tin("Tin15kg", TIN15KG_H, M["label_tin15kg"], M),
        "Tin15L": make_tin("Tin15L", TIN15L_H, M["label_tin15l"], M),
        "Jerry5L": make_jerrycan(M),
        "Pouch1L": make_pouch(M),
        "Kadhai": make_kadhai(M),
    }
    boll = make_boll(M)
    seed = make_seed(M)
    return sc, M, objs, boll, seed


def instances(base, spots, prefix, kind):
    out = []
    for i, sp in enumerate(spots):
        o = link(bpy.data.objects.new("%s_%d" % (prefix, i), base.data))
        if kind == "boll":
            x, y, z, ry, s = sp
            o.location = g2b([x, y, z])
            o.rotation_euler = (0.25 * math.sin(i), 0.2 * math.cos(i * 2), ry)
            o.scale = (s * 1.6,) * 3     # bolls are shown a little larger than life so they read on a phone
        else:
            x, y, z, r = sp
            o.location = g2b([x, y, z])
            o.rotation_euler = (r, r * 0.7, r * 1.3)
            o.scale = (1.8,) * 3
        out.append(o)
    return out


def main():
    sc, M, objs, boll, seed = build()
    story = write_story()

    # export: the base meshes only, at the origin
    if ALL or "--export" in ARGS:
        for o in bpy.context.scene.objects:
            o.select_set(False)
        for o in list(objs.values()) + [boll, seed]:
            o.location = (0, 0, 0)
            o.rotation_euler = (0, 0, 0)
            o.scale = (1, 1, 1)
            o.select_set(True)
        bpy.ops.export_scene.gltf(
            filepath=GLB, export_format="GLB", use_selection=True, export_apply=True, export_yup=True,
            export_image_format="WEBP", export_image_quality=86, export_meshopt_compression_enable=True,
            export_cameras=False, export_lights=False, export_animations=False, export_extras=False,
        )
        print("EXPORTED", GLB, os.path.getsize(GLB))

    bolls = instances(boll, story["clusters"]["Bolls"]["spots"], "BollI", "boll")
    seeds = instances(seed, story["swirls"]["Seeds"]["spots"], "SeedI", "seed")
    boll.hide_render = True
    seed.hide_render = True

    if ALL or "--inspect" in ARGS:
        # one render per asset on a neutral stage, for inspection before use
        stage(sc, "#3A3A38")
        sheet = [("tin15kg", ["Tin15kg"], [0.25, 0.30, 0.75], [0, 0.16, 0]),
                 ("tin15l", ["Tin15L"], [0.25, 0.28, 0.72], [0, 0.145, 0]),
                 ("jerry5l", ["Jerry5L"], [0.25, 0.25, 0.75], [0, 0.15, 0]),
                 ("pouch1l", ["Pouch1L"], [0.15, 0.22, 0.65], [0, 0.13, 0]),
                 ("kadhai", ["Kadhai"], [0.0, 0.40, 0.45], [0, 0.04, 0]),
                 ("boll", [], [0.05, 0.12, 0.22], [0, 0.03, 0])]
        for key, show, cp, ct in sheet:
            for n, o in objs.items():
                o.hide_render = n not in show
                o.location = (0, 0, 0)
                o.rotation_euler = (0, 0, 0.4)
                o.scale = (1, 1, 1)
            for o in bolls + seeds:
                o.hide_render = True
            boll.hide_render = key != "boll"
            boll.location = (0, 0, 0)
            camera_for(sc, {"p": cp, "t": ct, "fov": 32}, 1.0)
            render(sc, os.path.join(RENDERS, "inspect-%s.png" % key), 900, 900)
        boll.hide_render = True
        for o in sc.objects:
            if o.type == "LIGHT" or o.name == "Floor":
                bpy.data.objects.remove(o)

    if ALL or "--posters" in ARGS:
        stage(sc, STAGE)
        for i, beat in enumerate(story["beats"]):
            if i == 0:
                continue
            place(objs, bolls, seeds, beat)
            for tag, (w, h) in (("portrait", (720, 1560)), ("landscape", (1600, 1000))):
                camera_for(sc, beat["camera"], w / h)
                render(sc, os.path.join(RENDERS, "beat-%d-%s-%s.png" % (i, beat["id"], tag)), w, h)
        for o in sc.objects:
            if o.type == "LIGHT" or o.name == "Floor":
                bpy.data.objects.remove(o)

    if ALL or "--hero" in ARGS:
        # home hero: the 5 L jerry can with two bolls, transparent, to sit on the mustard field
        stage(sc, FIELD, floor=False)
        for n, o in objs.items():
            o.hide_render = n != "Jerry5L"
        j = objs["Jerry5L"]
        j.location = (0, 0, 0)
        j.rotation_euler = (0, 0, 0.45)
        j.scale = (1, 1, 1)
        for i, o in enumerate(bolls):
            o.hide_render = i > 1
        bolls[0].location = g2b([-0.17, 0, 0.12])
        bolls[1].location = g2b([0.15, 0, 0.16])
        for o in seeds:
            o.hide_render = True
        camera_for(sc, {"p": [0.10, 0.30, 0.95], "t": [0, 0.15, 0], "fov": 30}, 0.75)
        render(sc, os.path.join(RENDERS, "hero-jerrycan.png"), 900, 1200, transparent=True)

    bpy.ops.file.make_paths_relative()
    bpy.ops.wm.save_as_mainfile(filepath=BLEND, compress=True)
    print("SAVED", BLEND)


# blender/build_story.py imports this file for its helpers and base packs.
if __name__ == "__main__":
    main()
