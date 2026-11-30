# Builds a 3D toy-style chef, pepperoni and dough in Blender and renders them to PNG
# frames (transparent background, soft floor shadow, brown outline like the rest of
# the game). Run through scripts/blender.ts (npm run blender-lab), not by hand:
#
#   blender -b --factory-startup -P scripts/blender/chef3d.py -- <out_dir> [quick]
#
# Everything is made from simple rounded shapes, so it's all in this file; there is
# no .blend to keep. Change a number, run again, new pictures.
import math
import os
import sys

import bmesh
import bpy
from mathutils import Euler, Vector

argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
OUT = os.path.abspath(argv[0] if argv else "renders")
QUICK = "quick" in argv
os.makedirs(OUT, exist_ok=True)

OUTLINE = (0x4A / 255, 0x2C / 255, 0x1D / 255)


def srgb(h):
    """'#rrggbb' -> linear RGBA (Blender works in linear colour)."""
    h = h.lstrip("#")
    c = [int(h[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return (*lin, 1.0)


# ---------------------------------------------------------------- scene setup
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.samples = 16 if QUICK else 64
    sc.cycles.use_denoising = True
    sc.render.film_transparent = True
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"
    # "Standard" keeps the bright toy colours (the filmic default washes them out).
    sc.view_settings.view_transform = "Standard"
    # Use the graphics card if there is a usable one, otherwise the processor.
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        for kind in ("CUDA", "OPTIX", "HIP", "ONEAPI", "METAL"):
            try:
                prefs.compute_device_type = kind
                prefs.get_devices()
                gpus = [d for d in prefs.devices if d.type != "CPU"]
                if gpus:
                    for d in prefs.devices:
                        d.use = True
                    sc.cycles.device = "GPU"
                    print("render device:", kind)
                    break
            except Exception:
                continue
    except Exception:
        pass
    world = bpy.data.worlds.new("World")
    sc.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = srgb("#fff0dc")
    bg.inputs["Strength"].default_value = 0.35
    return sc


def material(name, color, rough=0.45, sss=0.0, coat=0.0, emission=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = srgb(color)
    p.inputs["Roughness"].default_value = rough
    for key, val in (("Subsurface Weight", sss), ("Coat Weight", coat)):
        if key in p.inputs:
            p.inputs[key].default_value = val
    if sss and "Subsurface Radius" in p.inputs:
        p.inputs["Subsurface Radius"].default_value = (0.08, 0.03, 0.02)
    if emission:
        p.inputs["Emission Color"].default_value = srgb(color)
        p.inputs["Emission Strength"].default_value = emission
    return m


def link(obj, coll):
    coll.objects.link(obj)
    return obj


def smooth(me):
    for poly in me.polygons:
        poly.use_smooth = True


def sphere(name, loc, scale, mat, coll, parent=None, rot=(0, 0, 0)):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=24, radius=1.0)
    bm.to_mesh(me)
    bm.free()
    smooth(me)
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    link(ob, coll)
    place(ob, loc, parent)
    ob.scale = scale
    ob.rotation_euler = rot
    return ob


def cylinder(name, loc, r, depth, mat, coll, parent=None, rot=(0, 0, 0), r2=None, bevel=0.02):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=64, radius1=r, radius2=r if r2 is None else r2, depth=depth)
    bm.to_mesh(me)
    bm.free()
    smooth(me)
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    link(ob, coll)
    place(ob, loc, parent)
    ob.rotation_euler = rot
    if bevel:
        mod = ob.modifiers.new("bevel", "BEVEL")
        mod.width = bevel
        mod.segments = 4
        mod.harden_normals = False
        ob.modifiers.new("smooth", "WEIGHTED_NORMAL")
    return ob


def torus(name, loc, major, minor, mat, coll, parent=None, rot=(0, 0, 0), scale=(1, 1, 1)):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    U, V = 64, 20
    verts = []
    for i in range(U):
        a = 2 * math.pi * i / U
        row = []
        for j in range(V):
            b = 2 * math.pi * j / V
            x = (major + minor * math.cos(b)) * math.cos(a)
            y = (major + minor * math.cos(b)) * math.sin(a)
            z = minor * math.sin(b)
            row.append(bm.verts.new((x, y, z)))
        verts.append(row)
    for i in range(U):
        for j in range(V):
            bm.faces.new((verts[i][j], verts[(i + 1) % U][j], verts[(i + 1) % U][(j + 1) % V], verts[i][(j + 1) % V]))
    bm.to_mesh(me)
    bm.free()
    smooth(me)
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    link(ob, coll)
    place(ob, loc, parent)
    ob.rotation_euler = rot
    ob.scale = scale
    return ob


def tube(name, points, radius, mat, coll, parent=None):
    """A soft rounded line through points (brows, smile, closed eyes)."""
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = radius
    cu.bevel_resolution = 6
    cu.use_fill_caps = True
    sp = cu.splines.new("POLY")
    sp.points.add(len(points) - 1)
    pw = world_of(parent)
    for p, xyz in zip(sp.points, points):
        p.co = (xyz[0] - pw.x, xyz[1] - pw.y, xyz[2] - pw.z, 1)
    cu.materials.append(mat)
    ob = bpy.data.objects.new(name, cu)
    link(ob, coll)
    ob.parent = parent
    return ob


def empty(name, loc, coll, parent=None):
    ob = bpy.data.objects.new(name, None)
    link(ob, coll)
    place(ob, loc, parent)
    return ob


def world_of(parent):
    """World position of a (not yet rotated) parent chain."""
    v = Vector((0, 0, 0))
    while parent is not None:
        v += Vector(parent.location)
        parent = parent.parent
    return v


def place(ob, loc, parent):
    """Put an object at a WORLD position, attached to parent (parents are unrotated while building)."""
    ob.parent = parent
    ob.location = Vector(loc) - world_of(parent)


def lights(sc, target_z):
    def area(name, loc, energy, size, color="#ffffff"):
        ld = bpy.data.lights.new(name, "AREA")
        ld.energy = energy
        ld.size = size
        ld.color = srgb(color)[:3]
        ob = bpy.data.objects.new(name, ld)
        sc.collection.objects.link(ob)
        ob.location = loc
        d = Vector((0, 0, target_z)) - Vector(loc)
        ob.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()

    area("key", (-3.5, -5, 5.5), 520, 4, "#fff4e6")  # big soft light from front-left, above
    area("fill", (4.5, -4, 2.5), 150, 5, "#e6f0ff")  # softer cool light from the right
    area("rim", (1.5, 5, 4), 380, 3, "#fff0e0")  # from behind: bright edge on the outline


def outline(sc, coll):
    """Brown ink outline around the character (matches the game's drawn style)."""
    sc.render.use_freestyle = True
    sc.render.line_thickness_mode = "ABSOLUTE"
    vl = sc.view_layers[0]
    vl.use_freestyle = True
    fs = vl.freestyle_settings
    ls = fs.linesets[0] if len(fs.linesets) else fs.linesets.new("ink")
    ls.select_by_visibility = True
    ls.select_by_edge_types = True
    ls.select_silhouette = True
    ls.select_border = True
    ls.select_crease = False
    ls.select_by_collection = True
    ls.collection = coll
    if ls.linestyle is None:
        ls.linestyle = bpy.data.linestyles.new("ink")
    ls.linestyle.color = OUTLINE
    ls.linestyle.thickness = 3.2
    ls.linestyle.alpha = 0.95


def shadow_catcher(sc, size=6):
    me = bpy.data.meshes.new("floor")
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=size)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new("floor", me)
    sc.collection.objects.link(ob)
    ob.is_shadow_catcher = True
    return ob


def camera(sc, loc, rot, ortho, res):
    cd = bpy.data.cameras.new("cam")
    cd.type = "ORTHO"
    cd.ortho_scale = ortho
    ob = bpy.data.objects.new("cam", cd)
    sc.collection.objects.link(ob)
    ob.location = loc
    ob.rotation_euler = rot
    sc.camera = ob
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.resolution_percentage = 100


def render(sc, path):
    sc.render.filepath = path
    try:
        bpy.ops.render.render(write_still=True)
    except RuntimeError as err:
        if sc.cycles.device != "GPU":
            raise
        # The graphics card couldn't run the renderer: fall back to the processor (slower).
        print("GPU render failed, using CPU:", err, flush=True)
        sc.cycles.device = "CPU"
        bpy.ops.render.render(write_still=True)
    print("rendered", os.path.basename(path), flush=True)


# ---------------------------------------------------------------- the chef
HEAD_C = Vector((0, 0, 1.38))
HEAD_R = 0.36
BODY_C = Vector((0, 0, 0.72))
BODY_S = (0.36, 0.30, 0.40)


def on_head(x, z, out=0.0):
    """A point on the front of the head sphere (plus `out` further forward)."""
    dz = z - HEAD_C.z
    y = -math.sqrt(max(0.0, (HEAD_R + out) ** 2 - x * x - dz * dz))
    return (x, y, z)


def on_body(x, z, out=0.0):
    a, b, c = BODY_S
    k = 1 - (x / a) ** 2 - ((z - BODY_C.z) / c) ** 2
    return (x, -(b + out) * math.sqrt(max(0.0, k)), z)


def arc(cx, cz, w, h, n=14, out=0.012, curve_up=True):
    pts = []
    for i in range(n):
        t = i / (n - 1)
        x = cx - w / 2 + w * t
        z = cz + (h * (1 - (2 * t - 1) ** 2)) * (1 if curve_up else -1)
        pts.append(on_head(x, z, out))
    return pts


def hair_cap(head, mat, coll):
    """Hair: a shell a bit bigger than the head, cut by a tilted plane so it sits high
    at the forehead and low at the back, with a wavy fringe edge."""
    me = bpy.data.meshes.new("hair")
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=32, radius=HEAD_R * 1.05)
    for v in bm.verts:  # wavy edge: little bumps along the front
        a = math.atan2(v.co.x, -v.co.y)
        v.co.z += 0.012 * math.sin(a * 9) * max(0, -v.co.y / HEAD_R)
    n = Vector((0, 0.5, 1)).normalized()
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, -0.02), plane_no=n, clear_inner=True)
    bm.to_mesh(me)
    bm.free()
    smooth(me)
    me.materials.append(mat)
    ob = bpy.data.objects.new("hair", me)
    link(ob, coll)
    place(ob, HEAD_C, head)
    sol = ob.modifiers.new("thick", "SOLIDIFY")
    sol.thickness = 0.03
    sol.offset = -1
    return ob


def build_chef(sc):
    coll = bpy.data.collections.new("Chef")
    sc.collection.children.link(coll)
    M = {
        "skin": material("skin", "#ffcfa8", 0.5, sss=0.25),
        "coat": material("coat", "#f7f8fb", 0.55),
        "red": material("red", "#e8392c", 0.4, coat=0.2),
        "hair": material("hair", "#6a3820", 0.5),
        "pants": material("pants", "#5a3a2a", 0.6),
        "shoe": material("shoe", "#8a4f2c", 0.3, coat=0.4),
        "eye": material("eye", "#3a1d10", 0.08, coat=1.0),
        "spark": material("spark", "#ffffff", 0.2, emission=3.0),
        "button": material("button", "#e08a45", 0.25, coat=0.6),
        "blush": material("blush", "#ff8f86", 0.6, sss=0.2),
        "mouth": material("mouth", "#7a1f1a", 0.4),
        "line": material("line", "#4a2214", 0.5),
        "hat": material("hat", "#fbfbfd", 0.6),
    }
    root = empty("root", (0, 0, 0), coll)
    body = empty("body", (0, 0, 0), coll, root)  # squash & stretch from the feet

    for s in (-1, 1):
        sphere(f"leg{s}", (s * 0.13, 0, 0.2), (0.11, 0.11, 0.14), M["pants"], coll, body)
        sphere(f"shoe{s}", (s * 0.14, -0.05, 0.07), (0.125, 0.17, 0.075), M["shoe"], coll, body)

    sphere("coat", BODY_C, BODY_S, M["coat"], coll, body)
    sphere("apron", (0, -0.1, 0.52), (0.33, 0.2, 0.22), M["red"], coll, body)
    pocket = cylinder("pocket", on_body(0, 0.5, 0.005), 0.07, 0.02, M["red"], coll, body, rot=(math.pi / 2, 0, 0), bevel=0.008)
    pocket.scale = (1.2, 0.8, 1)
    for x, z in ((-0.09, 0.95), (0.09, 0.95), (-0.09, 0.84), (0.09, 0.84)):
        sphere("button", on_body(x, z, 0.0), (0.028, 0.02, 0.028), M["button"], coll, body)

    # neckerchief
    torus("scarf", (0, 0, 1.06), 0.17, 0.05, M["red"], coll, body, scale=(1, 0.9, 0.8))
    sphere("knot", (0, -0.2, 1.03), (0.055, 0.04, 0.05), M["red"], coll, body)
    for s in (-1, 1):
        c = cylinder(f"tail{s}", (s * 0.05, -0.22, 0.95), 0.05, 0.12, M["red"], coll, body, rot=(0.25, -s * 0.5, 0), r2=0.005, bevel=0)
        c.scale = (1, 0.45, 1)

    # arms: shoulder -> upper arm -> elbow -> forearm, cuff, hand
    arms = {}
    for s in (-1, 1):
        sh = empty(f"shoulder{s}", (s * 0.31, 0, 0.98), coll, body)
        sphere(f"upper{s}", (s * 0.31, 0, 0.86), (0.09, 0.09, 0.15), M["coat"], coll, sh)
        el = empty(f"elbow{s}", (s * 0.31, 0, 0.74), coll, sh)
        sphere(f"fore{s}", (s * 0.31, 0, 0.66), (0.085, 0.085, 0.12), M["coat"], coll, el)
        torus(f"cuff{s}", (s * 0.31, 0, 0.56), 0.075, 0.032, M["coat"], coll, el)
        sphere(f"hand{s}", (s * 0.31, 0, 0.48), (0.085, 0.08, 0.09), M["skin"], coll, el)
        sphere(f"thumb{s}", (s * 0.31 - s * 0.06, -0.05, 0.5), (0.035, 0.035, 0.05), M["skin"], coll, el)
        arms[s] = (sh, el)

    # head (turns at the neck)
    head = empty("head", (0, 0, 1.06), coll, body)
    sphere("face", HEAD_C, (HEAD_R,) * 3, M["skin"], coll, head)
    for s in (-1, 1):
        sphere(f"ear{s}", (s * 0.35, 0.02, 1.36), (0.065, 0.05, 0.08), M["skin"], coll, head)
    hair_cap(head, M["hair"], coll)
    sphere("nose", on_head(0, 1.31, 0.0), (0.045, 0.04, 0.04), M["skin"], coll, head)

    eyes, sparks, happy, shut = [], [], [], []
    for s in (-1, 1):
        x = s * 0.13
        e = sphere(f"eye{s}", on_head(x, 1.38, -0.012), (0.07, 0.035, 0.085), M["eye"], coll, head, rot=(0, 0, -s * 0.38))
        eyes.append(e)
        sparks.append(sphere(f"spark{s}", on_head(x - 0.025, 1.41, 0.018), (0.02, 0.01, 0.02), M["spark"], coll, head))
        sparks.append(sphere(f"spark2{s}", on_head(x + 0.022, 1.355, 0.018), (0.01, 0.006, 0.01), M["spark"], coll, head))
        happy.append(tube(f"happy{s}", arc(x, 1.37, 0.12, 0.04, curve_up=True), 0.013, M["line"], coll, head))
        shut.append(tube(f"shut{s}", arc(x, 1.38, 0.12, 0.03, curve_up=False), 0.013, M["line"], coll, head))
        tube(f"brow{s}", arc(x, 1.49, 0.11, 0.015), 0.012, M["hair"], coll, head)
        sphere(f"blush{s}", on_head(s * 0.22, 1.28, -0.01), (0.06, 0.02, 0.04), M["blush"], coll, head, rot=(0, 0, -s * 0.6))
    smile = tube("smile", arc(0, 1.215, 0.13, 0.03, curve_up=False), 0.012, M["mouth"], coll, head)
    mouth = sphere("mouth", on_head(0, 1.215, -0.02), (0.065, 0.03, 0.05), M["mouth"], coll, head)

    # hat (turns at its band, a beat after the head)
    hat = empty("hat", (0, 0, 1.64), coll, head)
    cylinder("band", (0, 0, 1.7), 0.3, 0.14, M["hat"], coll, hat, bevel=0.03)
    for loc, r in (((0, 0, 1.93), 0.26), ((-0.2, 0, 1.86), 0.2), ((0.2, 0, 1.86), 0.2), ((-0.1, -0.08, 2.0), 0.18), ((0.12, -0.06, 2.01), 0.18)):
        sphere("puff", loc, (r, r * 0.95, r * 0.9), M["hat"], coll, hat)

    return {
        "coll": coll,
        "root": root,
        "body": body,
        "head": head,
        "hat": hat,
        "arms": arms,
        "eyes": eyes,
        "sparks": sparks,
        "happy": happy,
        "shut": shut,
        "smile": smile,
        "mouth": mouth,
    }


REST_UP = 0.22  # arms hang slightly out
REST_EL = -0.15  # elbows a little bent


def pose(c, *, jump=0.0, squash=1.0, lean=0.0, head=0.0, hat=0.0, arm_l=(REST_UP, REST_EL), arm_r=(-REST_UP, -REST_EL),
         eyes="open", blink=1.0, mouth=0.0, nod=0.0):
    """Sets the chef's pose. Angles in radians; arm angles = (shoulder, elbow), turning in the picture plane."""
    c["root"].location.z = jump
    c["root"].rotation_euler = Euler((0, lean, -0.22))  # turned a little, so he reads as 3D
    c["body"].scale = (1 / math.sqrt(squash), 1 / math.sqrt(squash), squash)
    c["head"].rotation_euler = Euler((nod, -head, 0))
    c["hat"].rotation_euler = Euler((0, -hat, 0))
    (sl, el), (sr, er) = arm_l, arm_r
    c["arms"][-1][0].rotation_euler = Euler((0, sl, 0))
    c["arms"][-1][1].rotation_euler = Euler((0, el, 0))
    c["arms"][1][0].rotation_euler = Euler((0, sr, 0))
    c["arms"][1][1].rotation_euler = Euler((0, er, 0))
    for e in c["eyes"]:
        e.hide_render = eyes != "open"
        e.scale.z = 0.085 * max(0.08, blink)
    for sp in c["sparks"]:
        sp.hide_render = eyes != "open" or blink < 0.5
    for h in c["happy"]:
        h.hide_render = eyes != "happy"
    for h in c["shut"]:
        h.hide_render = eyes != "shut"
    c["smile"].hide_render = mouth > 0.08
    c["mouth"].hide_render = mouth <= 0.08
    c["mouth"].scale = (0.065 * (0.8 + 0.2 * mouth), 0.03, 0.05 * max(0.15, mouth))


def ease(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


def bounce(t):
    """0 -> 1 with a little overshoot (like a spring)."""
    t = max(0.0, min(1.0, t))
    return 1 - math.cos(t * math.pi * 2.2) * math.exp(-5 * t) if t > 0 else 0.0


def chef_frames(sc, c):
    frames = {}
    # Idle loop: 24 frames at 12 per second = 2 seconds. Breathing, sway, one blink.
    idle = []
    for i in range(24):
        t = i / 24
        br = math.sin(2 * math.pi * t)
        sw = math.sin(2 * math.pi * t + 0.8)
        blink = 0.1 if i in (16,) else (0.5 if i in (15, 17) else 1.0)
        idle.append(dict(squash=1 + 0.018 * br, head=0.05 * sw, hat=-0.04 * math.sin(2 * math.pi * t + 0.2),
                         arm_l=(REST_UP + 0.04 * sw, REST_EL - 0.04 * br), arm_r=(-REST_UP + 0.04 * sw, -REST_EL + 0.04 * br), blink=blink))
    frames["idle"] = idle
    # Wave: 30 frames at 24 per second.
    wave = []
    for i in range(30):
        t = i / 24
        up = bounce(t / 0.3) * (1 - ease((t - 1.0) / 0.25))
        wag = math.sin((t - 0.2) * 2 * math.pi * 2.6) * min(1, max(0, (t - 0.15) / 0.15)) * (1 - ease((t - 0.95) / 0.2))
        wave.append(dict(arm_r=(-REST_UP - 1.9 * up, -REST_EL - (0.35 + 0.45 * wag) * up), head=0.08 * up, hat=-0.05 * wag * up))
    frames["wave"] = wave
    # Cheer: crouch, jump with arms up, land with a squish, settle. 30 frames at 24/s.
    cheer = []
    for i in range(30):
        t = i / 24
        crouch = math.sin(min(1, t / 0.15) * math.pi / 2) if t < 0.15 else max(0, 1 - (t - 0.15) / 0.06)
        air = max(0.0, math.sin(math.pi * (t - 0.17) / 0.46)) if 0.17 <= t <= 0.63 else 0.0
        land = math.sin(math.pi * (t - 0.63) / 0.2) if 0.63 <= t <= 0.83 else 0.0
        arms = bounce((t - 0.12) / 0.35) * (1 - ease((t - 0.95) / 0.3))
        sq = 1 - 0.1 * crouch + 0.06 * air - 0.09 * land
        cheer.append(dict(jump=0.28 * air, squash=sq, arm_l=(REST_UP + 1.75 * arms, REST_EL + 0.7 * arms), arm_r=(-REST_UP - 1.75 * arms, -REST_EL - 0.7 * arms),
                          eyes="happy" if 0.08 < t < 1.1 else "open", mouth=0.9 if 0.08 < t < 1.1 else 0.0, hat=0.12 * math.sin(t * 14) * math.exp(-2 * t), head=0.04 * math.sin(t * 9)))
    frames["cheer"] = cheer
    # Talking mouth shapes (the game picks among them while the voice plays).
    frames["talk"] = [dict(mouth=m, nod=0.02 * m) for m in (0.0, 0.35, 0.65, 1.0, 0.5, 0.8)]
    frames["sleep"] = [dict(eyes="shut", head=0.2, hat=0.12, mouth=0.3, arm_l=(0.08, -0.1), arm_r=(-0.08, 0.1))]
    if QUICK:
        frames = {k: v[:: max(1, len(v) // 3)] for k, v in frames.items()}
    for name, seq in frames.items():
        for i, p in enumerate(seq):
            pose(c, **p)
            render(sc, os.path.join(OUT, f"chef-{name}-{i:02d}.png"))


# Camera: shows 2.8 units of height, centred 1.28 up, so the hat stays in view when he jumps.
CAM_H = 2.8
CAM_Z = 1.28


def chef_scene():
    sc = reset()
    c = build_chef(sc)
    lights(sc, 1.0)
    outline(sc, c["coll"])
    # Looking straight at him from the front (slightly from above). Feet sit 6% above the bottom edge.
    camera(sc, (0, -10, CAM_Z + 10 * math.tan(0.06)), (math.pi / 2 - 0.06, 0, 0), CAM_H, (480, 576))
    pose(c)
    chef_frames(sc, c)


# ---------------------------------------------------------------- food
def food_scene():
    sc = reset()
    coll = bpy.data.collections.new("Food")
    sc.collection.children.link(coll)
    lights(sc, 0.0)
    outline(sc, coll)
    bits = bpy.data.collections.new("NoInk")  # small specks: no outline
    sc.collection.children.link(bits)
    # Pepperoni: a thick glossy slice with darker spots and fat speckles.
    pep = material("pep", "#d93a2b", 0.3, coat=0.5)
    nodes = pep.node_tree.nodes
    noise = nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 9
    ramp = nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.55
    ramp.color_ramp.elements[0].color = srgb("#d23526")
    ramp.color_ramp.elements[1].position = 0.7
    ramp.color_ramp.elements[1].color = srgb("#8e1a12")
    pep.node_tree.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    pep.node_tree.links.new(ramp.outputs["Color"], nodes["Principled BSDF"].inputs["Base Color"])
    cylinder("pepperoni", (0, 0, 0.06), 0.5, 0.12, pep, coll, bevel=0.05)
    fat = material("fat", "#f07a68", 0.4)
    for x, y, r in ((-0.2, 0.12, 0.05), (0.18, -0.15, 0.06), (0.1, 0.25, 0.04), (-0.12, -0.22, 0.035), (0.28, 0.08, 0.03)):
        sphere("fat", (x, y, 0.112), (r, r, 0.012), fat, bits)
    camera(sc, (0, -6 * math.sin(0.35), 6 * math.cos(0.35)), (0.35, 0, 0), 1.25, (220, 220))
    render(sc, os.path.join(OUT, "pepperoni.png"))

    # Dough: a puffy crust ring around a flat, slightly bumpy middle with flour dust.
    sc = reset()
    coll = bpy.data.collections.new("Food")
    sc.collection.children.link(coll)
    lights(sc, 0.0)
    outline(sc, coll)
    bits = bpy.data.collections.new("NoInk")  # small specks: no outline
    sc.collection.children.link(bits)
    dough = material("dough", "#ffe0a8", 0.7, sss=0.15)
    nodes = dough.node_tree.nodes
    tex = nodes.new("ShaderNodeTexNoise")
    tex.inputs["Scale"].default_value = 6
    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.25
    dough.node_tree.links.new(tex.outputs["Fac"], bump.inputs["Height"])
    dough.node_tree.links.new(bump.outputs["Normal"], nodes["Principled BSDF"].inputs["Normal"])
    crust = material("crust", "#f0b060", 0.55, sss=0.15)
    cylinder("middle", (0, 0, 0.05), 1.42, 0.08, dough, coll, bevel=0.03)
    torus("crust", (0, 0, 0.12), 1.38, 0.21, crust, coll, scale=(1, 1, 0.85))
    flour = material("flour", "#fffaf0", 0.9)
    for i in range(30):
        a = i * 2.399
        rr = 0.25 + (i * 0.37) % 1.0
        sphere("flour", (math.cos(a) * rr, math.sin(a) * rr, 0.093), (0.022, 0.022, 0.004), flour, bits)
    camera(sc, (0, -8 * math.sin(0.3), 8 * math.cos(0.3)), (0.3, 0, 0), 3.55, (640, 640))
    render(sc, os.path.join(OUT, "dough-flat.png"))


what = [a for a in argv[1:] if a in ("chef", "food")] or ["chef", "food"]
if "food" in what:
    food_scene()
if "chef" in what:
    chef_scene()
print("ALL DONE", flush=True)
