# Real pine grain on every board: each board (mesh island) gets UVs with the grain along its own long axis,
# cut ends get darker end grain. Nails (tiny objects) keep their own material.
import bpy, bmesh, random, sys, os
from mathutils import Vector, Matrix
a=sys.argv[sys.argv.index("--")+1:]
out,w,h=a[0],int(a[1]),int(a[2]); tint=tuple(float(x) for x in a[3].split(",")); expo=float(a[4]); dist=float(a[5]) if len(a)>5 else 1.0
random.seed(11)
sc=bpy.context.scene
img=bpy.data.images.load("//pine.jpg")
def make_mat(name,end=False):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links
    for n in list(N): N.remove(n)
    o=N.new("ShaderNodeOutputMaterial"); b=N.new("ShaderNodeBsdfPrincipled")
    uv=N.new("ShaderNodeUVMap"); uv.uv_map="pine"; t=N.new("ShaderNodeTexImage"); t.image=img; t.interpolation='Cubic'
    L.new(uv.outputs[0],t.inputs[0])
    att=N.new("ShaderNodeAttribute"); att.attribute_name="shade"; att.attribute_type='GEOMETRY'
    r=N.new("ShaderNodeValToRGB")
    r.color_ramp.elements[0].color=(tint[0]*0.88,tint[1]*0.8,tint[2]*0.72,1)
    r.color_ramp.elements[1].color=(min(1,tint[0]*1.05),min(1,tint[1]*1.08),min(1,tint[2]*1.12),1)
    L.new(att.outputs["Fac"],r.inputs[0])
    mx=N.new("ShaderNodeMix"); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1
    L.new(r.outputs[0],mx.inputs[6]); L.new(t.outputs[0],mx.inputs[7]); col=mx.outputs[2]
    if end:
        d=N.new("ShaderNodeMix"); d.data_type='RGBA'; d.blend_type='MULTIPLY'; d.inputs[0].default_value=1
        d.inputs[7].default_value=(0.72,0.62,0.52,1); L.new(col,d.inputs[6]); col=d.outputs[2]
    L.new(col,b.inputs["Base Color"]); b.inputs["Roughness"].default_value=0.8
    bp=N.new("ShaderNodeBump"); bp.inputs["Strength"].default_value=0.25; bp.inputs["Distance"].default_value=0.02
    L.new(t.outputs[0],bp.inputs["Height"]); L.new(bp.outputs[0],b.inputs["Normal"]); L.new(b.outputs[0],o.inputs[0])
    return m
side=make_mat("Pine"); endm=make_mat("PineEnd",True)
meshes=[o for o in bpy.data.objects if o.type=='MESH' and o.visible_get()]
big=max(max(o.dimensions) for o in meshes)
U=big/1.15   # one texture width ≈ this much wood along the grain
def islands(bm):
    seen=set(); res=[]
    for f in bm.faces:
        if f.index in seen: continue
        st=[f]; isl=[]; seen.add(f.index)
        while st:
            g=st.pop(); isl.append(g)
            for e in g.edges:
                for h2 in e.link_faces:
                    if h2.index not in seen: seen.add(h2.index); st.append(h2)
        res.append(isl)
    return res
for o in meshes:
    if max(o.dimensions) < big*0.03: continue      # nails, screws: leave alone
    me=o.data
    if any(m and m.name.startswith("Pine") for m in me.materials): continue
    me.materials.clear(); me.materials.append(side); me.materials.append(endm)
    bm=bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table(); bm.normal_update()
    uvl=bm.loops.layers.uv.get("pine") or bm.loops.layers.uv.new("pine")
    sh=bm.faces.layers.float.get("shade") or bm.faces.layers.float.new("shade")
    sx=Vector(o.scale)
    for isl in islands(bm):
        vs=list({v for f in isl for v in f.verts}); pts=[Vector((v.co.x*sx.x,v.co.y*sx.y,v.co.z*sx.z)) for v in vs]
        c=sum(pts,Vector())/len(pts)
        # long axis: the farthest-apart direction (good for straight boards and diagonal braces)
        best=(0,Vector((1,0,0)))
        for f in isl:
            for e in f.edges:
                if len(e.link_faces)==2 and e.calc_face_angle(0) < 0.3: continue   # flat seam between triangles, not a real edge
                p=Vector((e.verts[0].co.x*sx.x,e.verts[0].co.y*sx.y,e.verts[0].co.z*sx.z)); q=Vector((e.verts[1].co.x*sx.x,e.verts[1].co.y*sx.y,e.verts[1].co.z*sx.z))
                d=(p-q).length
                if d>best[0]: best=(d,(p-q).normalized())
        ax=best[1]; ou=random.random(); ov=random.random(); s=random.random()
        for f in isl:
            n=Vector((f.normal.x/sx.x,f.normal.y/sx.y,f.normal.z/sx.z)).normalized()
            f[sh]=s
            if abs(n.dot(ax))>0.7:   # cut end
                f.material_index=1
                up=Vector((0,0,1)) if abs(n.z)<0.9 else Vector((1,0,0)); p1=n.cross(up).normalized(); p2=n.cross(p1)   # level end-grain lines
                for l in f.loops:
                    q=Vector((l.vert.co.x*sx.x,l.vert.co.y*sx.y,l.vert.co.z*sx.z))-c
                    l[uvl].uv=(q.dot(p1)/(U*0.25)+ou, q.dot(p2)/(U*0.04)+ov)
            else:
                f.material_index=0
                perp=n.cross(ax).normalized()
                for l in f.loops:
                    q=Vector((l.vert.co.x*sx.x,l.vert.co.y*sx.y,l.vert.co.z*sx.z))-c
                    l[uvl].uv=(q.dot(ax)/U+ou, q.dot(perp)/(U*0.66)+ov)
    bm.to_mesh(me); bm.free()
    me.uv_layers.active=me.uv_layers["pine"]
    # face float layer -> attribute "shade" for the shader
    if "shade" not in me.attributes: pass
if dist!=1.0:
    cam=sc.camera; tgt=sum((o.matrix_world.translation for o in meshes),Vector())/len(meshes)
    cam.location=tgt+(cam.location-tgt)*dist
sc.render.resolution_x=w; sc.render.resolution_y=h; sc.render.resolution_percentage=100
sc.render.film_transparent=True; sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=256; sc.cycles.use_denoising=True
sc.view_settings.view_transform='Standard'; sc.view_settings.look='None'; sc.view_settings.exposure=expo
sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.render.filepath=out
bpy.ops.render.render(write_still=True)
