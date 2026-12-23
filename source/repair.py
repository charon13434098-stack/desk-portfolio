from mathutils.bvhtree import BVHTree
def repair(vertices,tri):
    # Work on exactly the same lattice used by the web mesh.
    q,inv=np.unique(np.rint(vertices*18000),axis=0,return_inverse=True)
    t=inv.ravel()[tri.reshape(-1,3)]
    start=q.copy()
    rng=np.random.default_rng(3636)
    def intersections(coords,faces):
        b=BVHTree.FromPolygons((coords/18000).tolist(),faces.tolist(),all_triangles=True)
        pairs=np.array(b.overlap(b),dtype=int)
        if not len(pairs):return []
        vv=faces[pairs[pairs[:,0]<pairs[:,1]]]
        return vv[~(vv[:,0,:,None]==vv[:,1,None,:]).any(axis=(1,2))]
    def fix(pair):
        # A small neighbourhood suffices for trial steps. Recheck globally afterwards.
        cloud=q[pair.ravel()]
        region=np.all((q>=cloud.min(0)-280)&(q<=cloud.max(0)+280),axis=1)
        faces=t[region[t].any(axis=1)]
        ids,local=np.unique(faces,return_inverse=True)
        local=local.reshape(-1,3)
        pts=q[ids].copy()
        count=len(intersections(pts,local))
        if not count:return False
        options=np.unique(pair)
        for step in [2,4,8,12,18,26,38,55,80]:
            for _ in range(24):
                dr=np.rint(rng.normal(0,step,3))
                for idx in rng.permutation(options):
                    j=np.searchsorted(ids,idx)
                    trial=pts.copy();trial[j]+=dr
                    if len(intersections(trial,local))>=count:continue
                    adj=local[(local==j).any(axis=1)]
                    def area(v):
                        a,b,c=v[adj].transpose(1,0,2)
                        return np.cross(b-a,c-a)
                    if np.any((area(trial)*area(pts)).sum(1)<=0):continue
                    q[idx]=trial[j]
                    return True
        return False
    for iteration in range(12):
        hits=intersections(q,t)
        print('foldovers',iteration,len(hits),flush=True)
        if not len(hits):break
        for pair in hits:fix(pair)
    else:raise ValueError('self-intersections remain')
    print('moved',np.sum(np.any(start!=q,axis=1)),'max',np.linalg.norm(start-q,axis=-1).max()/18000,flush=True)
    return q[inv.ravel()]/18000
