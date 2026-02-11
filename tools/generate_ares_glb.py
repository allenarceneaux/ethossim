#!/usr/bin/env python3
import json
import math
import struct
from pathlib import Path

def pack_floats(values):
    return struct.pack("<" + "f" * len(values), *values)

def pack_uint16(values):
    return struct.pack("<" + "H" * len(values), *values)


def add_buffer_view(buffer, data, target=None):
    offset = len(buffer)
    buffer.extend(data)
    # 4-byte alignment
    while len(buffer) % 4:
        buffer.append(0)
    view = {
        "buffer": 0,
        "byteOffset": offset,
        "byteLength": len(data),
    }
    if target is not None:
        view["target"] = target
    return view


def add_accessor(accessors, view_index, component_type, count, type_str, min_val=None, max_val=None):
    accessor = {
        "bufferView": view_index,
        "componentType": component_type,
        "count": count,
        "type": type_str,
    }
    if min_val is not None:
        accessor["min"] = min_val
    if max_val is not None:
        accessor["max"] = max_val
    accessors.append(accessor)
    return len(accessors) - 1


def box_mesh(width, height, depth, origin=(0.0, 0.0, 0.0)):
    ox, oy, oz = origin
    w = width / 2
    h = height / 2
    d = depth / 2

    # 24 vertices (4 per face)
    positions = [
        # +X
        ox + w, oy - h, oz - d,
        ox + w, oy - h, oz + d,
        ox + w, oy + h, oz + d,
        ox + w, oy + h, oz - d,
        # -X
        ox - w, oy - h, oz + d,
        ox - w, oy - h, oz - d,
        ox - w, oy + h, oz - d,
        ox - w, oy + h, oz + d,
        # +Y
        ox - w, oy + h, oz - d,
        ox + w, oy + h, oz - d,
        ox + w, oy + h, oz + d,
        ox - w, oy + h, oz + d,
        # -Y
        ox - w, oy - h, oz + d,
        ox + w, oy - h, oz + d,
        ox + w, oy - h, oz - d,
        ox - w, oy - h, oz - d,
        # +Z
        ox + w, oy - h, oz + d,
        ox - w, oy - h, oz + d,
        ox - w, oy + h, oz + d,
        ox + w, oy + h, oz + d,
        # -Z
        ox - w, oy - h, oz - d,
        ox + w, oy - h, oz - d,
        ox + w, oy + h, oz - d,
        ox - w, oy + h, oz - d,
    ]

    normals = [
        # +X
        1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0,
        # -X
        -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0,
        # +Y
        0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0,
        # -Y
        0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0,
        # +Z
        0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1,
        # -Z
        0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1,
    ]

    uvs = [
        0, 0, 1, 0, 1, 1, 0, 1,  # +X
        0, 0, 1, 0, 1, 1, 0, 1,  # -X
        0, 0, 1, 0, 1, 1, 0, 1,  # +Y
        0, 0, 1, 0, 1, 1, 0, 1,  # -Y
        0, 0, 1, 0, 1, 1, 0, 1,  # +Z
        0, 0, 1, 0, 1, 1, 0, 1,  # -Z
    ]

    indices = []
    for i in range(0, 24, 4):
        indices.extend([i, i + 1, i + 2, i, i + 2, i + 3])

    return positions, normals, uvs, indices


def tapered_box_mesh(
    length,
    width_front,
    width_back,
    height_front,
    height_back,
    origin=(0.0, 0.0, 0.0),
):
    ox, oy, oz = origin
    x_front = ox + length / 2
    x_back = ox - length / 2
    wf = width_front / 2
    wb = width_back / 2
    hf = height_front / 2
    hb = height_back / 2

    front_lt = (x_front, oy + hf, oz + wf)
    front_rt = (x_front, oy + hf, oz - wf)
    front_rb = (x_front, oy - hf, oz - wf)
    front_lb = (x_front, oy - hf, oz + wf)

    back_lt = (x_back, oy + hb, oz + wb)
    back_rt = (x_back, oy + hb, oz - wb)
    back_rb = (x_back, oy - hb, oz - wb)
    back_lb = (x_back, oy - hb, oz + wb)

    positions = []
    normals = []
    uvs = []
    indices = []

    def add_face(v0, v1, v2, v3):
        base = len(positions) // 3
        vx0 = (v1[0] - v0[0], v1[1] - v0[1], v1[2] - v0[2])
        vx1 = (v2[0] - v0[0], v2[1] - v0[1], v2[2] - v0[2])
        nx = vx0[1] * vx1[2] - vx0[2] * vx1[1]
        ny = vx0[2] * vx1[0] - vx0[0] * vx1[2]
        nz = vx0[0] * vx1[1] - vx0[1] * vx1[0]
        length = math.sqrt(nx * nx + ny * ny + nz * nz) or 1.0
        normal = (nx / length, ny / length, nz / length)
        for v in (v0, v1, v2, v3):
            positions.extend(v)
            normals.extend(normal)
        uvs.extend([0, 0, 1, 0, 1, 1, 0, 1])
        indices.extend([base, base + 1, base + 2, base, base + 2, base + 3])

    # +X (front), -X (back), +Y (top), -Y (bottom), +Z (left), -Z (right)
    add_face(front_lt, front_rt, front_rb, front_lb)
    add_face(back_rt, back_lt, back_lb, back_rb)
    add_face(back_lt, front_lt, front_rt, back_rt)
    add_face(front_lb, back_lb, back_rb, front_rb)
    add_face(back_lb, front_lb, front_lt, back_lt)
    add_face(front_rt, front_rb, back_rb, back_rt)

    return positions, normals, uvs, indices


def cylinder_mesh(radius, length, segments=12, origin=(0.0, 0.0, 0.0)):
    ox, oy, oz = origin
    positions = []
    normals = []
    uvs = []
    indices = []
    for i in range(segments + 1):
        angle = (i / segments) * math.tau
        x = math.cos(angle) * radius
        y = math.sin(angle) * radius
        positions.extend([ox - length / 2, oy + y, oz + x])
        positions.extend([ox + length / 2, oy + y, oz + x])
        nx = 0
        ny = y / radius if radius else 0
        nz = x / radius if radius else 0
        normals.extend([nx, ny, nz])
        normals.extend([nx, ny, nz])
        uvs.extend([i / segments, 0])
        uvs.extend([i / segments, 1])
    for i in range(segments):
        a = i * 2
        b = a + 1
        c = a + 2
        d = a + 3
        indices.extend([a, b, d, a, d, c])
    return positions, normals, uvs, indices


def euler_to_quat(rx, ry, rz):
    cx = math.cos(rx * 0.5)
    sx = math.sin(rx * 0.5)
    cy = math.cos(ry * 0.5)
    sy = math.sin(ry * 0.5)
    cz = math.cos(rz * 0.5)
    sz = math.sin(rz * 0.5)

    qx = sx * cy * cz + cx * sy * sz
    qy = cx * sy * cz - sx * cy * sz
    qz = cx * cy * sz + sx * sy * cz
    qw = cx * cy * cz - sx * sy * sz
    return (qx, qy, qz, qw)


def wing_panel_mesh(
    root_chord,
    tip_chord,
    span,
    thickness,
    sweep,
    dihedral_deg,
    origin=(0.0, 0.0, 0.0),
    side=1.0,
):
    ox, oy, oz = origin
    z_root = oz
    z_tip = oz + side * span
    dihedral = math.tan(math.radians(dihedral_deg))
    y_root = oy
    y_tip = oy + dihedral * span

    x_root_le = ox
    x_root_te = ox - root_chord
    x_tip_le = ox + sweep
    x_tip_te = x_tip_le - tip_chord

    t = thickness / 2

    root_le_top = (x_root_le, y_root + t, z_root)
    root_te_top = (x_root_te, y_root + t, z_root)
    tip_le_top = (x_tip_le, y_tip + t, z_tip)
    tip_te_top = (x_tip_te, y_tip + t, z_tip)

    root_le_bot = (x_root_le, y_root - t, z_root)
    root_te_bot = (x_root_te, y_root - t, z_root)
    tip_le_bot = (x_tip_le, y_tip - t, z_tip)
    tip_te_bot = (x_tip_te, y_tip - t, z_tip)

    positions = []
    normals = []
    uvs = []
    indices = []

    def add_face(v0, v1, v2, v3):
        base = len(positions) // 3
        vx0 = (v1[0] - v0[0], v1[1] - v0[1], v1[2] - v0[2])
        vx1 = (v2[0] - v0[0], v2[1] - v0[1], v2[2] - v0[2])
        nx = vx0[1] * vx1[2] - vx0[2] * vx1[1]
        ny = vx0[2] * vx1[0] - vx0[0] * vx1[2]
        nz = vx0[0] * vx1[1] - vx0[1] * vx1[0]
        length = math.sqrt(nx * nx + ny * ny + nz * nz) or 1.0
        normal = (nx / length, ny / length, nz / length)
        for v in (v0, v1, v2, v3):
            positions.extend(v)
            normals.extend(normal)
        uvs.extend([0, 0, 1, 0, 1, 1, 0, 1])
        indices.extend([base, base + 1, base + 2, base, base + 2, base + 3])

    # Top / bottom
    add_face(root_le_top, tip_le_top, tip_te_top, root_te_top)
    add_face(root_te_bot, tip_te_bot, tip_le_bot, root_le_bot)
    # Leading / trailing
    add_face(root_le_top, root_le_bot, tip_le_bot, tip_le_top)
    add_face(root_te_top, tip_te_top, tip_te_bot, root_te_bot)
    # Root / tip
    add_face(root_le_top, root_te_top, root_te_bot, root_le_bot)
    add_face(tip_le_top, tip_le_bot, tip_te_bot, tip_te_top)

    return positions, normals, uvs, indices


def add_mesh(gltf, buffer, buffer_views, accessors, material_index, geom):
    positions, normals, uvs, indices = geom
    pos_view = add_buffer_view(buffer, pack_floats(positions), 34962)
    nor_view = add_buffer_view(buffer, pack_floats(normals), 34962)
    uv_view = add_buffer_view(buffer, pack_floats(uvs), 34962)
    idx_view = add_buffer_view(buffer, pack_uint16(indices), 34963)

    pos_min = [min(positions[0::3]), min(positions[1::3]), min(positions[2::3])]
    pos_max = [max(positions[0::3]), max(positions[1::3]), max(positions[2::3])]

    pos_accessor = add_accessor(accessors, len(buffer_views), 5126, len(positions) // 3, "VEC3", pos_min, pos_max)
    buffer_views.append(pos_view)
    nor_accessor = add_accessor(accessors, len(buffer_views), 5126, len(normals) // 3, "VEC3")
    buffer_views.append(nor_view)
    uv_accessor = add_accessor(accessors, len(buffer_views), 5126, len(uvs) // 2, "VEC2")
    buffer_views.append(uv_view)
    idx_accessor = add_accessor(accessors, len(buffer_views), 5123, len(indices), "SCALAR")
    buffer_views.append(idx_view)

    mesh = {
        "primitives": [
            {
                "attributes": {
                    "POSITION": pos_accessor,
                    "NORMAL": nor_accessor,
                    "TEXCOORD_0": uv_accessor,
                },
                "indices": idx_accessor,
                "material": material_index,
            }
        ]
    }
    gltf["meshes"].append(mesh)
    return len(gltf["meshes"]) - 1


def build():
    out_path = Path("/Users/arceneah/projects/ethosSim/site/ethos.studio1247.com/assets/models/Ares.glb")
    base_uri = "ares/"

    gltf = {
        "asset": {"version": "2.0", "generator": "ares-generator"},
        "scene": 0,
        "scenes": [{"nodes": []}],
        "nodes": [],
        "meshes": [],
        "materials": [],
        "textures": [],
        "images": [],
        "samplers": [
            {"magFilter": 9729, "minFilter": 9729, "wrapS": 10497, "wrapT": 10497}
        ],
        "bufferViews": [],
        "accessors": [],
        "buffers": [{"byteLength": 0}],
    }

    def add_image(name, filename):
        gltf["images"].append({"uri": base_uri + filename, "name": name})
        gltf["textures"].append({"sampler": 0, "source": len(gltf["images"]) - 1})
        return len(gltf["textures"]) - 1

    tex_side = add_image("ares_side", "ares-side.jpg")
    tex_top = add_image("ares_top", "ares-top.jpg")
    tex_front = add_image("ares_front", "ares-front.jpg")
    tex_ortho = add_image("ares_ortho", "ares-ortho.jpg")

    def add_material(name, tex_index):
        gltf["materials"].append(
            {
                "name": name,
                "pbrMetallicRoughness": {
                    "baseColorTexture": {"index": tex_index},
                    "metallicFactor": 0.1,
                    "roughnessFactor": 0.8,
                },
            }
        )
        return len(gltf["materials"]) - 1

    mat_side = add_material("ares_side", tex_side)
    mat_top = add_material("ares_top", tex_top)
    mat_front = add_material("ares_front", tex_front)
    mat_ortho = add_material("ares_ortho", tex_ortho)

    buffer = bytearray()
    buffer_views = gltf["bufferViews"]
    accessors = gltf["accessors"]

    # Base dimensions
    length = 1.4
    span = 1.156

    fuselage_front = tapered_box_mesh(
        0.28, 0.12, 0.16, 0.10, 0.14, origin=(0.56, 0.02, 0.0)
    )
    fuselage_mid = tapered_box_mesh(
        0.62, 0.18, 0.20, 0.16, 0.18, origin=(0.15, 0.0, 0.0)
    )
    fuselage_tail = tapered_box_mesh(
        0.38, 0.20, 0.13, 0.18, 0.12, origin=(-0.28, 0.01, 0.0)
    )
    fuselage_boat = tapered_box_mesh(
        0.18, 0.12, 0.09, 0.12, 0.10, origin=(-0.53, 0.01, 0.0)
    )

    wing_left = wing_panel_mesh(
        root_chord=0.46,
        tip_chord=0.24,
        span=0.56,
        thickness=0.03,
        sweep=-0.12,
        dihedral_deg=4,
        origin=(0.18, 0.0, 0.0),
        side=1.0,
    )
    wing_right = wing_panel_mesh(
        root_chord=0.46,
        tip_chord=0.24,
        span=0.56,
        thickness=0.03,
        sweep=-0.12,
        dihedral_deg=4,
        origin=(0.18, 0.0, 0.0),
        side=-1.0,
    )

    tail_left = wing_panel_mesh(
        root_chord=0.22,
        tip_chord=0.14,
        span=0.22,
        thickness=0.02,
        sweep=-0.05,
        dihedral_deg=3,
        origin=(-0.52, 0.02, 0.0),
        side=1.0,
    )
    tail_right = wing_panel_mesh(
        root_chord=0.22,
        tip_chord=0.14,
        span=0.22,
        thickness=0.02,
        sweep=-0.05,
        dihedral_deg=3,
        origin=(-0.52, 0.02, 0.0),
        side=-1.0,
    )

    fin = tapered_box_mesh(
        0.22, 0.03, 0.02, 0.22, 0.14, origin=(-0.58, 0.15, 0.0)
    )

    aileron = box_mesh(0.12, 0.012, 0.20, origin=(0.0, 0.0, 0.0))
    flap = box_mesh(0.14, 0.012, 0.20, origin=(0.0, 0.0, 0.0))
    elevator = box_mesh(0.11, 0.012, 0.16, origin=(0.0, 0.0, 0.0))
    rudder = box_mesh(0.08, 0.20, 0.02, origin=(0.0, 0.0, 0.0))
    nozzle = cylinder_mesh(0.055, 0.08, segments=14, origin=(0.0, 0.0, 0.0))

    fuselage_front_mesh = add_mesh(gltf, buffer, buffer_views, accessors, mat_front, fuselage_front)
    fuselage_mid_mesh = add_mesh(gltf, buffer, buffer_views, accessors, mat_side, fuselage_mid)
    fuselage_tail_mesh = add_mesh(gltf, buffer, buffer_views, accessors, mat_side, fuselage_tail)
    fuselage_boat_mesh = add_mesh(gltf, buffer, buffer_views, accessors, mat_side, fuselage_boat)
    wing_left_mesh = add_mesh(gltf, buffer, buffer_views, accessors, mat_top, wing_left)
    wing_right_mesh = add_mesh(gltf, buffer, buffer_views, accessors, mat_top, wing_right)
    tail_left_mesh = add_mesh(gltf, buffer, buffer_views, accessors, mat_ortho, tail_left)
    tail_right_mesh = add_mesh(gltf, buffer, buffer_views, accessors, mat_ortho, tail_right)
    fin_mesh = add_mesh(gltf, buffer, buffer_views, accessors, mat_ortho, fin)
    nozzle_mesh = add_mesh(gltf, buffer, buffer_views, accessors, mat_side, nozzle)

    aileron_mesh = add_mesh(gltf, buffer, buffer_views, accessors, mat_top, aileron)
    flap_mesh = add_mesh(gltf, buffer, buffer_views, accessors, mat_top, flap)
    elevator_mesh = add_mesh(gltf, buffer, buffer_views, accessors, mat_ortho, elevator)
    rudder_mesh = add_mesh(gltf, buffer, buffer_views, accessors, mat_ortho, rudder)

    def add_node(name, mesh_index, translation):
        gltf["nodes"].append({"name": name, "mesh": mesh_index, "translation": list(translation)})
        gltf["scenes"][0]["nodes"].append(len(gltf["nodes"]) - 1)

    def add_pivot_node(name, mesh_index, pivot, mesh_offset, mesh_rotation=None):
        pivot_index = len(gltf["nodes"])
        gltf["nodes"].append(
            {
                "name": name,
                "translation": list(pivot),
                "children": [pivot_index + 1],
            }
        )
        mesh_node = {
            "name": f"{name}_mesh",
            "mesh": mesh_index,
            "translation": list(mesh_offset),
        }
        if mesh_rotation is not None:
            mesh_node["rotation"] = list(euler_to_quat(*mesh_rotation))
        gltf["nodes"].append(mesh_node)
        gltf["scenes"][0]["nodes"].append(pivot_index)

    # Main body parts
    add_node("fuselage_front", fuselage_front_mesh, (0, 0, 0))
    add_node("fuselage_mid", fuselage_mid_mesh, (0, 0, 0))
    add_node("fuselage_tail", fuselage_tail_mesh, (0, 0, 0))
    add_node("fuselage_boat", fuselage_boat_mesh, (0, 0, 0))
    add_node("wing_l", wing_left_mesh, (0, 0, 0))
    add_node("wing_r", wing_right_mesh, (0, 0, 0))
    add_node("tailplane_l", tail_left_mesh, (0, 0, 0))
    add_node("tailplane_r", tail_right_mesh, (0, 0, 0))
    add_node("fin", fin_mesh, (0, 0, 0))

    # Control surfaces (left = +Z) with hinge pivots
    wing_sweep_angle = math.atan2(-0.12, 0.56)
    add_pivot_node(
        "aileron_l",
        aileron_mesh,
        (-0.08, 0.015, 0.42),
        (-0.06, 0.015, 0.0),
        (0.0, -wing_sweep_angle, 0.0),
    )
    add_pivot_node(
        "aileron_r",
        aileron_mesh,
        (-0.08, 0.015, -0.42),
        (-0.06, 0.015, 0.0),
        (0.0, wing_sweep_angle, 0.0),
    )
    add_pivot_node(
        "flap_l",
        flap_mesh,
        (-0.10, 0.015, 0.18),
        (-0.07, 0.015, 0.0),
        (0.0, -wing_sweep_angle, 0.0),
    )
    add_pivot_node(
        "flap_r",
        flap_mesh,
        (-0.10, 0.015, -0.18),
        (-0.07, 0.015, 0.0),
        (0.0, wing_sweep_angle, 0.0),
    )
    add_pivot_node("elevator_l", elevator_mesh, (-0.64, 0.03, 0.14), (-0.055, 0.0, 0.0))
    add_pivot_node("elevator_r", elevator_mesh, (-0.64, 0.03, -0.14), (-0.055, 0.0, 0.0))
    add_pivot_node("rudder", rudder_mesh, (-0.62, 0.18, 0.0), (-0.04, 0.0, 0.0))
    add_pivot_node("nozzle", nozzle_mesh, (-0.66, 0.02, 0.0), (-0.06, 0.0, 0.0))

    gltf["buffers"][0]["byteLength"] = len(buffer)

    json_blob = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
    while len(json_blob) % 4:
        json_blob += b" "
    while len(buffer) % 4:
        buffer.append(0)

    glb = bytearray()
    glb.extend(struct.pack("<4sII", b"glTF", 2, 12 + 8 + len(json_blob) + 8 + len(buffer)))
    glb.extend(struct.pack("<I4s", len(json_blob), b"JSON"))
    glb.extend(json_blob)
    glb.extend(struct.pack("<I4s", len(buffer), b"BIN\0"))
    glb.extend(buffer)

    out_path.write_bytes(glb)
    print(f"Wrote {out_path}")


if __name__ == "__main__":
    build()
