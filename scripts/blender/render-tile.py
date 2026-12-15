# Render a pallet file the way it was made (its own wood mapping), just sharper.
# swap=1: use the full-size final-texture.png (the 2-way / block / custom wood) on every wood material.
import bpy, sys
from mathutils import Vector
a=sys.argv[sys.argv.index("--")+1:]; out,w,h,dist,swap=a[0],int(a[1]),int(a[2]),float(a[3]),a[4]=="1"
sc=bpy.context.scene
full=bpy.data.images.load("//final-texture.png") if swap else None
for m in bpy.data.materials:
    if not (m.use_nodes and m.users): continue
    for n in m.node_tree.nodes:
        if n.type=='TEX_IMAGE':
            if full: n.image=full
            n.interpolation='Cubic'
            if n.image and n.image.size[0]==0:
                try: n.image.filepath="//"+n.image.name.split(".jpg")[0]+".jpg"; n.image.reload()
                except Exception: pass
        if n.type=='BSDF_PRINCIPLED' and swap and any(l.to_node==n for l in m.node_tree.links if l.from_node.type=='TEX_IMAGE'):
            n.inputs["Roughness"].default_value=0.5
if dist!=1.0:
    ms=[o for o in bpy.data.objects if o.type=='MESH' and not o.hide_render]
    tgt=sum((o.matrix_world.translation for o in ms),Vector())/len(ms); cam=sc.camera
    cam.location=tgt+(cam.location-tgt)*dist
sc.render.resolution_x=w; sc.render.resolution_y=h; sc.render.resolution_percentage=100
sc.render.film_transparent=True
try: sc.eevee.taa_render_samples=128
except Exception: pass
sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.render.filepath=out
bpy.ops.render.render(write_still=True)
