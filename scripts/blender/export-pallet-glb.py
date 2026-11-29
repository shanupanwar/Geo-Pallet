import bpy, sys
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:]
out=args[0]
TEX=int(args[1]) if len(args)>1 else 1024  # biggest texture size kept (2048 = sharper wood, bigger file)
sc=bpy.context.scene
# drop ground planes, hidden objects, lights and cameras
for o in list(sc.objects):
    drop=o.type in ('CAMERA','LIGHT','EMPTY') and not o.children
    if o.type=='MESH':
        pts=[o.matrix_world @ Vector(c) for c in o.bound_box]
        ext=[max(v[i] for v in pts)-min(v[i] for v in pts) for i in range(3)]
        flat = min(ext) < max(ext) * 0.002 and len(o.data.polygons) <= 12
        if o.name.lower().startswith('plane') or flat or not o.visible_get():
            print('DROP', o.name, [round(e,3) for e in ext])
            drop=True
    elif o.type not in ('MESH','EMPTY'):
        drop=True
    if drop:
        bpy.data.objects.remove(o, do_unlink=True)
# drop stray nails that are not inside the pallet's wood
wood=[o for o in sc.objects if o.type=='MESH' and not o.name.lower().startswith('cylinder')]
if wood:
    pts=[o.matrix_world @ Vector(c) for o in wood for c in o.bound_box]
    lo=Vector([min(p[i] for p in pts) for i in range(3)]); hi=Vector([max(p[i] for p in pts) for i in range(3)])
    pad=(hi-lo)*0.03
    removed=0
    for o in [o for o in sc.objects if o.type=='MESH' and o.name.lower().startswith('cylinder')]:
        c=sum((o.matrix_world @ Vector(v) for v in o.bound_box), Vector())/8
        if any(c[i] < lo[i]-pad[i] or c[i] > hi[i]+pad[i] for i in range(3)):
            bpy.data.objects.remove(o, do_unlink=True); removed+=1
    print('STRAY_NAILS_REMOVED', removed)
# straighten a pallet that sits at an angle in the scene (turned or tilted): line its biggest piece up
# with the axes, and turn every piece the same way around that piece's centre
import math
from mathutils import Matrix
meshes=[o for o in sc.objects if o.type=='MESH']
if meshes:
    ref=max(meshes, key=lambda o: o.dimensions.x*o.dimensions.y*o.dimensions.z)
    R=ref.matrix_world.to_3x3().normalized()
    S=Matrix.Identity(3)
    used=set()
    for c in range(3):
        col=[R[r][c] for r in range(3)]
        order=sorted(range(3), key=lambda r: -abs(col[r]))
        r=next(r for r in order if r not in used); used.add(r)
        for k in range(3): S[k][c]=0.0
        S[r][c]=1.0 if col[r]>0 else -1.0
    delta=S @ R.inverted()
    ang=math.degrees(delta.to_quaternion().angle)
    if ang>0.3:
        centre=sum((ref.matrix_world @ Vector(c) for c in ref.bound_box), Vector())/8
        M=Matrix.Translation(centre) @ delta.to_4x4() @ Matrix.Translation(-centre)
        for o in meshes:
            o.matrix_world = M @ o.matrix_world
        bpy.context.view_layer.update()
        print('STRAIGHTENED', round(ang,1))
# a pallet modelled as one joined piece: split it into its separate boards / blocks
for o in [o for o in sc.objects if o.type=='MESH' and not o.name.lower().startswith('cylinder')]:
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    bpy.context.view_layer.objects.active=o
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.separate(type='LOOSE')
    bpy.ops.object.mode_set(mode='OBJECT')
print('WOOD_PIECES', len([o for o in sc.objects if o.type=='MESH' and not o.name.lower().startswith('cylinder')]))
# shrink textures for the web
for img in bpy.data.images:
    if img.size[0]>TEX or img.size[1]>TEX:
        w,h=img.size; k=TEX/max(w,h); img.scale(max(1,int(w*k)),max(1,int(h*k)))
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_yup=True,
    export_apply=True, export_image_format='JPEG', export_jpeg_quality=82, export_animations=False,
    export_materials='EXPORT', export_extras=False)
