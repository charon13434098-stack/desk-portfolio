# Separate visibility for camera rays only. All layers share indirect light and occlusion.
def layer(o):
    if o==person:return 0
    if o==miso:return 6
    if o.users_collection[0].name=='Bound volumes':return 1
    p=o
    while p.parent:p=p.parent
    if p==tree:return 2
    if p==pc:return 3
    if p==kb:return 4
    return 5
objects=[o for o in S.objects if o.type in ('MESH','FONT') and o.name!='Ground']
S.cycles.adaptive_threshold=.094;S.cycles.adaptive_min_samples=3
S.cycles.denoising_prefilter='ACCURATE';S.cycles.denoising_input_passes='RGB_ALBEDO_NORMAL'
# Non-overlapping objects share an atlas.
groups=[[0,5],[1,3],[2,4]]
for i,ls in enumerate(groups):
    if str(i) not in args[3]:continue
    for o in objects:o.visible_camera=layer(o) in ls
    S.render.filepath=root+'/.desk-build/plate%d.png'%i
    S.cycles.samples=int(args[2]) if i==0 else 13
    S.render.resolution_x=int(args[1]) if i!=2 else 2048
    S.render.resolution_y=S.render.resolution_x//2
    if 'patch' in args:
        # Small updates aligned to the master camera (cable and tail).
        S.render.use_border=True
        x0,x1,y0,y1=[(.675,.771,.095,.325),(.675,.801,.475,.805)][i]
        S.render.border_min_x=x0;S.render.border_min_y=y0
        S.render.border_max_x=x1;S.render.border_max_y=y1
        S.render.filepath=root+'/.desk-build/patch%d.png'%i
    B.ops.render.render(write_still=True)

# Contact lighting on the bare CRT. Bake the full-detail cat to a separate
# 1536 × 1152 camera tile at 8192px-equivalent resolution for the close-up.
if 'isolate' in args:
    S.render.use_border=True
    S.render.resolution_x=2560;S.render.resolution_y=1280
    S.render.border_min_x=.48;S.render.border_max_x=.805
    S.render.border_min_y=.46;S.render.border_max_y=.86
    for o in objects:o.visible_camera=o.parent==pc
    S.render.filepath=root+'/.desk-build/shell.png'
    B.ops.render.render(write_still=True)
if 'miso' in args:
    S.render.use_border=True;S.render.use_crop_to_border=True
    S.render.resolution_x=8192;S.render.resolution_y=4096
    S.render.border_min_x=.53125;S.render.border_max_x=.71875
    S.render.border_min_y=.71875;S.render.border_max_y=1
    for o in objects:o.visible_camera=o==miso
    S.cycles.samples=int(args[2]);S.cycles.adaptive_threshold=.045
    S.render.filepath=root+'/.desk-build/miso.png'
    B.ops.render.render(write_still=True)
