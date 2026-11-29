"""
Builds and renders Storylingo's low-poly chapter scenes.

Usage (headless):
    blender -b --factory-startup -P scripts/render-scenes.py -- [day-001 day-002 ...]

Each scene is a small diorama built from primitives with flat-shaded,
palette-matched materials, rendered through an orthographic 3/4 camera to a
transparent 720x400 WebP in public/scenes/. Keep every file <= 40 KB.
"""

import math
import os
import sys

import bpy
from mathutils import Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUT_DIR = os.path.join(ROOT, 'public', 'scenes')
WIDTH, HEIGHT = 720, 400
WEBP_QUALITY = 80

# Palette shared with src/client/index.css so the art sits naturally in the UI.
PALETTE = {
    'paper': '#f5eee2',
    'card': '#fffaf2',
    'ink': '#23201c',
    'muted': '#6b6257',
    'line': '#e2d6c3',
    'terracotta': '#b5532a',
    'blue': '#2f4ba8',
    'green': '#23725a',
    'gold': '#e8b84a',
    'wood': '#9c6a3f',
    'wood_dark': '#6e4527',
    'stone': '#cfc4b1',
    'sea': '#6fa3b0',
    'sea_deep': '#3f6f84',
    'night': '#3a4a6b',
    'night_dark': '#26314a',
    'leaf': '#5f8f5a',
    'glow': '#ffd78a',
    'cream': '#f3e3c3',
    'seal': '#a8365a',
    'white': '#fbf7f0',
    'skin': '#e3b48c',
    'hair': '#4a2f22',
    'rock': '#8f8676',
    'grass': '#7fae6a',
    'bread': '#d9a05b',
    'brown': '#8a5a36',
    'cloud': '#aab2bd',
    'red': '#d9534f',
    'pink': '#e7a1b0',
    'choc': '#5a3420',
}


# ---------------------------------------------------------------- helpers

def srgb_to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def rgba(hex_color):
    h = hex_color.lstrip('#')
    return tuple(srgb_to_linear(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)) + (1.0,)


_materials = {}


def mat(name, glow=0.0):
    key = (name, glow)
    if key in _materials:
        return _materials[key]
    m = bpy.data.materials.new(f'{name}{"_glow" if glow else ""}')
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value = rgba(PALETTE[name])
    bsdf.inputs['Roughness'].default_value = 0.85
    if glow:
        bsdf.inputs['Emission Color'].default_value = rgba(PALETTE[name])
        bsdf.inputs['Emission Strength'].default_value = glow
    _materials[key] = m
    return m


def _finish(obj, material):
    obj.data.materials.append(material)
    for poly in obj.data.polygons:
        poly.use_smooth = False
    return obj


def box(size, loc, material, rot=(0, 0, 0)):
    """Axis-aligned box: size=(x, y, z) full extents, loc=center."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.scale = size
    return _finish(obj, material)


def cyl(radius, depth, loc, material, verts=8, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc, rotation=rot)
    return _finish(bpy.context.active_object, material)


def cone(r1, r2, depth, loc, material, verts=6):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=depth, location=loc)
    return _finish(bpy.context.active_object, material)


def ico(radius, loc, material, subdiv=1):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=subdiv, radius=radius, location=loc)
    return _finish(bpy.context.active_object, material)


def tree(x, y, z=0.0, h=1.4):
    cyl(0.07, h * 0.35, (x, y, z + h * 0.17), mat('wood_dark'), verts=6)
    cone(0.42, 0.0, h * 0.8, (x, y, z + h * 0.65), mat('leaf'), verts=6)


def slab(w, d, top_mat, side_mat, z=0.0, h=0.35):
    """Diorama base: a thin top layer over a thicker 'earth' block."""
    box((w, d, h), (0, 0, z - h / 2 - 0.05), side_mat)
    box((w, d, 0.1), (0, 0, z), top_mat)


# ---------------------------------------------------------------- stage

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _materials.clear()
    scene = bpy.context.scene
    try:
        scene.render.engine = 'BLENDER_EEVEE'
    except TypeError:
        scene.render.engine = 'BLENDER_EEVEE_NEXT'
    scene.render.resolution_x = WIDTH
    scene.render.resolution_y = HEIGHT
    scene.render.resolution_percentage = 100
    scene.render.film_transparent = True
    scene.view_settings.view_transform = 'Standard'
    scene.view_settings.look = 'None'
    s = scene.render.image_settings
    s.file_format = 'WEBP'
    s.color_mode = 'RGBA'
    s.quality = WEBP_QUALITY
    eevee = scene.eevee
    for attr, value in (('taa_render_samples', 32), ('use_shadows', True), ('use_raytracing', False)):
        if hasattr(eevee, attr):
            setattr(eevee, attr, value)

    world = bpy.data.worlds.new('World')
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes['Background']
    bg.inputs['Color'].default_value = rgba('#e9e4dc')
    bg.inputs['Strength'].default_value = 0.9
    return scene


def stage(scene, ortho_scale=7.2, target=(0, 0, 0.6), sun_energy=3.2, sun_color='#fff4e2'):
    bpy.ops.object.empty_add(location=target)
    aim = bpy.context.active_object

    bpy.ops.object.camera_add(location=(target[0] + 9, target[1] - 9, target[2] + 7.6))
    cam = bpy.context.active_object
    cam.data.type = 'ORTHO'
    cam.data.ortho_scale = ortho_scale
    track = cam.constraints.new('TRACK_TO')
    track.target = aim
    track.track_axis = 'TRACK_NEGATIVE_Z'
    track.up_axis = 'UP_Y'
    scene.camera = cam

    bpy.ops.object.light_add(type='SUN', rotation=(math.radians(48), math.radians(12), math.radians(-35)))
    sun = bpy.context.active_object
    sun.data.energy = sun_energy
    sun.data.color = rgba(sun_color)[:3]
    sun.data.angle = math.radians(8)


# ---------------------------------------------------------------- scenes

def scene_station():
    """Day 1, Arrival: a seaside station platform at night."""
    scene = reset()
    slab(6.4, 4.0, mat('stone'), mat('wood_dark'))
    # sea along the back edge
    box((6.4, 1.1, 0.12), (0, 1.5, 0.02), mat('sea_deep'))
    box((6.4, 0.25, 0.13), (0, 0.9, 0.03), mat('sea'))
    # track bed + rails + sleepers
    box((6.4, 1.0, 0.06), (0, -0.2, 0.08), mat('muted'))
    for y in (-0.42, 0.02):
        box((6.4, 0.06, 0.06), (0, y, 0.14), mat('ink'))
    for i in range(13):
        box((0.12, 0.8, 0.04), (-3.0 + i * 0.5, -0.2, 0.11), mat('wood_dark'))
    # platform
    box((6.4, 1.3, 0.3), (0, -1.35, 0.2), mat('line'))
    box((6.4, 0.08, 0.31), (0, -0.7, 0.2), mat('gold'))
    # train carriage with lit windows
    box((3.4, 0.9, 1.0), (0.9, -0.2, 0.75), mat('night'))
    box((3.5, 1.0, 0.12), (0.9, -0.2, 1.31), mat('night_dark'))
    for i in range(5):
        box((0.42, 0.04, 0.36), (-0.4 + i * 0.62, -0.66, 0.85), mat('glow', glow=2.5))
    box((0.5, 0.04, 0.7), (2.35, -0.66, 0.68), mat('terracotta'))
    for x in (-0.3, 2.1):
        cyl(0.17, 0.12, (x, -0.66, 0.25), mat('ink'), verts=8, rot=(math.radians(90), 0, 0))
    # lamp post with a warm glow
    cyl(0.05, 1.7, (-1.9, -1.5, 1.2), mat('ink'), verts=6)
    box((0.26, 0.26, 0.26), (-1.9, -1.5, 2.1), mat('glow', glow=6))
    box((0.34, 0.34, 0.06), (-1.9, -1.5, 2.26), mat('ink'))
    # bench
    box((0.9, 0.3, 0.06), (-0.6, -1.75, 0.6), mat('wood'))
    box((0.9, 0.06, 0.3), (-0.6, -1.9, 0.78), mat('wood'))
    for x in (-0.95, -0.25):
        box((0.06, 0.26, 0.25), (x, -1.75, 0.45), mat('ink'))
    # a lone suitcase... that is not hers
    box((0.34, 0.16, 0.26), (0.4, -1.6, 0.48), mat('terracotta'))
    # station sign
    for x in (-2.85, -2.05):
        cyl(0.03, 0.9, (x, -1.85, 0.8), mat('ink'), verts=6)
    box((0.95, 0.06, 0.32), (-2.45, -1.85, 1.2), mat('blue'))
    box((0.7, 0.07, 0.06), (-2.45, -1.86, 1.2), mat('white'))
    tree(2.8, 1.3, 0.1, 1.2)
    tree(-2.9, 1.25, 0.1, 1.0)
    stage(scene, ortho_scale=9.4, target=(0, 0, 0.45), sun_energy=2.2, sun_color='#c9d6ff')
    return scene


def scene_blue_door():
    """Day 2, The Blue Door: a whitewashed wall by the harbor."""
    scene = reset()
    slab(6.0, 4.0, mat('stone'), mat('wood_dark'))
    # harbor water on the right + quay edge
    box((2.2, 4.0, 0.12), (2.0, 0, 0.02), mat('sea'))
    box((0.14, 4.0, 0.22), (0.86, 0, 0.1), mat('line'))
    # whitewashed house wall
    box((3.2, 0.5, 2.3), (-1.3, 0.9, 1.2), mat('white'))
    box((3.4, 0.7, 0.18), (-1.3, 0.9, 2.42), mat('terracotta'))
    # the blue door, its frame and step
    box((0.95, 0.08, 1.55), (-1.1, 0.62, 0.86), mat('blue'))
    box((1.15, 0.06, 0.12), (-1.1, 0.6, 1.68), mat('wood'))
    box((1.2, 0.5, 0.12), (-1.1, 0.35, 0.11), mat('line'))
    cyl(0.05, 0.05, (-0.78, 0.56, 0.9), mat('gold'), verts=8, rot=(math.radians(90), 0, 0))
    # window with shutters
    box((0.6, 0.06, 0.6), (-2.3, 0.62, 1.45), mat('sea_deep'))
    for x in (-2.72, -1.88):
        box((0.22, 0.06, 0.62), (x, 0.6, 1.45), mat('blue'))
    # plant pot by the door
    cyl(0.18, 0.3, (-0.25, 0.35, 0.2), mat('terracotta'), verts=8)
    ico(0.26, (-0.25, 0.35, 0.5), mat('leaf'))
    # the old key on the step
    bpy.ops.mesh.primitive_torus_add(major_radius=0.09, minor_radius=0.025, location=(-1.35, 0.3, 0.2),
                                     major_segments=10, minor_segments=4)
    _finish(bpy.context.active_object, mat('gold'))
    box((0.26, 0.04, 0.03), (-1.18, 0.3, 0.19), mat('gold'))
    # bollard and rope
    cyl(0.12, 0.35, (0.6, -1.0, 0.22), mat('ink'), verts=8)
    # little boat
    box((1.3, 0.55, 0.28), (2.0, -0.6, 0.2), mat('terracotta'))
    box((1.1, 0.4, 0.06), (2.0, -0.6, 0.36), mat('wood'))
    cyl(0.03, 1.0, (2.0, -0.6, 0.85), mat('wood_dark'), verts=6)
    box((0.04, 0.5, 0.6), (2.02, -0.62, 0.95), mat('cream'))
    # cobbles
    for i, (x, y) in enumerate([(-2.4, -0.8), (-1.6, -1.4), (-0.6, -0.9), (0.1, -1.6), (-2.0, -1.7)]):
        box((0.4, 0.3, 0.03), (x, y, 0.065), mat('line' if i % 2 else 'paper'))
    stage(scene, ortho_scale=9.6, target=(0, 0, 1.15))
    return scene


def scene_letter():
    """Day 3, The Letter: a table with an old radio and a sealed letter."""
    scene = reset()
    slab(5.2, 4.0, mat('wood'), mat('wood_dark'))
    # two walls make a room corner
    box((5.2, 0.2, 2.6), (0, 1.9, 1.35), mat('cream'))
    box((0.2, 4.0, 2.6), (-2.5, 0, 1.35), mat('paper'))
    # window with soft evening light
    box((1.3, 0.06, 1.0), (0.6, 1.78, 1.6), mat('sea', glow=0.8))
    box((1.45, 0.08, 0.08), (0.6, 1.77, 1.6), mat('wood_dark'))
    box((0.08, 0.08, 1.1), (0.6, 1.77, 1.6), mat('wood_dark'))
    box((1.5, 0.25, 0.08), (0.6, 1.72, 1.06), mat('wood_dark'))
    # rug
    box((2.6, 1.8, 0.03), (0.3, -0.2, 0.065), mat('terracotta'))
    box((2.3, 1.5, 0.035), (0.3, -0.2, 0.07), mat('gold'))
    # table
    box((1.9, 1.1, 0.1), (0.3, 0.2, 1.05), mat('wood_dark'))
    for x in (-0.55, 1.15):
        for y in (-0.25, 0.65):
            box((0.1, 0.1, 1.0), (x, y, 0.55), mat('wood_dark'))
    # old radio
    box((0.85, 0.42, 0.55), (-0.05, 0.4, 1.38), mat('wood'))
    cyl(0.17, 0.04, (-0.2, 0.18, 1.38), mat('stone'), verts=10, rot=(math.radians(90), 0, 0))
    for i in range(3):
        box((0.22, 0.03, 0.03), (0.2, 0.18, 1.28 + i * 0.09), mat('stone'))
    cyl(0.02, 0.7, (0.2, 0.5, 1.95), mat('ink'), verts=6, rot=(0, math.radians(35), 0))
    # the sealed letter
    box((0.6, 0.42, 0.025), (0.85, -0.05, 1.115), mat('cream'), rot=(0, 0, math.radians(-12)))
    cyl(0.07, 0.03, (0.85, -0.05, 1.14), mat('seal'), verts=10)
    # chair
    box((0.6, 0.6, 0.08), (0.4, -1.1, 0.6), mat('wood'))
    box((0.6, 0.08, 0.7), (0.4, -1.38, 0.95), mat('wood'))
    for x in (0.15, 0.65):
        for y in (-1.35, -0.85):
            box((0.07, 0.07, 0.55), (x, y, 0.33), mat('wood_dark'))
    # shelf with books on the side wall
    box((0.25, 1.4, 0.06), (-2.3, 0.2, 1.7), mat('wood_dark'))
    for i, c in enumerate(['blue', 'green', 'terracotta', 'gold']):
        box((0.2, 0.14, 0.38), (-2.3, -0.3 + i * 0.22, 1.92), mat(c))
    stage(scene, ortho_scale=8.4, target=(0, 0, 0.95))
    return scene



def lighthouse(x, y, z=0.0, s=1.0, lit=True):
    """White tower with terracotta bands, a gallery and a lantern room."""
    tiers = [(0.55, 0.0), (0.5, 0.6), (0.45, 1.2), (0.4, 1.8)]
    for i, (r, base) in enumerate(tiers):
        cyl(r * s, 0.6 * s, (x, y, z + (base + 0.3) * s), mat('terracotta' if i % 2 else 'white'), verts=10)
    cyl(0.55 * s, 0.08 * s, (x, y, z + 2.44 * s), mat('ink'), verts=10)
    cyl(0.3 * s, 0.4 * s, (x, y, z + 2.68 * s), mat('glow', glow=6) if lit else mat('sea'), verts=8)
    cone(0.42 * s, 0.0, 0.4 * s, (x, y, z + 3.08 * s), mat('terracotta'), verts=8)
    box((0.3 * s, 0.06 * s, 0.5 * s), (x + 0.2 * s, y - 0.5 * s, z + 0.3 * s), mat('blue'), rot=(0, 0, math.radians(-20)))


def person(x, y, body, hair, h=1.0, z=0.1):
    cyl(0.16 * h, 0.55 * h, (x, y, z + 0.28 * h), mat(body), verts=8)
    ico(0.14 * h, (x, y, z + 0.68 * h), mat('skin'))
    ico(0.15 * h, (x, y + 0.03, z + 0.74 * h), mat(hair))


def scene_lighthouse_night():
    """Day 4, The Message: the lighthouse on its rocky point at night."""
    scene = reset()
    slab(6.0, 4.0, mat('rock'), mat('wood_dark'))
    box((6.0, 2.2, 0.12), (0, 0.9, 0.02), mat('sea_deep'))
    box((2.4, 4.0, 0.121), (1.8, 0, 0.021), mat('sea_deep'))
    for (x, y, r) in [(-1.2, -0.9, 0.5), (-0.4, -1.4, 0.35), (-2.2, -1.3, 0.4), (-1.9, -0.3, 0.3), (0.2, -0.7, 0.28)]:
        ico(r, (x, y, 0.15), mat('stone'), subdiv=1)
    box((0.9, 0.7, 0.55), (-2.1, -1.2, 0.35), mat('white'))
    box((1.0, 0.8, 0.1), (-2.1, -1.2, 0.68), mat('terracotta'))
    box((0.2, 0.04, 0.2), (-2.1, -1.56, 0.4), mat('glow', glow=3))
    lighthouse(-1.0, -0.7, 0.1, 1.0, lit=True)
    # the beam: narrow at the lantern, widening out over the sea
    lantern = Vector((-1.0, -0.7, 2.78))
    direction = Vector((0.75, 0.65, -0.12)).normalized()
    length = 3.0
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.06, radius2=0.55, depth=length,
                                    location=lantern + direction * (length / 2 + 0.25))
    beam = bpy.context.active_object
    beam.rotation_euler = direction.to_track_quat('Z', 'Y').to_euler()
    _finish(beam, mat('glow', glow=2.2))
    stage(scene, ortho_scale=9.0, target=(0, 0, 1.2), sun_energy=1.8, sun_color='#b9c8ff')
    return scene


def scene_boat():
    """Day 5, The Boat: a rowing boat with a lantern on calm night water."""
    scene = reset()
    slab(6.0, 4.0, mat('sea_deep'), mat('night_dark'))
    for (x, y) in [(-2.2, 1.2), (1.9, -1.4), (2.3, 1.1), (-1.8, -1.3)]:
        box((0.7, 0.04, 0.02), (x, y, 0.07), mat('sea'))
    # rowing boat
    box((2.2, 0.9, 0.36), (0, 0, 0.26), mat('terracotta'))
    box((2.0, 0.7, 0.06), (0, 0, 0.44), mat('wood'))
    box((0.3, 0.9, 0.08), (0.5, 0, 0.5), mat('wood_dark'))
    box((0.3, 0.9, 0.08), (-0.55, 0, 0.5), mat('wood_dark'))
    for side in (-1, 1):
        box((1.6, 0.06, 0.05), (0.2, side * 0.62, 0.42), mat('wood_dark'), rot=(0, 0, math.radians(side * 12)))
    # lantern on a pole at the bow
    cyl(0.03, 1.0, (0.95, 0, 0.9), mat('ink'), verts=6)
    box((0.22, 0.22, 0.26), (0.95, 0, 1.45), mat('glow', glow=7))
    box((0.28, 0.28, 0.05), (0.95, 0, 1.6), mat('ink'))
    # Ana, and the folded map on the seat
    person(-0.55, 0.0, 'green', 'hair', h=1.25, z=0.48)
    box((0.36, 0.26, 0.03), (0.5, 0.1, 0.56), mat('cream'), rot=(0, 0, math.radians(15)))
    box((0.12, 0.1, 0.031), (0.46, 0.08, 0.57), mat('blue'))
    # the lighthouse far away on its islet
    ico(0.45, (-2.3, 1.4, 0.05), mat('rock'))
    lighthouse(-2.3, 1.4, 0.3, 0.45, lit=True)
    stage(scene, ortho_scale=8.6, target=(0, 0, 0.7), sun_energy=1.8, sun_color='#b9c8ff')
    return scene


def scene_suitcase():
    """Day 6, The Question: the open suitcase with a book and a photo."""
    scene = reset()
    slab(5.4, 3.6, mat('wood'), mat('wood_dark'))
    for i in range(6):
        box((5.4, 0.04, 0.012), (0, -1.5 + i * 0.6, 0.06), mat('wood_dark'))
    # suitcase base and open lid
    box((2.2, 1.4, 0.5), (0, -0.2, 0.32), mat('terracotta'))
    box((2.0, 1.2, 0.08), (0, -0.2, 0.55), mat('cream'))
    box((2.2, 0.12, 1.4), (0, 0.56, 1.25), mat('terracotta'), rot=(math.radians(-12), 0, 0))
    box((2.0, 0.06, 1.2), (0, 0.48, 1.24), mat('cream'), rot=(math.radians(-12), 0, 0))
    for x in (-0.6, 0.6):
        box((0.12, 1.42, 0.52), (x, -0.2, 0.32), mat('wood_dark'))
    box((0.5, 0.1, 0.08), (0, -0.92, 0.62), mat('wood_dark'))
    # book and framed photo inside
    box((0.7, 0.5, 0.14), (-0.45, -0.3, 0.66), mat('blue'))
    box((0.66, 0.46, 0.1), (-0.43, -0.3, 0.66), mat('white'))
    box((0.56, 0.06, 0.68), (0.45, -0.1, 0.95), mat('gold'), rot=(math.radians(-15), 0, 0))
    box((0.44, 0.065, 0.54), (0.45, -0.115, 0.95), mat('sea'), rot=(math.radians(-15), 0, 0))
    ico(0.08, (0.45, -0.13, 1.0), mat('skin'))
    # rope coil and lantern on the deck
    bpy.ops.mesh.primitive_torus_add(major_radius=0.32, minor_radius=0.07, location=(-1.9, -1.0, 0.13),
                                     major_segments=12, minor_segments=5)
    _finish(bpy.context.active_object, mat('cream'))
    box((0.24, 0.24, 0.32), (1.9, -1.0, 0.24), mat('glow', glow=3))
    box((0.3, 0.3, 0.05), (1.9, -1.0, 0.43), mat('ink'))
    stage(scene, ortho_scale=7.6, target=(0, 0, 0.6))
    return scene


def scene_reunion():
    """Day 7, The Lighthouse: morning, the suitcase home at the tower door."""
    scene = reset()
    slab(6.0, 4.0, mat('grass'), mat('wood_dark'))
    box((6.0, 1.3, 0.12), (0, 1.35, 0.02), mat('sea'))
    for (x, y) in [(-0.4, -0.6), (0.1, -1.0), (0.6, -1.4), (-0.9, -0.2)]:
        box((0.42, 0.34, 0.03), (x, y, 0.065), mat('paper'))
    lighthouse(-1.4, 0.2, 0.1, 1.0, lit=False)
    # Mia and her mother side by side, the suitcase beside them
    person(0.55, -0.55, 'blue', 'hair', h=1.0)
    person(0.95, -0.45, 'terracotta', 'muted', h=1.2)
    box((0.36, 0.18, 0.28), (0.15, -0.85, 0.24), mat('terracotta'))
    box((0.14, 0.04, 0.05), (0.15, -0.85, 0.42), mat('wood_dark'))
    tree(2.3, -1.2, 0.1, 1.2)
    tree(2.7, -0.4, 0.1, 0.9)
    for (x, y) in [(1.6, 0.3), (-2.5, -1.4), (2.0, -1.7)]:
        ico(0.12, (x, y, 0.16), mat('gold'))
    stage(scene, ortho_scale=9.0, target=(0, 0, 1.1), sun_energy=3.4, sun_color='#fff1d6')
    return scene


def emblem_lost_suitcase():
    """Story emblem for 'The Lost Suitcase': a suitcase on an islet by the lighthouse."""
    scene = reset()
    scene.render.resolution_x = 480
    scene.render.resolution_y = 360
    # round sea disc with a rocky islet
    cyl(2.3, 0.3, (0, 0, -0.1), mat('night_dark'), verts=16)
    cyl(2.3, 0.1, (0, 0, 0.1), mat('sea'), verts=16)
    cyl(1.55, 0.35, (0, 0, 0.12), mat('rock'), verts=10)
    cyl(1.45, 0.12, (0, 0, 0.32), mat('grass'), verts=10)
    for (x, y, r) in [(1.2, 0.9, 0.3), (-1.3, -0.7, 0.25), (0.9, -1.2, 0.22)]:
        ico(r, (x, y, 0.2), mat('stone'))
    lighthouse(-0.55, 0.75, 0.38, 0.7, lit=True)
    # the suitcase, front and centre, with travel stickers
    box((1.0, 0.45, 0.72), (0.6, -0.65, 0.74), mat('terracotta'))
    for x in (0.18, 0.72):
        box((0.1, 0.47, 0.74), (x + 0.15, -0.65, 0.74), mat('wood_dark'))
    box((0.36, 0.08, 0.06), (0.6, -0.65, 1.16), mat('wood_dark'))
    for (x, z, c) in [(0.45, 0.9, 'gold'), (0.33, 0.6, 'blue'), (0.6, 0.62, 'cream')]:
        box((0.16, 0.02, 0.12), (x + 0.15, -0.885, z), mat(c))
    tree(0.95, 0.75, 0.38, 0.85)
    stage(scene, ortho_scale=6.4, target=(0, 0, 1.05))
    return scene

SCENES = {
    'day-001': scene_station,
    'day-002': scene_blue_door,
    'day-003': scene_letter,
    'day-004': scene_lighthouse_night,
    'day-005': scene_boat,
    'day-006': scene_suitcase,
    'day-007': scene_reunion,
    'arc-lost-suitcase': emblem_lost_suitcase,
}


# ---------------------------------------------------------------- shared props (stories 2-4)

def loaf(x, y, z=0.1, s=1.0, rot=0.0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=5, radius=0.3 * s, location=(x, y, z + 0.12 * s))
    o = bpy.context.active_object
    o.scale = (1.4, 0.8, 0.55)
    o.rotation_euler = (0, 0, math.radians(rot))
    _finish(o, mat('bread'))


def cat(x, y, z=0.1, s=1.0, color='white', rot=0.0):
    body = box((0.5 * s, 0.28 * s, 0.26 * s), (x, y, z + 0.18 * s), mat(color), rot=(0, 0, math.radians(rot)))
    head = ico(0.17 * s, (x + 0.28 * s * math.cos(math.radians(rot)), y + 0.28 * s * math.sin(math.radians(rot)), z + 0.38 * s), mat(color))
    hx, hy = head.location.x, head.location.y
    for dy in (-0.08, 0.08):
        cone(0.05 * s, 0, 0.1 * s, (hx, hy + dy * s, z + 0.54 * s), mat(color), verts=4)
    cyl(0.03 * s, 0.4 * s, (x - 0.28 * s, y, z + 0.38 * s), mat(color), verts=6, rot=(0, math.radians(-25), 0))
    for dx in (-0.16, 0.16):
        box((0.06 * s, 0.06 * s, 0.1 * s), (x + dx * s, y, z + 0.05 * s), mat(color))
    return body


def dog(x, y, z=0.1, s=1.0, color='brown', rot=0.0):
    r = math.radians(rot)
    box((0.6 * s, 0.3 * s, 0.3 * s), (x, y, z + 0.28 * s), mat(color), rot=(0, 0, r))
    hx, hy = x + 0.36 * s * math.cos(r), y + 0.36 * s * math.sin(r)
    box((0.28 * s, 0.26 * s, 0.26 * s), (hx, hy, z + 0.48 * s), mat(color), rot=(0, 0, r))
    box((0.12 * s, 0.14 * s, 0.1 * s), (hx + 0.16 * s * math.cos(r), hy + 0.16 * s * math.sin(r), z + 0.44 * s), mat('ink'), rot=(0, 0, r))
    for side in (-1, 1):
        box((0.06 * s, 0.05 * s, 0.18 * s), (hx - 0.02 * s, hy + side * 0.15 * s, z + 0.5 * s), mat('wood_dark'), rot=(0, 0, r))
    for dx in (-0.2, 0.2):
        for dy in (-0.1, 0.1):
            box((0.08 * s, 0.08 * s, 0.16 * s), (x + dx * s, y + dy * s, z + 0.08 * s), mat(color))
    cyl(0.03 * s, 0.3 * s, (x - 0.36 * s * math.cos(r), y - 0.36 * s * math.sin(r), z + 0.5 * s), mat(color), verts=6,
        rot=(0, math.radians(35), r))


def cloud(x, y, z, s=1.0, color='cloud'):
    for dx, dy, dz, r in [(0, 0, 0, 0.45), (0.45, 0.05, -0.08, 0.35), (-0.45, -0.05, -0.1, 0.33), (0.15, 0.2, 0.18, 0.32)]:
        ico(r * s, (x + dx * s, y + dy * s, z + dz * s), mat(color))


def house(x, y, w, d, h, wall='white', roof='terracotta', door='blue'):
    box((w, d, h), (x, y, 0.1 + h / 2), mat(wall))
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=max(w, d) * 0.78, radius2=0, depth=h * 0.55,
                                    location=(x, y, 0.1 + h + h * 0.27), rotation=(0, 0, math.radians(45)))
    _finish(bpy.context.active_object, mat(roof))
    box((w * 0.22, 0.06, h * 0.5), (x, y - d / 2 - 0.02, 0.1 + h * 0.25), mat(door))


def balloon(x, y, z, color):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=6, radius=0.22, location=(x, y, z))
    o = bpy.context.active_object
    o.scale = (1, 1, 1.2)
    _finish(o, mat(color))
    cyl(0.008, z - 0.25, (x, y, (z - 0.25) / 2 + 0.05), mat('muted'), verts=4)


def cake(x, y, z=0.1, s=1.0, top='choc', cream='pink', candle=True):
    cyl(0.5 * s, 0.4 * s, (x, y, z + 0.2 * s), mat(top), verts=12)
    cyl(0.52 * s, 0.06 * s, (x, y, z + 0.38 * s), mat(cream), verts=12)
    if candle:
        cyl(0.03 * s, 0.25 * s, (x, y, z + 0.55 * s), mat('white'), verts=6)
        ico(0.05 * s, (x, y, z + 0.72 * s), mat('glow', glow=6))


def bus(x, y, z=0.1, s=1.0, color='red'):
    box((2.2 * s, 0.9 * s, 0.9 * s), (x, y, z + 0.6 * s), mat(color))
    box((2.1 * s, 0.92 * s, 0.3 * s), (x, y, z + 0.85 * s), mat('sea'))
    for i in range(5):
        box((0.04 * s, 0.94 * s, 0.3 * s), (x - 0.84 * s + i * 0.42 * s, y, z + 0.85 * s), mat(color))
    for dx in (-0.7, 0.7):
        for side in (-1, 1):
            cyl(0.17 * s, 0.1 * s, (x + dx * s, y + side * 0.46 * s, z + 0.15 * s), mat('ink'), verts=8,
                rot=(math.radians(90), 0, 0))


def car_prop(x, y, z=0.1, s=1.0, color='blue'):
    box((1.3 * s, 0.7 * s, 0.4 * s), (x, y, z + 0.35 * s), mat(color))
    box((0.7 * s, 0.66 * s, 0.32 * s), (x - 0.1 * s, y, z + 0.7 * s), mat('sea'))
    for dx in (-0.4, 0.4):
        for side in (-1, 1):
            cyl(0.14 * s, 0.08 * s, (x + dx * s, y + side * 0.36 * s, z + 0.14 * s), mat('ink'), verts=8,
                rot=(math.radians(90), 0, 0))


def rainbow_arc(radius, color, x=0.0, y=0.6, z=0.15, thick=0.07):
    """Upper half of a torus standing on the ground: one band of a rainbow."""
    import bmesh
    bpy.ops.mesh.primitive_torus_add(major_radius=radius, minor_radius=thick, location=(x, y, z),
                                     major_segments=24, minor_segments=4, rotation=(math.radians(90), 0, 0))
    o = bpy.context.active_object
    bm = bmesh.new()
    bm.from_mesh(o.data)
    world = o.matrix_world
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if (world @ v.co).z < z - thick], context='VERTS')
    bm.to_mesh(o.data)
    bm.free()
    _finish(o, mat(color))


def rain(xs, ys, z0=1.6, n=14, seed=3):
    import random
    rnd = random.Random(seed)
    for _ in range(n):
        x = rnd.uniform(*xs)
        y = rnd.uniform(*ys)
        z = rnd.uniform(0.6, z0)
        box((0.02, 0.02, 0.18), (x, y, z), mat('sea'))


# ---------------------------------------------------------------- Story 2: The Lost Recipe

def scene_bakery():
    scene = reset()
    slab(6.0, 4.0, mat('stone'), mat('wood_dark'))
    box((3.6, 1.2, 1.9), (-0.3, 0.9, 1.05), mat('cream'))
    for i in range(6):
        box((0.6, 0.5, 0.08), (-1.8 + i * 0.6, 0.15, 1.75), mat('terracotta' if i % 2 else 'white'),
            rot=(math.radians(-20), 0, 0))
    box((1.6, 0.06, 0.9), (-0.9, 0.28, 0.8), mat('sea'))
    box((0.6, 0.06, 1.2), (0.85, 0.28, 0.7), mat('blue'))
    box((1.7, 0.4, 0.08), (-0.9, 0.1, 0.4), mat('wood_dark'))
    for i, x in enumerate([-1.45, -1.0, -0.55]):
        loaf(x, 0.1, 0.35, 0.8, rot=i * 20)
    box((1.4, 0.06, 0.35), (-0.3, 0.26, 2.25), mat('wood'))
    loaf(-0.3, 0.2, 2.1, 0.7)
    tree(2.4, 1.0, 0.1, 1.2)
    box((0.5, 0.5, 0.5), (2.0, -1.0, 0.35), mat('wood'))
    loaf(2.0, -1.0, 0.55, 0.7)
    stage(scene, ortho_scale=8.8, target=(0, 0, 1.0))
    return scene


def scene_flour():
    scene = reset()
    slab(5.4, 4.0, mat('line'), mat('wood_dark'))
    for i in range(5):
        box((5.4, 0.04, 0.012), (0, -1.6 + i * 0.8, 0.06), mat('stone'))
    box((5.4, 0.2, 2.2), (0, 1.9, 1.15), mat('cream'))
    box((2.2, 0.8, 1.0), (-1.0, 1.4, 0.6), mat('wood'))
    box((2.3, 0.85, 0.08), (-1.0, 1.4, 1.12), mat('stone'))
    box((0.5, 0.4, 0.6), (-1.3, 1.4, 1.46), mat('cream'))
    ico(0.9, (0.4, -0.3, -0.25), mat('white'), subdiv=2)
    for (x, y) in [(1.3, -1.0), (1.6, -0.4), (-0.6, -1.2)]:
        ico(0.15, (x, y, 0.08), mat('white'))
    cat(0.5, -0.4, 0.35, 1.2, color='white', rot=-30)
    box((0.5, 0.35, 0.6), (1.7, 0.6, 0.4), mat('cream'), rot=(0, math.radians(80), 0))
    stage(scene, ortho_scale=7.6, target=(0, 0, 0.8))
    return scene


def scene_tree_cat():
    scene = reset()
    slab(5.6, 4.0, mat('grass'), mat('wood_dark'))
    cyl(0.25, 2.0, (0, 0.2, 1.1), mat('wood_dark'), verts=8)
    box((1.6, 0.16, 0.14), (0.75, -0.1, 1.45), mat('wood_dark'), rot=(0, math.radians(-12), math.radians(-25)))
    for (x, y, z, r) in [(-0.1, 0.4, 2.6, 1.0), (-0.8, 0.2, 2.25, 0.7), (0.5, 0.8, 2.3, 0.6)]:
        ico(r, (x, y, z), mat('leaf'))
    cat(1.25, -0.45, 1.5, 0.9, color='white', rot=200)
    box((0.22, 0.03, 0.16), (1.0, -0.62, 1.72), mat('cream'))
    for (x, y) in [(-2.0, -1.2), (-1.4, -1.5), (1.8, -1.3), (2.2, -0.8)]:
        cyl(0.04, 0.3, (x, y, 0.25), mat('leaf'), verts=5)
        ico(0.1, (x, y, 0.42), mat('pink'))
    box((5.6, 0.1, 0.5), (0, 1.95, 0.35), mat('wood'))
    stage(scene, ortho_scale=8.6, target=(0, 0, 1.3))
    return scene


def scene_note():
    scene = reset()
    slab(4.6, 3.4, mat('wood'), mat('wood_dark'))
    box((2.0, 1.4, 0.03), (-0.2, 0.0, 0.07), mat('cream'), rot=(0, 0, math.radians(-8)))
    for i in range(5):
        box((1.4 - (0.4 if i == 4 else 0), 0.05, 0.01), (-0.3, 0.45 - i * 0.22, 0.09), mat('wood_dark'),
            rot=(0, 0, math.radians(-8)))
    cyl(0.04, 1.3, (1.3, -0.6, 0.12), mat('blue'), verts=6, rot=(math.radians(90), 0, math.radians(60)))
    for dx in (-0.2, 0.2):
        bpy.ops.mesh.primitive_torus_add(major_radius=0.17, minor_radius=0.025, location=(1.2 + dx, 0.7, 0.1),
                                         major_segments=12, minor_segments=4)
        _finish(bpy.context.active_object, mat('gold'))
    cyl(0.25, 0.4, (-1.7, 1.0, 0.3), mat('terracotta'), verts=8)
    ico(0.3, (-1.7, 1.0, 0.65), mat('leaf'))
    stage(scene, ortho_scale=6.0, target=(0, 0, 0.3))
    return scene


def scene_blue_room():
    scene = reset()
    slab(5.0, 4.0, mat('wood'), mat('wood_dark'))
    box((5.0, 0.2, 2.6), (0, 1.9, 1.35), mat('night'))
    box((0.2, 4.0, 2.6), (-2.4, 0, 1.35), mat('night_dark'))
    box((2.4, 1.4, 0.4), (0.3, 0.9, 0.5), mat('wood_dark'))
    box((2.3, 1.3, 0.2), (0.3, 0.9, 0.8), mat('white'))
    box((0.6, 1.2, 0.15), (-0.7, 0.9, 0.95), mat('cream'))
    box((0.9, 0.6, 0.4), (0.6, -0.1, 0.3), mat('wood'))
    box((0.92, 0.62, 0.06), (0.6, -0.1, 0.52), mat('wood_dark'))
    box((0.5, 0.5, 0.6), (2.0, 1.4, 0.4), mat('wood_dark'))
    cyl(0.05, 0.4, (2.0, 1.4, 0.9), mat('ink'), verts=6)
    cone(0.25, 0.12, 0.3, (2.0, 1.4, 1.2), mat('glow', glow=5), verts=8)
    stage(scene, ortho_scale=7.4, target=(0, 0, 0.9), sun_energy=1.6, sun_color='#b9c8ff')
    return scene


def scene_collar():
    scene = reset()
    slab(4.6, 3.6, mat('wood'), mat('wood_dark'))
    cyl(1.5, 0.04, (0, 0, 0.08), mat('terracotta'), verts=16)
    cyl(1.2, 0.045, (0, 0, 0.085), mat('gold'), verts=16)
    cat(0, 0, 0.1, 2.0, color='white', rot=-20)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.2, minor_radius=0.04, location=(0.52, -0.2, 0.75),
                                     major_segments=12, minor_segments=4, rotation=(0, math.radians(90), math.radians(-20)))
    _finish(bpy.context.active_object, mat('red'))
    bpy.ops.mesh.primitive_torus_add(major_radius=0.07, minor_radius=0.02, location=(0.6, -0.25, 0.48),
                                     major_segments=10, minor_segments=4, rotation=(math.radians(90), 0, 0))
    _finish(bpy.context.active_object, mat('gold'))
    box((0.04, 0.03, 0.18), (0.6, -0.25, 0.36), mat('gold'))
    box((0.8, 0.6, 0.5), (-1.6, 1.0, 0.35), mat('wood_dark'))
    box((0.82, 0.62, 0.05), (-1.6, 1.0, 0.62), mat('wood'))
    stage(scene, ortho_scale=6.4, target=(0, 0, 0.6))
    return scene


def scene_baking():
    scene = reset()
    slab(5.6, 4.0, mat('stone'), mat('wood_dark'))
    box((5.6, 0.2, 2.4), (0, 1.9, 1.25), mat('cream'))
    box((1.4, 1.0, 1.4), (-1.6, 1.3, 0.8), mat('rock'))
    box((0.9, 0.06, 0.6), (-1.6, 0.78, 0.8), mat('glow', glow=4))
    box((2.4, 0.8, 0.9), (0.9, 1.3, 0.55), mat('wood'))
    box((2.5, 0.85, 0.08), (0.9, 1.3, 1.02), mat('wood_dark'))
    for i, x in enumerate([0.2, 0.75, 1.3]):
        loaf(x, 1.3, 0.95, 0.8, rot=i * 25)
    person(-0.4, -0.3, 'terracotta', 'hair', h=1.4)
    person(0.3, -0.5, 'blue', 'hair', h=1.0)
    cat(1.4, -0.7, 0.1, 0.9, color='white', rot=150)
    stage(scene, ortho_scale=8.2, target=(0, 0, 0.9))
    return scene


def emblem_lost_recipe():
    scene = reset()
    scene.render.resolution_x = 480
    scene.render.resolution_y = 360
    cyl(2.0, 0.3, (0, 0, -0.1), mat('wood_dark'), verts=16)
    cyl(2.0, 0.1, (0, 0, 0.1), mat('wood'), verts=16)
    cyl(1.3, 0.04, (0, 0, 0.17), mat('cream'), verts=16)
    loaf(-0.2, 0.15, 0.1, 2.0, rot=20)
    cat(0.75, -0.55, 0.15, 1.2, color='white', rot=150)
    for (x, y) in [(1.1, 0.8), (-1.2, -0.6)]:
        ico(0.12, (x, y, 0.22), mat('white'))
    stage(scene, ortho_scale=5.0, target=(0, 0, 0.45))
    return scene


# ---------------------------------------------------------------- Story 3: The Storm

def scene_grey_garden():
    scene = reset()
    slab(5.6, 4.0, mat('grass'), mat('wood_dark'))
    box((1.0, 0.8, 0.7), (-1.3, 0.8, 0.45), mat('wood'))
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.8, radius2=0, depth=0.5, location=(-1.3, 0.8, 1.05),
                                    rotation=(0, 0, math.radians(45)))
    _finish(bpy.context.active_object, mat('terracotta'))
    box((0.35, 0.06, 0.45), (-1.3, 0.38, 0.35), mat('ink'))
    dog(0.3, -0.2, 0.1, 1.3, rot=-30)
    person(1.3, 0.4, 'green', 'hair', h=1.3)
    cloud(-0.5, 0.6, 2.8, 1.2)
    cloud(1.4, 0.2, 2.6, 0.9)
    rain((-1.5, 1.8), (-1.0, 1.0), z0=2.2, n=10)
    stage(scene, ortho_scale=8.6, target=(0, 0, 1.3))
    return scene


def scene_wind():
    scene = reset()
    slab(5.6, 4.0, mat('grass'), mat('wood_dark'))
    house(-0.9, 0.6, 2.0, 1.6, 1.4, wall='white', roof='terracotta', door='blue')
    box((0.44, 0.06, 0.7), (-0.5, -0.4, 0.45), mat('blue'), rot=(0, 0, math.radians(-70)))
    cyl(0.12, 1.6, (1.6, 0.3, 0.9), mat('wood_dark'), verts=6, rot=(0, math.radians(18), 0))
    ico(0.7, (1.95, 0.3, 1.9), mat('leaf'))
    cloud(0.5, 0.8, 3.0, 1.2, color='night')
    bolt = [(0.6, 0.6, 2.6), (0.4, 0.6, 2.1), (0.7, 0.6, 2.0), (0.45, 0.6, 1.4)]
    for (a, b) in zip(bolt, bolt[1:]):
        mid = tuple((p + q) / 2 for p, q in zip(a, b))
        length = math.dist(a, b)
        angle = math.atan2(b[0] - a[0], a[2] - b[2])
        box((0.08, 0.08, length), mid, mat('glow', glow=6), rot=(0, angle, 0))
    rain((-2.2, 2.2), (-1.4, 1.2), z0=2.4, n=14, seed=5)
    stage(scene, ortho_scale=8.8, target=(0, 0, 1.3), sun_energy=1.8, sun_color='#b9c8ff')
    return scene


def scene_park():
    scene = reset()
    slab(5.6, 4.0, mat('grass'), mat('wood_dark'))
    box((5.6, 1.0, 0.03), (0, -0.6, 0.065), mat('stone'))
    for (x, y, r) in [(-1.6, -0.5, 0.45), (0.9, -0.8, 0.35), (2.0, -0.4, 0.3)]:
        cyl(r, 0.02, (x, y, 0.09), mat('sea'), verts=10)
    box((1.4, 0.4, 0.08), (-0.6, 0.6, 0.5), mat('wood'))
    box((1.4, 0.08, 0.4), (-0.6, 0.8, 0.75), mat('wood'))
    for x in (-1.2, 0.0):
        box((0.08, 0.36, 0.4), (x, 0.6, 0.3), mat('ink'))
    cyl(0.05, 2.0, (1.6, 0.9, 1.1), mat('ink'), verts=6)
    box((0.3, 0.3, 0.3), (1.6, 0.9, 2.15), mat('glow', glow=4))
    cone(0.65, 0.0, 0.35, (0.6, -0.2, 1.2), mat('red'), verts=8)
    cyl(0.025, 1.0, (0.6, -0.2, 0.7), mat('ink'), verts=4)
    tree(-2.2, 1.3, 0.1, 1.3)
    rain((-2.2, 2.2), (-1.4, 1.4), z0=2.2, n=14, seed=8)
    stage(scene, ortho_scale=8.4, target=(0, 0, 1.0), sun_energy=2.2, sun_color='#c9d6ff')
    return scene


def scene_river_bridge():
    scene = reset()
    slab(5.6, 4.0, mat('grass'), mat('wood_dark'))
    box((1.8, 4.0, 0.12), (0, 0, 0.03), mat('sea_deep'))
    for (x, y) in [(-0.3, -1.4), (0.4, 0.6), (-0.2, 1.4)]:
        box((0.6, 0.04, 0.02), (x, y, 0.1), mat('sea'))
    box((2.6, 1.0, 0.25), (0, 0, 1.0), mat('stone'))
    for x in (-1.15, 1.15):
        box((0.35, 1.0, 1.0), (x, 0, 0.55), mat('stone'))
    for x in (-1.2, -0.6, 0.0, 0.6, 1.2):
        box((0.08, 0.08, 0.35), (x, -0.46, 1.3), mat('rock'))
    box((2.6, 0.06, 0.06), (0, -0.46, 1.45), mat('rock'))
    dog(-0.55, -0.75, 0.1, 0.9, color='wood_dark', rot=-20)
    person(-1.9, -0.8, 'green', 'hair', h=1.2)
    stage(scene, ortho_scale=8.4, target=(0, 0, 0.8))
    return scene


def scene_car():
    scene = reset()
    slab(5.6, 4.0, mat('grass'), mat('wood_dark'))
    box((5.6, 1.6, 0.12), (0, 1.0, 0.03), mat('sea_deep'))
    box((5.6, 1.4, 0.3), (0, -0.4, 0.25), mat('stone'))
    for x in (-2.4, -1.2, 0.0, 1.2, 2.4):
        box((0.1, 0.1, 0.35), (x, 0.28, 0.55), mat('rock'))
    car_prop(-0.3, -0.4, 0.4, 1.2, color='blue')
    box((0.5, 0.4, 0.08), (0.9, -0.5, 0.45), mat('terracotta'))
    box((0.5, 0.06, 0.3), (0.9, -0.68, 0.6), mat('terracotta'))
    person(1.6, -0.6, 'muted', 'hair', h=1.3, z=0.4)
    rain((-2.2, 2.2), (-1.4, 1.4), z0=2.0, n=12, seed=11)
    stage(scene, ortho_scale=8.0, target=(0, 0, 0.9), sun_energy=2.2, sun_color='#c9d6ff')
    return scene


def scene_fireplace():
    scene = reset()
    slab(5.0, 4.0, mat('wood'), mat('wood_dark'))
    box((5.0, 0.2, 2.6), (0, 1.9, 1.35), mat('cream'))
    box((1.8, 0.6, 1.6), (-0.6, 1.5, 0.9), mat('rock'))
    box((1.0, 0.3, 0.8), (-0.6, 1.2, 0.5), mat('ink'))
    for dx in (-0.2, 0.0, 0.2):
        cone(0.14, 0, 0.4, (-0.6 + dx, 1.15, 0.35), mat('glow', glow=6), verts=5)
    cyl(1.0, 0.04, (-0.2, 0.0, 0.08), mat('terracotta'), verts=12)
    dog(-0.2, 0.0, 0.1, 1.1, color='brown', rot=10)
    box((1.0, 0.7, 0.6), (1.5, 0.3, 0.4), mat('wood_dark'))
    cyl(0.25, 0.3, (1.5, 0.3, 0.85), mat('stone'), verts=10)
    ico(0.12, (1.5, 0.3, 1.1), mat('cloud'))
    stage(scene, ortho_scale=7.6, target=(0, 0, 0.9))
    return scene


def scene_rainbow():
    scene = reset()
    slab(5.6, 4.0, mat('grass'), mat('wood_dark'))
    for i, color in enumerate(['red', 'gold', 'leaf', 'blue']):
        rainbow_arc(2.2 - i * 0.18, color, y=1.2, z=0.1, thick=0.09)
    ico(0.4, (2.0, 1.6, 2.8), mat('gold', glow=3))
    person(-0.4, -0.3, 'green', 'hair', h=1.3)
    dog(0.4, -0.5, 0.1, 1.0, color='brown', rot=150)
    for (x, y) in [(-2.0, -1.2), (1.8, -1.4), (2.3, -0.6)]:
        cyl(0.04, 0.3, (x, y, 0.25), mat('leaf'), verts=5)
        ico(0.1, (x, y, 0.42), mat('gold'))
    stage(scene, ortho_scale=8.6, target=(0, 0, 1.2), sun_energy=3.6, sun_color='#fff1d6')
    return scene


def emblem_storm():
    scene = reset()
    scene.render.resolution_x = 480
    scene.render.resolution_y = 360
    cyl(2.0, 0.3, (0, 0, -0.1), mat('wood_dark'), verts=16)
    cyl(2.0, 0.1, (0, 0, 0.1), mat('grass'), verts=16)
    for i, color in enumerate(['red', 'gold', 'leaf', 'blue']):
        rainbow_arc(1.7 - i * 0.15, color, y=0.6, z=0.15)
    dog(0.1, -0.3, 0.15, 1.4, color='brown', rot=-30)
    cyl(0.025, 1.4, (-0.5, -0.4, 0.85), mat('ink'), verts=4)
    cone(0.75, 0.0, 0.35, (-0.5, -0.4, 1.55), mat('red'), verts=8)
    stage(scene, ortho_scale=5.2, target=(0, 0, 0.8))
    return scene


# ---------------------------------------------------------------- Story 4: The Birthday Cake

def scene_bus_stop():
    scene = reset()
    slab(6.0, 4.0, mat('stone'), mat('wood_dark'))
    box((6.0, 1.6, 0.03), (0, -0.4, 0.065), mat('rock'))
    for x in (-2.4, -1.2, 0.0, 1.2, 2.4):
        box((0.5, 0.08, 0.01), (x, -0.4, 0.085), mat('white'))
    bus(0.2, -0.4, 0.1, 1.1, color='red')
    box((1.4, 0.06, 1.2), (-1.8, 1.1, 0.75), mat('sea'))
    box((1.5, 0.6, 0.06), (-1.8, 0.85, 1.38), mat('blue'))
    box((0.06, 0.06, 1.6), (1.9, 0.8, 0.9), mat('ink'))
    box((0.5, 0.06, 0.3), (1.9, 0.78, 1.6), mat('gold'))
    person(-1.8, 0.7, 'pink', 'hair', h=1.2)
    stage(scene, ortho_scale=8.8, target=(0, 0, 0.9))
    return scene


def scene_city_square():
    scene = reset()
    slab(6.0, 4.0, mat('stone'), mat('wood_dark'))
    for i in range(4):
        box((6.0, 0.03, 0.01), (0, -1.5 + i * 1.0, 0.065), mat('rock'))
    box((0.9, 0.9, 3.0), (0, 1.0, 1.6), mat('cream'))
    cone(0.7, 0.0, 0.7, (0, 1.0, 3.45), mat('terracotta'), verts=4)
    cyl(0.32, 0.06, (0, 0.53, 2.6), mat('white'), verts=16, rot=(math.radians(90), 0, 0))
    box((0.04, 0.02, 0.22), (0, 0.49, 2.66), mat('ink'))
    box((0.16, 0.02, 0.04), (0.06, 0.49, 2.6), mat('ink'))
    for (x, w, h, c) in [(-1.9, 1.2, 1.8, 'pink'), (1.9, 1.2, 2.2, 'blue'), (-2.6, 0.7, 1.2, 'gold')]:
        box((w, 1.0, h), (x, 1.2, 0.1 + h / 2), mat(c))
        for k in range(int(h // 0.6)):
            box((w * 0.6, 0.04, 0.25), (x, 0.69, 0.5 + k * 0.6), mat('sea'))
    for (x, y, c) in [(-0.9, -0.6, 'pink'), (0.7, -0.9, 'green'), (1.5, -0.2, 'terracotta')]:
        person(x, y, c, 'hair', h=1.0)
    stage(scene, ortho_scale=9.4, target=(0, 0, 1.5))
    return scene


def scene_cake_shop():
    scene = reset()
    slab(5.0, 3.6, mat('pink'), mat('wood_dark'))
    box((5.0, 0.2, 2.2), (0, 1.7, 1.15), mat('cream'))
    box((3.4, 0.9, 1.0), (0, 0.3, 0.6), mat('wood'))
    box((3.5, 0.95, 0.06), (0, 0.3, 1.13), mat('white'))
    cake(-0.8, 0.3, 1.13, 1.0, top='choc', cream='choc', candle=False)
    cake(0.8, 0.3, 1.13, 1.0, top='white', cream='pink', candle=False)
    for dx in (-0.25, 0.0, 0.25):
        ico(0.07, (0.8 + dx, 0.3 + dx * 0.4, 1.63), mat('red'))
    for x in (-0.8, 0.8):
        bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.62, depth=0.9, location=(x, 0.3, 1.6))
        dome = bpy.context.active_object
        _finish(dome, mat('sea'))
        dome.display_type = 'WIRE'
        dome.hide_render = True
    person(1.8, 1.0, 'terracotta', 'hair', h=1.3)
    stage(scene, ortho_scale=7.0, target=(0, 0, 1.0))
    return scene


def scene_empty_bag():
    scene = reset()
    slab(4.6, 3.4, mat('wood'), mat('wood_dark'))
    box((1.2, 0.6, 0.8), (-0.6, 0.0, 0.5), mat('pink'))
    box((1.0, 0.45, 0.05), (-0.6, 0.0, 0.88), mat('ink'))
    bpy.ops.mesh.primitive_torus_add(major_radius=0.35, minor_radius=0.04, location=(-0.6, 0.0, 1.0),
                                     major_segments=12, minor_segments=4, rotation=(math.radians(90), 0, 0))
    _finish(bpy.context.active_object, mat('pink'))
    box((0.9, 0.9, 0.5), (1.0, 0.3, 0.35), mat('white'))
    box((0.92, 0.92, 0.06), (1.0, 0.3, 0.63), mat('pink'))
    box((0.9, 0.06, 0.04), (1.0, 0.3, 0.67), mat('gold'))
    for (x, y) in [(0.2, -0.9), (0.5, -1.1)]:
        cyl(0.1, 0.03, (x, y, 0.1), mat('gold'), verts=10)
    stage(scene, ortho_scale=6.0, target=(0, 0, 0.5))
    return scene


def scene_bus_seat():
    scene = reset()
    slab(5.0, 3.6, mat('rock'), mat('wood_dark'))
    box((5.0, 0.2, 2.2), (0, 1.7, 1.15), mat('red'))
    for x in (-1.5, 0.0, 1.5):
        box((1.0, 0.06, 0.6), (x, 1.58, 1.5), mat('sea'))
    for x in (-1.2, 0.8):
        box((1.1, 0.8, 0.12), (x, 0.4, 0.6), mat('blue'))
        box((1.1, 0.12, 0.8), (x, 0.82, 0.95), mat('blue'))
        box((0.1, 0.6, 0.5), (x, 0.4, 0.3), mat('ink'))
    box((0.4, 0.28, 0.06), (0.9, 0.35, 0.7), mat('wood_dark'))
    cyl(0.04, 2.2, (-0.2, -0.6, 1.2), mat('gold'), verts=6)
    stage(scene, ortho_scale=6.8, target=(0, 0, 0.9))
    return scene


def scene_party():
    scene = reset()
    slab(5.4, 4.0, mat('wood'), mat('wood_dark'))
    box((5.4, 0.2, 2.4), (0, 1.9, 1.25), mat('cream'))
    for i, c in enumerate(['red', 'blue', 'gold', 'green', 'pink']):
        box((0.3, 0.04, 0.3), (-2.0 + i * 1.0, 1.78, 2.2), mat(c), rot=(0, math.radians(45), 0))
    box((2.0, 1.2, 0.08), (0, 0.2, 0.8), mat('white'))
    for (x, y) in [(-0.85, -0.3), (0.85, -0.3), (-0.85, 0.7), (0.85, 0.7)]:
        box((0.08, 0.08, 0.7), (x, y, 0.42), mat('wood_dark'))
    cake(0, 0.2, 0.84, 0.9)
    for (x, y, c) in [(-1.8, 1.2, 'red'), (-1.5, 0.9, 'blue'), (1.7, 1.1, 'gold'), (2.0, 0.8, 'pink')]:
        balloon(x, y, 1.9, c)
    person(-1.2, -0.8, 'pink', 'hair', h=1.2)
    person(1.2, -0.9, 'green', 'hair', h=1.2)
    stage(scene, ortho_scale=8.0, target=(0, 0, 1.1))
    return scene


def scene_night_walk():
    scene = reset()
    slab(5.6, 4.0, mat('night_dark'), mat('wood_dark'))
    box((5.6, 1.2, 0.03), (0, -0.4, 0.065), mat('rock'))
    for (x, h) in [(-1.8, 1.4), (-0.5, 1.8), (1.0, 1.3)]:
        box((1.1, 0.9, h), (x, 1.2, 0.1 + h / 2), mat('night'))
        box((0.3, 0.04, 0.3), (x - 0.2, 0.74, 0.1 + h * 0.6), mat('glow', glow=3))
    cyl(0.04, 1.8, (2.2, 0.4, 1.0), mat('ink'), verts=6)
    box((0.25, 0.25, 0.25), (2.2, 0.4, 2.0), mat('glow', glow=5))
    ico(0.4, (1.4, 1.8, 2.7), mat('cream', glow=2))
    import random
    rnd = random.Random(4)
    for _ in range(14):
        ico(0.05, (rnd.uniform(-2.6, 2.6), rnd.uniform(1.2, 2.0), rnd.uniform(2.6, 3.6)), mat('glow', glow=5))
    person(0.4, -0.4, 'pink', 'hair', h=1.2)
    stage(scene, ortho_scale=8.6, target=(0, 0, 1.4), sun_energy=1.6, sun_color='#b9c8ff')
    return scene


def emblem_birthday_cake():
    scene = reset()
    scene.render.resolution_x = 480
    scene.render.resolution_y = 360
    cyl(2.0, 0.3, (0, 0, -0.1), mat('wood_dark'), verts=16)
    cyl(2.0, 0.1, (0, 0, 0.1), mat('pink'), verts=16)
    cyl(1.0, 0.06, (0, 0, 0.18), mat('white'), verts=16)
    cake(0, 0, 0.18, 1.6)
    balloon(-1.2, 0.7, 1.9, 'blue')
    balloon(1.25, 0.5, 2.1, 'gold')
    stage(scene, ortho_scale=5.4, target=(0, 0, 0.95))
    return scene


SCENES.update({
    'day-008': scene_bakery, 'day-009': scene_flour, 'day-010': scene_tree_cat, 'day-011': scene_note,
    'day-012': scene_blue_room, 'day-013': scene_collar, 'day-014': scene_baking,
    'day-015': scene_grey_garden, 'day-016': scene_wind, 'day-017': scene_park, 'day-018': scene_river_bridge,
    'day-019': scene_car, 'day-020': scene_fireplace, 'day-021': scene_rainbow,
    'day-022': scene_bus_stop, 'day-023': scene_city_square, 'day-024': scene_cake_shop, 'day-025': scene_empty_bag,
    'day-026': scene_bus_seat, 'day-027': scene_party, 'day-028': scene_night_walk,
    'arc-lost-recipe': emblem_lost_recipe, 'arc-storm': emblem_storm, 'arc-birthday-cake': emblem_birthday_cake,
})


def main():
    args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    names = args or list(SCENES)
    os.makedirs(OUT_DIR, exist_ok=True)
    for name in names:
        scene = SCENES[name]()
        path = os.path.join(OUT_DIR, f'{name}.webp')
        scene.render.filepath = path
        bpy.ops.render.render(write_still=True)
        size_kb = os.path.getsize(path) / 1024
        flag = '' if size_kb <= 40 else '  <-- over 40 KB budget'
        print(f'[render-scenes] {name}.webp {size_kb:.1f} KB{flag}')


main()
