import bpy, sys
from mathutils import Vector
out=sys.argv[sys.argv.index('--')+1]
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
# straighten a pallet that sits at an angle in the scene: line it up with the axes using its biggest piece
import math
meshes=[o for o in sc.objects if o.type=='MESH']
if meshes:
    ref=max(meshes, key=lambda o: o.dimensions.x*o.dimensions.y*o.dimensions.z)
    ang=ref.matrix_world.to_euler('XYZ').z
    snap=round(ang/(math.pi/2))*(math.pi/2)
    turn=snap-ang
    if abs(turn)>math.radians(0.5):
        piv=bpy.data.objects.new('pivot', None); sc.collection.objects.link(piv)
        for o in meshes:
            mw=o.matrix_world.copy(); o.parent=piv; o.matrix_world=mw
        piv.rotation_euler.z=turn
        bpy.context.view_layer.update()
        for o in meshes:
            mw=o.matrix_world.copy(); o.parent=None; o.matrix_world=mw
        bpy.data.objects.remove(piv, do_unlink=True)
        print('STRAIGHTENED', round(math.degrees(turn),1))
# shrink textures for the web
for img in bpy.data.images:
    if img.size[0]>1024 or img.size[1]>1024:
        w,h=img.size; k=1024/max(w,h); img.scale(max(1,int(w*k)),max(1,int(h*k)))
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_yup=True,
    export_apply=True, export_image_format='JPEG', export_jpeg_quality=82, export_animations=False,
    export_materials='EXPORT', export_extras=False)
