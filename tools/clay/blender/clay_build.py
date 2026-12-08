# 클레이 아이콘 빌더 (Blender 파이썬). 토큰(clay-tokens.json) + 아이콘 정의(JSON) -> 모델 -> 정지 PNG, 움직임 프레임.
# 두 가지로 쓴다.
#  1) Blender MCP: execute_blender_code 에서 exec(open(이 파일).read()) 한 뒤 build_icon(...), render_still(...) 호출
#  2) 헤드리스: Blender -b --python clay_build.py -- --tokens t.json --preset personal --finish clay|gloss --icons a.json b.json --out dir [--anim bounce]
# 도형: sphere, capsule, roundbox, cylinder, torus, glyph(한글 글자), puffy(외곽선을 베개처럼 부풀림, 꼭짓점 색 그라데이션).
# 결(finish): clay 는 무광 클레이, gloss 는 매끈한 소프트 플라스틱, glass 는 반투명 유리(투과, 굴절 IOR 1.45, 테두리 무지개빛). 재질, 조명, 카메라, 모서리는 토큰(presets[프리셋][결])이 정하고 이 파일은 읽기만 한다.
# 좌표: x 오른쪽, y 깊이(카메라 쪽이 -y), z 위. 크기 단위는 임의이고 빌더가 높이·너비 중 긴 쪽을 2.0 으로 맞춘다.
import bpy, bmesh, math, json, os, sys, time
from mathutils import Vector

TARGET = 2.0  # 아이콘이 차지하는 긴 변의 월드 크기
ROOT = os.environ.get("CLAY_ROOT") or (os.path.abspath(os.path.join(os.path.dirname(__file__), "../../..")) if "__file__" in globals() else os.getcwd())  # glyph 글꼴(node_modules/pretendard)을 찾는 레포 루트
PRETENDARD = {900: "Black", 800: "ExtraBold", 700: "Bold", 600: "SemiBold", 500: "Medium", 400: "Regular"}


def hex_lin(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [(v / 12.92) if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c]


def clear_scene():
    for ob in list(bpy.data.objects):
        bpy.data.objects.remove(ob, do_unlink=True)
    for coll in (bpy.data.meshes, bpy.data.materials, bpy.data.lights, bpy.data.cameras, bpy.data.curves):
        for d in list(coll):
            coll.remove(d)
    for a in list(bpy.data.actions):
        bpy.data.actions.remove(a)


def make_material(name, hexcol, mt, accent=None):
    """accent 가 주어지면 포인트 재질(금속, 코팅, 무지개빛)을 얹는다. 클레이 결의 accent 는 기본 재질과 같다."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*hex_lin(hexcol), 1)
    b.inputs["Roughness"].default_value = mt["roughness"]
    for k, v in (("Specular IOR Level", mt["specular"]), ("Sheen Weight", mt["sheen"]), ("Sheen Roughness", 0.5),
                 ("Subsurface Weight", mt["subsurface"]), ("Subsurface Scale", 0.05)):
        if k in b.inputs:
            b.inputs[k].default_value = v
    # 소프트 글로시: 겉면 코팅. 클레이는 0 이라 건너뛴다
    for k, v in (("Coat Weight", mt.get("coat", 0)), ("Coat Roughness", 0.1)):
        if k in b.inputs:
            b.inputs[k].default_value = v
    if mt.get("transmission", 0) > 0:
        make_glass(m, b, mt)
    if accent and (accent["metallic"] > 0 or accent["coat"] > 0):
        for k, v in (("Transmission Weight", 0), ("Metallic", accent["metallic"]), ("Roughness", accent["roughness"]), ("Coat Weight", accent["coat"]),
                     ("Thin Film Thickness", 380 * accent["iridescence"]) if accent["iridescence"] > 0 else ("Coat Roughness", 0.1)):
            if k in b.inputs:
                b.inputs[k].default_value = v
    if mt["bump"] > 0:
        co = nt.nodes.new("ShaderNodeTexCoord")
        no = nt.nodes.new("ShaderNodeTexNoise")
        no.inputs["Scale"].default_value = 60
        no.inputs["Detail"].default_value = 6
        bn = nt.nodes.new("ShaderNodeBump")
        bn.inputs["Strength"].default_value = mt["bump"]
        bn.inputs["Distance"].default_value = 0.02
        nt.links.new(co.outputs["Object"], no.inputs["Vector"])
        nt.links.new(no.outputs["Fac"], bn.inputs["Height"])
        nt.links.new(bn.outputs["Normal"], b.inputs["Normal"])
    return m


def make_glass(m, b, mt):
    """글래스 결: Principled 의 투과 + 굴절률 1.45 + 낮은 거칠기. 은은한 무지개빛은 박막 간섭(Thin Film)으로,
    그 입력이 없는 Blender 면 테두리(Layer Weight Fresnel)에 무지개 램프를 방출로 얹어 흉내 낸다."""
    nt = m.node_tree
    for k, v in (("Transmission Weight", mt["transmission"]), ("IOR", mt["ior"]), ("Roughness", mt["roughness"]), ("Coat Weight", 0.2), ("Coat Roughness", 0.05)):
        if k in b.inputs:
            b.inputs[k].default_value = v
    for k, v in (("blend_method", "BLEND"), ("use_screen_refraction", True), ("surface_render_method", "DITHERED")):
        try:
            setattr(m, k, v)
        except Exception:
            pass
    iri = mt.get("iridescence", 0)
    if iri <= 0:
        return
    if "Thin Film Thickness" in b.inputs:
        b.inputs["Thin Film Thickness"].default_value = 380 * iri
        if "Thin Film IOR" in b.inputs:
            b.inputs["Thin Film IOR"].default_value = 1.33
        return
    lw = nt.nodes.new("ShaderNodeLayerWeight")
    lw.inputs["Blend"].default_value = 0.3
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    for pos, col in ((0.0, (0.55, 0.85, 1.0, 1)), (0.35, (1.0, 0.7, 0.9, 1)), (0.65, (1.0, 0.95, 0.6, 1)), (1.0, (0.75, 0.7, 1.0, 1))):
        el = ramp.color_ramp.elements.new(pos) if pos not in (0.0, 1.0) else ramp.color_ramp.elements[0 if pos == 0.0 else 1]
        el.position, el.color = pos, col
    nt.links.new(lw.outputs["Fresnel"], ramp.inputs["Fac"])
    if "Emission Color" in b.inputs:
        nt.links.new(ramp.outputs["Color"], b.inputs["Emission Color"])
        b.inputs["Emission Strength"].default_value = 0.35 * iri


def glyph_font(name, weight):
    """Pretendard 는 굵기별 정적 OTF(레포 node_modules), 그 밖은 macOS 의 Apple SD Gothic Neo. 고딕만 쓴다."""
    if name == "Pretendard":
        w = min(PRETENDARD, key=lambda k: abs(k - weight))
        return bpy.data.fonts.load(f"{ROOT}/node_modules/pretendard/dist/public/static/Pretendard-{PRETENDARD[w]}.otf")
    return bpy.data.fonts.load("/System/Library/Fonts/AppleSDGothicNeo.ttc")  # ttc 는 굵기를 못 골라 첫 서체


def make_glyph(p, mats):
    """한글 글자: 텍스트 커브 -> 압출(extrude) + 둥근 모깎기(bevel) -> 메쉬. 글자는 xz 평면에 서고 정면이 -y 다.
    size = [글자 높이, 압출 두께], round 가 클수록 획 가장자리가 둥글다. 획 끝의 둥글기는 폰트 자체(Pretendard 는 끝이 반듯하다)보다
    bevel 이 만든다. 모깎기가 획을 부풀리니 offset 으로 같은 만큼 깎아 글자 모양을 지킨다(집 맥에서 눈으로 맞춘다)."""
    h, depth = p["size"]
    cu = bpy.data.curves.new("glyph", "FONT")
    cu.body = p["text"]
    cu.font = glyph_font(p.get("font", "Pretendard"), p.get("weight", 900))
    cu.size = h
    cu.align_x, cu.align_y = "CENTER", "CENTER"
    bev = min(depth / 2, h * 0.06) * p.get("round", 0.35) * 2
    cu.extrude = max(depth / 2 - bev, 0.001)
    cu.bevel_depth = bev
    cu.bevel_resolution = 6
    cu.offset = -bev * 0.5
    cu.resolution_u = 16
    ob = bpy.data.objects.new("glyph", cu)
    bpy.context.collection.objects.link(ob)
    ob.rotation_euler = (math.radians(90), 0, 0)
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    bpy.ops.object.convert(target="MESH")
    ob = bpy.context.object
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    ob.select_set(False)
    _finish(ob, _mat(p, mats), 0, 0, 0)
    return ob


def _finish(ob, mat, bevel_w, seg, sub):
    ob.data.materials.append(mat)
    if bevel_w > 0:
        md = ob.modifiers.new("bevel", "BEVEL")
        md.width = bevel_w
        md.segments = seg
        md.limit_method = "NONE"
    if sub:
        md = ob.modifiers.new("sub", "SUBSURF")
        md.levels = md.render_levels = sub
    for p in ob.data.polygons:
        p.use_smooth = True
    return ob


def _mat(p, mats):
    key = (p["color"], p.get("tone", "base"))
    return mats[("accent",) + key] if p.get("material") == "accent" else mats[key]


# ---------- 부푼 외곽선(puffy) ----------
# 2D 외곽선 -> 모서리 깎기(chaikin)로 둥근 곡선 -> 얇은 판(복셀 리메시) -> 가장자리 거리로 베개 단면을 만들어 앞뒤로 부풀림
# -> 테두리 띠에 이음선 잔주름(선택) -> 매끈하게. 풍선, 쿠션, 젤리 결 아이콘용.

def _chaikin(pts, n):
    for _ in range(n):
        out = []
        for i in range(len(pts)):
            (x0, y0), (x1, y1) = pts[i], pts[(i + 1) % len(pts)]
            out += [(0.75 * x0 + 0.25 * x1, 0.75 * y0 + 0.25 * y1), (0.25 * x0 + 0.75 * x1, 0.25 * y0 + 0.75 * y1)]
        pts = out
    return pts


def _nearest_on_outline(px, pz, segs, cum):
    best = (1e9, 0.0)
    for (a, b), c0 in zip(segs, cum):
        dx, dz = b[0] - a[0], b[1] - a[1]
        L2 = dx * dx + dz * dz + 1e-12
        t = max(0, min(1, ((px - a[0]) * dx + (pz - a[1]) * dz) / L2))
        d = math.hypot(px - (a[0] + t * dx), pz - (a[1] + t * dz))
        if d < best[0]:
            best = (d, c0 + t * math.sqrt(L2))
    return best


def _modifier(ob, kind, **kw):
    bpy.context.view_layer.objects.active = ob
    md = ob.modifiers.new(kind.lower(), kind)
    for k, v in kw.items():
        setattr(md, k, v)
    bpy.ops.object.modifier_apply(modifier=md.name)


def make_puffy(p, mats, tokens):
    depth, reach = p["size"]
    pts = _chaikin([tuple(q) for q in p["outline"]], 5)
    xs, zs = [q[0] for q in pts], [q[1] for q in pts]
    L = max(max(xs) - min(xs), max(zs) - min(zs))
    me = bpy.data.meshes.new("puffy")
    bm = bmesh.new()
    bm.faces.new([bm.verts.new((x, 0, z)) for x, z in pts])
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new("puffy", me)
    bpy.context.collection.objects.link(ob)
    _modifier(ob, "SOLIDIFY", thickness=L * 0.008, offset=0)
    _modifier(ob, "REMESH", mode="VOXEL", voxel_size=L * 0.01)
    segs = [(pts[i], pts[(i + 1) % len(pts)]) for i in range(len(pts))]
    cum, acc = [], 0.0
    for a, b in segs:
        cum.append(acc)
        acc += math.hypot(b[0] - a[0], b[1] - a[1])
    pleat = p.get("pleat", 0)
    n_pleat, amp, band = max(8, round(acc / (L * 0.048))), L * 0.006 * pleat * 2.5, L * 0.08
    for v in ob.data.vertices:
        x, y, z = v.co
        d, s = _nearest_on_outline(x, z, segs, cum)
        k = min(d / reach, 1.0)
        h = depth * math.sqrt(max(0.0, 1 - (1 - k) ** 2))
        if pleat > 0 and d < band:
            w = (1 - d / band) ** 1.5
            h += amp * w * math.sin(2 * math.pi * n_pleat * s / acc)
            h *= 1 - 0.18 * pleat * w
        v.co.y = (1 if y > 0 else -1) * (L * 0.004 + h)
    _modifier(ob, "SMOOTH", iterations=6, factor=0.6)
    _modifier(ob, "SUBSURF", levels=1)
    if p.get("gradient"):
        _paint_gradient(ob, tokens["palette"][p["color"]][p.get("tone", "base")], tokens["palette"][p["color"]][p["gradient"]])
        mat = _gradient_material(p, mats, tokens)
    else:
        mat = _mat(p, mats)
    _finish(ob, mat, 0, 0, 0)
    return ob


def _paint_gradient(ob, c_low, c_high):
    """아래(c_low) -> 위·오른쪽(c_high)으로 흐르는 꼭짓점 색. glb 로 내보내면 COLOR_0 이 된다"""
    me = ob.data
    col = me.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
    zs, xs = [v.co.z for v in me.vertices], [v.co.x for v in me.vertices]
    z0, z1, x0, x1 = min(zs), max(zs), min(xs), max(xs)
    lo, hi = hex_lin(c_low), hex_lin(c_high)
    for i, v in enumerate(me.vertices):
        t = 0.75 * (v.co.z - z0) / (z1 - z0 + 1e-9) + 0.25 * (v.co.x - x0) / (x1 - x0 + 1e-9)
        t = t * t * (3 - 2 * t)
        col.data[i].color = [lo[k] + (hi[k] - lo[k]) * t for k in range(3)] + [1]
    me.color_attributes.active_color = col


def _gradient_material(p, mats, tokens):
    """역할 재질을 복제하고 바탕색을 꼭짓점 색으로 바꾼다. 재질 결(clay, gloss, glass)은 그대로 따른다"""
    m = _mat(p, mats).copy()
    m.name = f"grad-{p['color']}-{p.get('tone', 'base')}-{p['gradient']}"
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    ca = nt.nodes.new("ShaderNodeVertexColor")
    ca.layer_name = "Col"
    nt.links.new(ca.outputs["Color"], b.inputs["Base Color"])
    return m


def make_part(p, mats, shape_tk, tokens=None):
    kind, size = p["shape"], p["size"]
    r = p.get("bevel", shape_tk["bevel"])
    sub = shape_tk["subdivision"]
    if kind == "sphere":
        bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=1)
        ob = bpy.context.object
        ob.scale = size
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        _finish(ob, _mat(p, mats), 0, 0, 0)
    elif kind == "roundbox":
        bpy.ops.mesh.primitive_cube_add(size=1)
        ob = bpy.context.object
        ob.scale = size
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        w = min(min(size) * r * 1.5, min(size) / 2 * 0.98)
        _finish(ob, _mat(p, mats), w, 4, sub)
    elif kind in ("cylinder", "capsule"):
        rad, depth = size[0], size[1]
        bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=rad, depth=depth)
        ob = bpy.context.object
        lim = min(rad, depth / 2) * 0.98
        w = lim if kind == "capsule" else min(min(rad * 2, depth) * r * 1.5, lim)
        _finish(ob, _mat(p, mats), w, 6 if kind == "capsule" else 4, 1)
    elif kind == "glyph":
        ob = make_glyph(p, mats)
    elif kind == "puffy":
        ob = make_puffy(p, mats, tokens)
    elif kind == "torus":
        bpy.ops.mesh.primitive_torus_add(major_radius=size[0], minor_radius=size[1], major_segments=72, minor_segments=32)
        ob = bpy.context.object
        _finish(ob, _mat(p, mats), 0, 0, 0)
    else:
        raise ValueError("unknown shape " + kind)
    ob.location = p["pos"]
    ob.rotation_euler = [math.radians(a) for a in p.get("rot", [0, 0, 0])]
    return ob


def build_icon(icon, tokens):
    """아이콘 정의를 장면에 만든다. 반환: pivot(바닥 접점에 놓인 빈 오브젝트), 높이"""
    clear_scene()
    scene = bpy.context.scene
    pal = tokens["palette"]
    mats = {(role, tone): make_material(f"{role}-{tone}", pal[role][tone], tokens["material"]) for role in pal for tone in pal[role]}
    acc = tokens.get("accentMaterial")
    mats.update({("accent", role, tone): make_material(f"accent-{role}-{tone}", pal[role][tone], tokens["material"], acc) for role in pal for tone in pal[role]})
    root = bpy.data.objects.new("icon", None)
    scene.collection.objects.link(root)
    parts = []
    for p in icon["parts"]:
        parts.append(make_part(p, mats, tokens["shape"], tokens))
        if p.get("mirrorX"):
            q = dict(p)
            q["pos"] = [-p["pos"][0], p["pos"][1], p["pos"][2]]
            rx, ry, rz = p.get("rot", [0, 0, 0])
            q["rot"] = [rx, -ry, -rz]
            parts.append(make_part(q, mats, tokens["shape"], tokens))
    for ob in parts:
        ob.parent = root
    bpy.context.view_layer.update()
    pts = [ob.matrix_world @ Vector(c) for ob in parts for c in ob.bound_box]
    mn = Vector([min(v[i] for v in pts) for i in range(3)])
    mx = Vector([max(v[i] for v in pts) for i in range(3)])
    s = TARGET / max(mx.x - mn.x, mx.z - mn.z)
    pivot = bpy.data.objects.new("pivot", None)
    scene.collection.objects.link(pivot)
    root.parent = pivot
    root.scale = (s, s, s)
    root.location = (-(mn.x + mx.x) / 2 * s, -(mn.y + mx.y) / 2 * s, -mn.z * s)
    bpy.context.view_layer.update()
    return pivot, (mx.z - mn.z) * s


def build_stage(tokens, height):
    """조명, 카메라, 바닥 그림자, 렌더 설정"""
    scene = bpy.context.scene
    L, C = tokens["light"], tokens["camera"]
    tgt = bpy.data.objects.new("tgt", None)
    scene.collection.objects.link(tgt)
    tgt.location = (0, 0, TARGET / 2)

    def place(name, az, el, dist):
        a, e = math.radians(az), math.radians(el)
        return Vector((math.sin(a) * math.cos(e) * dist, -math.cos(a) * math.cos(e) * dist, TARGET / 2 + math.sin(e) * dist))

    def track(ob):
        c = ob.constraints.new("TRACK_TO")
        c.target = tgt
        c.track_axis = "TRACK_NEGATIVE_Z"
        c.up_axis = "UP_Y"

    for name, lt in (("key", L["key"]), ("fill", L["fill"]), ("rim", L["rim"])):
        d = bpy.data.lights.new(name, "AREA")
        d.energy, d.size = lt["energy"], lt["size"]
        d.color = hex_lin(lt["tint"])
        ob = bpy.data.objects.new(name, d)
        scene.collection.objects.link(ob)
        ob.location = place(name, lt["azimuth"], lt["elevation"], 7)
        track(ob)
    cd = bpy.data.cameras.new("cam")
    cd.lens = C["lens"]
    cd.sensor_width = 36
    cam = bpy.data.objects.new("cam", cd)
    scene.collection.objects.link(cam)
    dist = TARGET / C["fit"] * C["lens"] / 36
    cam.location = place("cam", C["azimuth"], C["elevation"], dist)
    track(cam)
    scene.camera = cam
    # 바닥: 그림자만 받는다
    bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 0, 0))
    plane = bpy.context.object
    plane.name = "shadow"
    try:
        plane.is_shadow_catcher = True
    except Exception:
        pass
    # 그림자가 거의 없는 결(소프트 글로시)은 받는 바닥을 아예 치운다
    if L["shadow"]["strength"] < 0.1:
        bpy.data.objects.remove(plane, do_unlink=True)
    # 월드: 흰 앰비언트
    w = bpy.data.worlds.get("clay") or bpy.data.worlds.new("clay")
    w.use_nodes = True
    bg = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs[0].default_value = (1, 1, 1, 1)
    bg.inputs[1].default_value = L["ambient"]
    scene.world = w
    # 그림자 받는 바닥(is_shadow_catcher)은 Cycles 에서만 먹는다. EEVEE 는 바닥을 회색 판으로 찍는다.
    catcher = bpy.data.objects.get("shadow") is not None
    engines = ("CYCLES",) if catcher else ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT")
    for eng in engines:
        try:
            scene.render.engine = eng
            break
        except TypeError:
            pass
    if catcher:
        cy = scene.cycles
        cy.samples, cy.use_denoising = 96, True
        try:
            prefs = bpy.context.preferences.addons["cycles"].preferences
            prefs.compute_device_type = "METAL"
            prefs.get_devices()
            for d in prefs.devices:
                d.use = True
            cy.device = "GPU"
        except Exception:
            cy.device = "CPU"
    ev = scene.eevee
    for k, v in (("taa_render_samples", 48), ("use_raytracing", True), ("use_shadows", True)):
        try:
            setattr(ev, k, v)
        except Exception:
            pass
    scene.render.film_transparent = True
    scene.render.filter_size = 1.2
    try:
        scene.view_settings.view_transform = "Standard"
        scene.view_settings.look = "None"
    except Exception:
        pass
    scene.view_settings.exposure = L.get("exposure", 0.0)
    im = scene.render.image_settings
    try:
        im.media_type = "IMAGE"
    except Exception:
        pass
    im.file_format, im.color_mode = "PNG", "RGBA"
    scene.render.resolution_percentage = 100


def render_still(path, px):
    scene = bpy.context.scene
    scene.render.resolution_x = scene.render.resolution_y = px
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)


# ---------- 움직임 ----------
# 모든 프리셋은 pivot(바닥 접점)에 키를 건다. 첫 프레임과 N+1 프레임을 같게 걸고 1..N 만 렌더하면 끊김 없는 루프.

def _key(pivot, f, z=0.0, sq=1.0, rx=0.0, ry=0.0, rz=0.0, uni=None):
    """sq: 세로 배율(부피 유지로 가로는 반대로). uni: 균일 배율(팝)"""
    w = 1 / math.sqrt(sq)
    pivot.location.z = z
    pivot.scale = (uni, uni, uni) if uni is not None else (w, w, sq)
    pivot.rotation_euler = (math.radians(rx), math.radians(ry), math.radians(rz))
    for path in ("location", "scale", "rotation_euler"):
        pivot.keyframe_insert(path, frame=f)


def apply_motion(pivot, name, mt, frames):
    N = frames
    f = lambda t: 1 + round(N * t)
    sq, hop = mt["squash"], mt["hop"] * TARGET
    pivot.animation_data_clear()
    if name == "bounce":  # 통통
        _key(pivot, f(0.0))
        _key(pivot, f(0.14), 0, 1 - sq)
        _key(pivot, f(0.28), hop * 0.4, 1 + sq * 0.6)
        _key(pivot, f(0.5), hop, 1.0)
        _key(pivot, f(0.72), hop * 0.2, 1 + sq * 0.4)
        _key(pivot, f(0.8), 0, 1 - sq * 1.1)
        _key(pivot, f(0.9), 0, 1 + sq * 0.2)
        _key(pivot, f(1.0))
    elif name == "wiggle":  # 살짝 흔들기: 좌우로 돌며 기울기
        a = mt["wiggle"]
        for t, k in ((0, 0), (0.18, 1), (0.42, -1), (0.62, 0.55), (0.8, -0.25), (1.0, 0)):
            _key(pivot, f(t), 0, 1.0, 0, k * a * 0.6, k * a * 1.4)
    elif name == "breathe":  # 숨쉬기
        b = mt["breathe"]
        _key(pivot, f(0.0))
        _key(pivot, f(0.5), 0, 1 + b * 2)
        _key(pivot, f(1.0))
    elif name == "pop":  # 팝인: 작게 시작해 넘치듯 커졌다 자리잡고, 머물다 들어간다
        _key(pivot, f(0.0), uni=0.02)
        _key(pivot, f(0.2), uni=1.13)
        _key(pivot, f(0.3), uni=0.96)
        _key(pivot, f(0.38), uni=1.0)
        _key(pivot, f(0.82), uni=1.0)
        _key(pivot, f(1.0), uni=0.02)
    else:
        raise ValueError("unknown motion " + name)
    for fc in pivot.animation_data.action.fcurves if hasattr(pivot.animation_data.action, "fcurves") else []:
        for kp in fc.keyframe_points:
            kp.interpolation = "BEZIER"
    bpy.context.scene.frame_start, bpy.context.scene.frame_end = 1, N
    bpy.context.scene.render.fps = mt["fps"]


def render_frames(outdir, px, frames):
    os.makedirs(outdir, exist_ok=True)
    scene = bpy.context.scene
    scene.render.resolution_x = scene.render.resolution_y = px
    ev = scene.eevee
    try:
        ev.taa_render_samples = 24
    except Exception:
        pass
    for fr in range(1, frames + 1):
        scene.frame_set(fr)
        scene.render.filepath = os.path.join(outdir, "%04d.png" % fr)
        bpy.ops.render.render(write_still=True)


def run(tokens_path, preset, finish, icon_paths, out, motions=(), stills=True, only_default_motion=False):
    tokens = json.load(open(tokens_path))["presets"][preset][finish]
    os.makedirs(out, exist_ok=True)
    log = []
    for ip in icon_paths:
        icon = json.load(open(ip))
        t0 = time.time()
        pivot, height = build_icon(icon, tokens)
        build_stage(tokens, height)
        if stills:
            render_still(os.path.join(out, f"{icon['id']}.png"), tokens["render"]["still"])
        t1 = time.time()
        ms = [icon.get("motion", "bounce")] if only_default_motion else list(motions)
        for m in ms:
            apply_motion(pivot, m, tokens["motion"], tokens["motion"]["frames"])
            render_frames(os.path.join(out, "frames", icon["id"], m), tokens["render"]["anim"], tokens["motion"]["frames"])
        pivot.animation_data_clear()
        log.append({"icon": icon["id"], "preset": preset, "finish": finish, "stillSec": round(t1 - t0, 2), "animSec": round(time.time() - t1, 2), "motions": ms})
        print("CLAY", json.dumps(log[-1]))
    json.dump(log, open(os.path.join(out, "timing.json"), "w"), indent=1)
    return log


def _cli():
    a = sys.argv[sys.argv.index("--") + 1:]
    opt, key = {}, None
    for x in a:
        if x.startswith("--"):
            key = x[2:]
            opt[key] = []
        elif key:
            opt[key].append(x)
    run(opt["tokens"][0], opt["preset"][0], opt.get("finish", ["clay"])[0], opt["icons"], opt["out"][0], motions=opt.get("anim", []),
        stills="nostill" not in opt, only_default_motion="default-motion" in opt)


if "--" in sys.argv and "--tokens" in sys.argv:
    _cli()
