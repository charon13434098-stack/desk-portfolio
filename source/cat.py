# Use the supplied textured Hunyuan mesh, in its original loaf pose.
group('Miso | Hunyuan')
cat=pivot('Miso',(.342,.19,.86412),(0,0,-.59))
cat.scale=(.465,)*3
B.ops.import_scene.gltf(filepath=root+'/character/cat_loaf_hunyuan.glb')
miso=next(o for o in C.selected_objects if o.type=='MESH')
miso.name='Miso | amber tabby'
miso.parent=cat
miso['axis']=6
for poly in miso.data.polygons:poly.use_smooth=True
# Keep the original painted eyes, whiskers and coat normals for the high-resolution pass.
C.view_layer.update()
if mode in ('mesh','audit'):
    # Reconstruct one watertight surface in local coordinates before making the browser LOD.
    C.view_layer.objects.active=miso
    miso.data.remesh_voxel_size=.009
    miso.data.use_remesh_preserve_volume=False
    B.ops.object.voxel_remesh()
    sm=miso.modifiers.new('Relax voxel edges','SMOOTH')
    sm.factor=.62;sm.iterations=3
    B.ops.object.modifier_apply(modifier=sm.name)
    floorZ=min(v.co.z for v in miso.data.vertices)
    for v in miso.data.vertices:v.co.z-=floorZ
    miso.data.update();C.view_layer.update()
    print('MISO remesh',len(miso.data.polygons),flush=True)
