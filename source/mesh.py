# Projected textures only need position and a material index.
import json,gzip,base64,struct
from bpy_extras.object_utils import world_to_camera_view
exec(open('desk-portfolio/source/layers.py').read().split('for i,ls in enumerate(groups)')[0])
run('desk-portfolio/source/lod')
dg=C.evaluated_depsgraph_get()
groups=[]
raw=bytearray()
def part(o):
    if o.parent==cat:
        return o['axis']
    return layer(o)
for k in range(7):
    v=[];t=[];size=0
    for o in objects:
        if part(o)!=k or o.type=='FONT':continue
        obj=o.evaluated_get(dg);me=obj.to_mesh()
        xyz=np.empty(len(me.vertices)*3,'f');me.vertices.foreach_get('co',xyz)
        M=np.array(obj.matrix_world)
        coords=xyz.reshape((-1,3))@M[:3,:3].T+M[:3,3]
        me.calc_loop_triangles()
        tri=np.empty(len(me.loop_triangles)*3,'i');me.loop_triangles.foreach_get('vertices',tri)
        if o==person:coords=repair(coords,tri)
        v.append(coords);t.append(tri+size);size+=len(coords);obj.to_mesh_clear()
    xyz,indices=np.unique(np.round(np.vstack(v)*18000).astype('<i2'),axis=0,return_inverse=True)
    tr=indices.reshape(-1)[np.concatenate(t)].astype('<u4' if len(xyz)>65535 else '<u2')
    # Preserve local triangle order, keep deltas small, compress like byte planes.
    assert len(xyz)<65535
    _,first,inv=np.unique(tr,return_index=True,return_inverse=True)
    seq=first.argsort()
    xyz=xyz[tr[first[seq]]]
    tr=seq.argsort()[inv.ravel()].astype("<u2")
    groups.append([len(xyz),len(tr)])
    for arr in (xyz.T,tr[None]):
        delta=np.diff(arr,axis=1,prepend=np.zeros((arr.shape[0],1),arr.dtype))
        raw.extend(delta.astype("<u2").tobytes())
    print(k,groups[-1])
print('screen',pc.matrix_world@V((0,-.312,.554)))
print('ground anchors')
for x,y in [(-1.101,.167),(-.509,-.048),(.35,.144),(.365,-.484),(.927,-.332),(.993,.101)]:
    q=world_to_camera_view(S,cam,V((x,y,0)))
    print(q.x,1-q.y)
with open(path+'assets/desk.js','w') as f:
    f.write('window.deskMesh='+json.dumps(groups)+';window.positions="'+base64.b64encode(gzip.compress(raw,6)).decode()+'";')
