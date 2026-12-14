"""
Product stories for soyabean, mustard, palmolein and vanaspati: models, beats, posters, GLB.

    /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup \
        --python blender/build_story.py -- <product> [--inspect] [--posters] [--export]

<product> is soyabean, mustard, palmolein or vanaspati. With no flag it does everything.
Outputs, per product:
    src/content/stories/<product>.json       beat states shared with the web scene (glTF axes, metres)
    public/models/<product>.glb               meshes + materials, Meshopt-compressed, WebP textures
    blender/renders/<product>/*.png           inspection renders and poster masters (git-ignored)
Then: node blender/posters.mjs <product>

Labels are concept artwork made by blender/labels/make-labels.mjs. Nothing on a pack or in a beat
goes beyond the sources listed in src/content/products.ts; unknown brands and packs say so.
"""

import json
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

import bpy  # noqa: E402
import build_cottonseed as B  # noqa: E402
import story_models as S  # noqa: E402

ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
if not ARGS or ARGS[0] not in ("soyabean", "mustard", "palmolein", "vanaspati"):
    raise SystemExit("usage: build_story.py -- <soyabean|mustard|palmolein|vanaspati> [--inspect] [--posters] [--export]")
PRODUCT, FLAGS = ARGS[0], ARGS[1:]
ALL = not FLAGS
ROOT = B.ROOT
RENDERS = os.path.join(B.RENDERS, PRODUCT)
STORY_JSON = os.path.join(ROOT, "src", "content", "stories", PRODUCT + ".json")
GLB = os.path.join(ROOT, "public", "models", PRODUCT + ".glb")
BLEND = os.path.join(HERE, PRODUCT + ".blend")
os.makedirs(RENDERS, exist_ok=True)
mat = B.material


def materials():
    M = {}
    M["tin"] = mat("Tinplate", "#C9CED2", metallic=1.0, roughness=0.26)
    M["tin_dark"] = mat("TinplateSeam", "#A9AFB4", metallic=1.0, roughness=0.34)
    M["cap"] = mat("CapYellow", "#E9B82A", roughness=0.42)
    M["hdpe"] = mat("HDPE", "#F1F1EE", roughness=0.46)
    M["jcap"] = mat("CapGreen", "#2F7A3E", roughness=0.38)
    M["iron"] = mat("KadhaiIron", "#1E1D1C", metallic=0.85, roughness=0.42)
    M["oil"] = mat("Oil", "#7A5512", roughness=0.05, coat=0.8)
    M["steel"] = mat("Steel", "#D5D9DD", metallic=1.0, roughness=0.18)
    M["chassis"] = mat("Chassis", "#2A2B2D", metallic=0.4, roughness=0.55)
    M["cab"] = mat("Cab", "#F0EEE8", roughness=0.35, coat=0.5)
    M["glass"] = mat("Glass", "#1B2830", metallic=0.2, roughness=0.08)
    M["lamp"] = mat("Lamp", "#FFF3D0", roughness=0.1)
    M["tyre"] = mat("Tyre", "#191919", roughness=0.85)
    M["pod"] = mat("SoyaPod", "#5E4A26", roughness=0.9)
    M["bean"] = mat("SoyaBean", "#CDAE62", roughness=0.55)
    M["fried"] = mat("Pakora", "#6A4212", roughness=0.6)
    M["petal"] = mat("MustardPetal", "#F2BC0C", roughness=0.6)
    # a little of their own light, so the flowers stay bright from any angle (exported as emissive)
    _b = next(n for n in M["petal"].node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    _b.inputs["Emission Color"].default_value = B.srgb("#F2BC0C")
    _b.inputs["Emission Strength"].default_value = 0.22
    M["stem"] = mat("MustardStem", "#6C8A2E", roughness=0.6)
    M["pod_green"] = mat("MustardPod", "#86A13C", roughness=0.55)
    M["leaf"] = mat("MustardLeaf", "#3F6A22", roughness=0.55)
    M["mseed"] = mat("MustardSeed", "#5E2F15", roughness=0.45)
    M["chilli"] = mat("DriedChilli", "#8E1A12", roughness=0.4, coat=0.3)
    M["curry"] = mat("CurryLeaf", "#2F5A1E", roughness=0.35)
    M["glaze_brown"] = mat("GlazeBrown", "#6B3B1E", roughness=0.22, coat=0.6)
    M["glaze_cream"] = mat("GlazeCream", "#D9CBA6", roughness=0.22, coat=0.6)
    M["bur_palm"] = mat("PalmSpikelet", "#5B3B22", roughness=0.8)
    M["fruit_red"] = mat("PalmFruitRed", "#C2381A", roughness=0.35, coat=0.4)
    M["fruit_orange"] = mat("PalmFruitOrange", "#E2731C", roughness=0.35, coat=0.4)
    M["fruit_dark"] = mat("PalmFruitDark", "#2B1413", roughness=0.3, coat=0.4)
    M["fried_gold"] = mat("Samosa", "#7E4614", roughness=0.55)
    M["fat"] = mat("Vanaspati", "#DCC77E", roughness=0.7)
    M["laddoo"] = mat("Laddoo", "#D57E19", roughness=0.62)
    M["puri"] = mat("Puri", "#94521C", roughness=0.5)
    return M


def label(name, image, kind="tin"):
    if kind == "tin":
        return mat(name, "#FFFFFF", metallic=0.25, roughness=0.32, image=image)
    if kind == "pouch":
        return mat(name, "#FFFFFF", roughness=0.16, coat=0.4, image=image)
    return mat(name, "#FFFFFF", roughness=0.4, image=image)


def ring(n, r0=0.21, seed=0.0):
    """Spots on a loose ring around the centre: [x, y, z, r] (the cottonseed seed ring)."""
    out = []
    for i in range(n):
        a = 2 * math.pi * i / n + (0.3 if i % 2 else 0) + seed
        r = r0 + 0.05 * math.sin(i * 1.7)
        y = 0.06 + 0.24 * ((i * 0.618) % 1)
        out.append([round(r * math.cos(a), 4), round(y, 4), round(r * math.sin(a), 4), round(a * 2.3 % 6.283, 3)])
    return out


def floor_ring(n, r0, r1, seed, smin=0.9, smax=1.1):
    """Spots on the floor around the centre: [x, 0, z, ry, s], kept off the centre square."""
    out = []
    for i in range(n):
        a = 2 * math.pi * i / n + 0.37 * math.sin(i * 2.3 + seed)
        r = r0 + (r1 - r0) * ((i * 0.618 + seed) % 1)
        s = smin + (smax - smin) * ((i * 0.381 + seed) % 1)
        out.append([round(r * math.cos(a), 4), 0, round(r * math.sin(a), 4), round((a * 3.1 + seed) % 6.283, 3), round(s, 3)])
    return out


def field(rows, cols, w, d, z0, seed):
    """Staggered rows of plants, a field seen from its edge: [x, 0, z, ry, s]."""
    out = []
    for r in range(rows):
        for c in range(cols):
            j = (r * 7 + c * 13 + seed) % 10 / 10
            x = -w / 2 + w * (c + 0.5 * (r % 2) + 0.3 * (j - 0.5)) / cols
            z = z0 - d * r / max(1, rows - 1) + 0.04 * (j - 0.5)
            out.append([round(x, 4), 0, round(z, 4), round(j * 6.28, 3), round(0.85 + 0.3 * j, 3)])
    return out


# ---------------------------------------------------------------- the products
# Beats use glTF axes (Y up, +Z toward the viewer), metres; camera "fit" is the width that must
# stay in frame (see src/components/story/framing.ts). Beat 0 is the intro pose.

def soyabean(M):
    objs = {
        "Tin15kg": B.make_tin("Tin15kg", B.TIN15KG_H, label("Label_Tin15kg", "uphaar-soyabean_tin-15kg.png"), M),
        "Tin15L": B.make_tin("Tin15L", B.TIN15L_H, label("Label_Tin15L", "uphaar-soyabean_tin-15l.png"), M),
        "Tanker": S.make_tanker(M),
        "Kadhai": S.kadhai(M, "Kadhai", S.pakoras),
    }
    clusters = {"Pods": (S.make_pod(M), floor_ring(9, 0.2, 0.31, 0.2), 2.7, 0.15)}
    swirls = {"Beans": (S.make_bean(M), ring(26), 1.9)}
    beats = [
        {"id": "start", "camera": {"p": [0.10, 0.30, 1.25], "t": [0, 0.17, 0], "fov": 30, "fit": 0.8},
         "objects": {"Tin15kg": {"p": [0, 0, 0], "ry": -1.95, "s": 1}}},
        {"id": "label", "camera": {"p": [0.08, 0.26, 1.02], "t": [0, 0.165, 0], "fov": 30, "fit": 0.78},
         "objects": {"Tin15kg": {"p": [0, 0, 0], "ry": 0.38, "s": 1}}},
        {"id": "soya", "camera": {"p": [0.0, 0.40, 1.25], "t": [0, 0.12, 0], "fov": 32, "fit": 0.95},
         "objects": {"Tin15kg": {"p": [0, 0, 0], "ry": 0.15, "s": 1}, "Pods": {"s": 1}, "Beans": {"s": 1}}},
        {"id": "tins", "camera": {"p": [0.0, 0.30, 1.30], "t": [0, 0.15, 0], "fov": 30, "fit": 0.95},
         "objects": {"Tin15L": {"p": [-0.15, 0, 0.09], "ry": 0.30, "s": 1}, "Tin15kg": {"p": [0.15, 0, -0.06], "ry": -0.12, "s": 1}}},
        {"id": "tanker", "camera": {"p": [0.18, 0.30, 1.05], "t": [0, 0.09, 0], "fov": 30, "fit": 1.1},
         "objects": {"Tanker": {"p": [0, 0, 0], "ry": -0.55, "s": 1}}},
        {"id": "kitchen", "camera": {"p": [0.0, 0.60, 0.82], "t": [0.03, 0.12, -0.08], "fov": 32, "fit": 1.05},
         "objects": {"Kadhai": {"p": [0, 0, 0.08], "ry": 0.3, "s": 1}, "Tin15kg": {"p": [0.13, 0, -0.34], "ry": -0.25, "s": 1}}},
    ]
    inspect = [("tanker", ["Tanker"], [0.3, 0.25, 0.7], [0, 0.09, 0]), ("kadhai", ["Kadhai"], [0, 0.4, 0.45], [0, 0.04, 0]),
               ("pod", ["Pod"], [0.0, 0.06, 0.12], [0, 0.006, 0])]
    return objs, clusters, swirls, beats, {}, inspect


def mustard(M):
    objs = {
        "Tin15kg": B.make_tin("Tin15kg", B.TIN15KG_H, label("Label_Tin15kg", "tbc-mustard_tin.png"), M),
        "TadkaPan": S.make_tadka(M),
        "PickleJar": S.make_jar(M),
    }
    clusters = {"Plants": (S.make_plant(M), field(5, 7, 1.5, 1.0, 0.25, 3), 1.0, 0.08)}
    swirls = {"MSeeds": (S.make_mseed(M), ring(40, 0.16), 5.0)}
    beats = [
        {"id": "start", "camera": {"p": [0.0, 0.48, 1.35], "t": [0, 0.22, 0], "fov": 30, "fit": 0.9},
         "objects": {"Plants": {"s": 1}}},
        {"id": "field", "camera": {"p": [0.05, 0.64, 1.12], "t": [0, 0.24, 0], "fov": 32, "fit": 1.0},
         "objects": {"Plants": {"s": 1}}},
        {"id": "seeds", "camera": {"p": [0.02, 0.52, 0.78], "t": [0, 0.22, 0.1], "fov": 32, "fit": 0.8},
         "objects": {"Plants": {"s": 1}, "MSeeds": {"s": 1}}},
        {"id": "tin", "camera": {"p": [0.08, 0.26, 1.02], "t": [0, 0.165, 0], "fov": 30, "fit": 0.78},
         "objects": {"Tin15kg": {"p": [0, 0, 0], "ry": 0.38, "s": 1}}},
        {"id": "tadka", "camera": {"p": [0.03, 0.33, 0.42], "t": [-0.01, 0.015, 0.04], "fov": 32, "fit": 0.9},
         "objects": {"TadkaPan": {"p": [0, 0, 0.04], "ry": 0.5, "s": 1}}},
        {"id": "pickle", "camera": {"p": [0.0, 0.30, 0.85], "t": [0, 0.11, 0], "fov": 30, "fit": 0.75},
         "objects": {"PickleJar": {"p": [-0.08, 0, 0], "ry": 0, "s": 1}, "TadkaPan": {"p": [0.12, 0, 0.1], "ry": 2.4, "s": 1}}},
    ]
    inspect = [("plant", ["Plant"], [0.0, 0.3, 0.75], [0, 0.25, 0]), ("tadka", ["TadkaPan"], [0, 0.3, 0.3], [0.03, 0.01, 0]),
               ("jar", ["PickleJar"], [0.1, 0.2, 0.5], [0, 0.1, 0])]
    return objs, clusters, swirls, beats, {}, inspect


def palmolein(M):
    objs = {
        "Tin15kg": B.make_tin("Tin15kg", B.TIN15KG_H, label("Label_Tin15kg", "tbc-palmolein_tin.png"), M),
        "Bunch": S.make_bunch(M),
        "Kadhai": S.kadhai(M, "Kadhai", S.samosas),
    }
    swirls = {"Fruits": (S.make_fruit(M), ring(22, 0.24), 1.0)}
    beats = [
        {"id": "start", "camera": {"p": [0.10, 0.30, 1.25], "t": [0, 0.17, 0], "fov": 30, "fit": 0.8},
         "objects": {"Tin15kg": {"p": [0, 0, 0], "ry": -1.95, "s": 1}}},
        {"id": "tin", "camera": {"p": [0.08, 0.26, 1.02], "t": [0, 0.165, 0], "fov": 30, "fit": 0.78},
         "objects": {"Tin15kg": {"p": [0, 0, 0], "ry": 0.38, "s": 1}}},
        {"id": "bunch", "camera": {"p": [0.0, 0.34, 1.25], "t": [0, 0.15, 0], "fov": 30, "fit": 0.95},
         "objects": {"Bunch": {"p": [-0.17, 0, 0.1], "ry": 0.4, "s": 1}, "Tin15kg": {"p": [0.17, 0, -0.08], "ry": -0.2, "s": 1}}},
        {"id": "fruit", "camera": {"p": [0.0, 0.36, 0.95], "t": [0, 0.15, 0], "fov": 30, "fit": 0.8},
         "objects": {"Bunch": {"p": [0, 0, 0], "ry": 1.2, "s": 1}, "Fruits": {"s": 1}}},
        {"id": "kitchen", "camera": {"p": [0.0, 0.60, 0.82], "t": [0.03, 0.12, -0.08], "fov": 32, "fit": 1.05},
         "objects": {"Kadhai": {"p": [0, 0, 0.08], "ry": 0.3, "s": 1}, "Tin15kg": {"p": [0.13, 0, -0.34], "ry": -0.25, "s": 1}}},
    ]
    inspect = [("bunch", ["Bunch"], [0.2, 0.3, 0.7], [0, 0.15, 0]), ("kadhai", ["Kadhai"], [0, 0.4, 0.45], [0, 0.04, 0])]
    return objs, {}, swirls, beats, {}, inspect


def vanaspati(M):
    objs = {
        "Tin15kg": B.make_tin("Tin15kg", B.TIN15KG_H, label("Label_Tin15kg", "rass-vanaspati_tin-15kg.png"), M),
        "Jerry5L": None,
        "Pouch1L": None,
        "Katori": S.make_katori(M),
        "Thali": S.make_thali(M),
        "Kadhai": S.kadhai(M, "Kadhai", S.puris),
    }
    M["label_jerry"] = label("Label_Jerry5L", "rass-vanaspati_polycan.png", "jerry")
    M["label_pouch"] = label("Label_Pouch1L", "rass-vanaspati_pouch.png", "pouch")
    objs["Jerry5L"] = B.make_jerrycan(M)
    objs["Pouch1L"] = B.make_pouch(M)
    beats = [
        {"id": "start", "camera": {"p": [0.10, 0.30, 1.25], "t": [0, 0.17, 0], "fov": 30, "fit": 0.8},
         "objects": {"Tin15kg": {"p": [0, 0, 0], "ry": -1.95, "s": 1}}},
        {"id": "label", "camera": {"p": [0.08, 0.26, 1.02], "t": [0, 0.165, 0], "fov": 30, "fit": 0.78},
         "objects": {"Tin15kg": {"p": [0, 0, 0], "ry": 0.38, "s": 1}}},
        {"id": "katori", "camera": {"p": [0.03, 0.30, 0.46], "t": [-0.01, 0.03, 0.05], "fov": 32, "fit": 0.85},
         "objects": {"Katori": {"p": [0, 0, 0.05], "ry": 0.2, "s": 1}}},
        {"id": "packs", "camera": {"p": [-0.06, 0.24, 1.35], "t": [-0.03, 0.14, 0.03], "fov": 30, "fit": 1.3},
         "objects": {"Pouch1L": {"p": [-0.27, 0, 0.2], "ry": 0.30, "s": 1}, "Jerry5L": {"p": [-0.04, 0, 0.06], "ry": 0.2, "s": 1},
                     "Tin15kg": {"p": [0.25, 0, -0.1], "ry": 0.05, "s": 1}}},
        {"id": "sweets", "camera": {"p": [0.0, 0.34, 0.56], "t": [0.0, 0.05, 0.05], "fov": 32, "fit": 0.8},
         "objects": {"Thali": {"p": [0, 0, 0.05], "ry": 0.2, "s": 1}}},
        {"id": "kitchen", "camera": {"p": [0.0, 0.60, 0.82], "t": [0.03, 0.12, -0.08], "fov": 32, "fit": 1.05},
         "objects": {"Kadhai": {"p": [0, 0, 0.08], "ry": 0.3, "s": 1}, "Tin15kg": {"p": [0.13, 0, -0.34], "ry": -0.25, "s": 1}}},
    ]
    labels = {"Label_Tin15kg": {"uphaar": "/models/labels/uphaar-vanaspati_tin-15kg.webp"}}
    inspect = [("katori", ["Katori"], [0.1, 0.25, 0.35], [0.04, 0.03, 0]), ("thali", ["Thali"], [0, 0.3, 0.4], [0, 0.04, 0]),
               ("polycan", ["Jerry5L"], [0.25, 0.25, 0.75], [0, 0.15, 0])]
    return objs, {}, {}, beats, labels, inspect


STAGES = {"soyabean": "#C9B07A", "mustard": "#1F2A12", "palmolein": "#3A1512", "vanaspati": "#B7C59C"}
# The lights are tuned for a dark stage (cottonseed); light stages take less, or they burn out.
# The web scene reads the same number from the story JSON.
EXPOSURE = {"soyabean": 0.45, "mustard": 1.0, "palmolein": 1.0, "vanaspati": 0.3}
SLUGS = {"soyabean": "soyabean-oil", "mustard": "mustard-oil", "palmolein": "palmolein", "vanaspati": "vanaspati"}


# ---------------------------------------------------------------- run
def full_states(beats, names, groups):
    """Every object gets an explicit state in every beat (hidden = scale 0 below the floor)."""
    out = []
    for b in beats:
        objs = {}
        for name in names:
            st = dict(B.HIDE)
            st.update(b["objects"].get(name, {}))
            if name in groups and st["s"]:
                st["p"] = [0, 0, 0]
            objs[name] = st
        out.append({"id": b["id"], "camera": b["camera"], "objects": objs})
    return out


def instances(base, spots, prefix, k, tilt=None):
    out = []
    for i, sp in enumerate(spots):
        o = B.link(bpy.data.objects.new("%s_%d" % (prefix, i), base.data))
        if tilt is not None:
            x, y, z, ry, s = sp
            o.rotation_euler = (tilt * math.sin(i), 0.8 * tilt * math.cos(i * 2), ry)
            o.scale = (s * k,) * 3
        else:
            x, y, z, r = sp
            o.rotation_euler = (r, r * 0.7, r * 1.3)
            o.scale = (k,) * 3
        o.location = B.g2b([x, y, z])
        out.append(o)
    return out


def place(objs, groups, beat):
    for name, st in beat["objects"].items():
        if name in groups:
            for o in groups[name]:
                o.hide_render = st["s"] == 0
            continue
        o = objs[name]
        o.hide_render = st["s"] == 0
        o.location = B.g2b(st["p"])
        o.rotation_euler = (0, 0, st["ry"])
        o.scale = (max(st["s"], 1e-4),) * 3


def main():
    sc = B.reset()
    M = materials()
    objs, clusters, swirls, beats, labels, inspect = globals()[PRODUCT](M)
    names = list(objs) + list(clusters) + list(swirls)
    story = {
        "product": SLUGS[PRODUCT],
        "stage": STAGES[PRODUCT],
        "exposure": EXPOSURE[PRODUCT],
        "model": "/models/%s.glb" % PRODUCT,
        "labels": labels,
        "packs": list(objs),
        "clusters": {n: {"node": base.name, "spots": spots, "scale": k, "tilt": tilt} for n, (base, spots, k, tilt) in clusters.items()},
        "swirls": {n: {"node": base.name, "spots": spots, "scale": k} for n, (base, spots, k) in swirls.items()},
        "beats": full_states(beats, names, set(clusters) | set(swirls)),
    }
    with open(STORY_JSON, "w") as fh:
        json.dump(story, fh, indent=1)
    print("STORY", STORY_JSON)
    bases = [c[0] for c in clusters.values()] + [s[0] for s in swirls.values()]

    if ALL or "--export" in FLAGS:
        for o in bpy.context.scene.objects:
            o.select_set(False)
        for o in list(objs.values()) + bases:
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

    groups = {}
    for n, (base, spots, k, tilt) in clusters.items():
        groups[n] = instances(base, spots, n, k, tilt)
    for n, (base, spots, k) in swirls.items():
        groups[n] = instances(base, spots, n, k)
    for o in bases:
        o.hide_render = True

    if ALL or "--inspect" in FLAGS:
        B.stage(sc, "#3A3A38")
        for key, show, cp, ct in inspect:
            for o in list(objs.values()) + bases:
                o.hide_render = o.name not in show
                o.location = (0, 0, 0)
                o.rotation_euler = (0, 0, 0.4)
                o.scale = (1, 1, 1)
            for g in groups.values():
                for o in g:
                    o.hide_render = True
            B.camera_for(sc, {"p": cp, "t": ct, "fov": 32}, 1.0)
            B.render(sc, os.path.join(RENDERS, "inspect-%s.png" % key), 700, 700)
        for o in bases:
            o.hide_render = True
        for o in list(sc.objects):
            if o.type == "LIGHT" or o.name == "Floor":
                bpy.data.objects.remove(o)

    if ALL or "--posters" in FLAGS:
        B.stage(sc, STAGES[PRODUCT])
        for o in sc.objects:
            if o.type == "LIGHT":
                o.data.energy *= EXPOSURE[PRODUCT]
        only = [int(f.split("=")[1]) for f in FLAGS if f.startswith("--beat=")]
        sizes = (("portrait", (720, 1560)), ("landscape", (1600, 1000)))
        if "--draft" in FLAGS:
            sizes = (("portrait", (360, 780)), ("landscape", (800, 500)))
        for i, beat in enumerate(story["beats"]):
            if i == 0 or (only and i not in only):
                continue
            place(objs, groups, beat)
            for tag, (w, h) in sizes:
                B.camera_for(sc, beat["camera"], w / h)
                B.render(sc, os.path.join(RENDERS, "beat-%d-%s-%s.png" % (i, beat["id"], tag)), w, h)

    if ALL:
        bpy.ops.file.make_paths_relative()
        bpy.ops.wm.save_as_mainfile(filepath=BLEND, compress=True)
        print("SAVED", BLEND)


main()
