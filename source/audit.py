import json,itertools
from mathutils.bvhtree import BVHTree
exec(open('desk-portfolio/source/layers.py').read().split('for i,ls in enumerate(groups)')[0])
os.makedirs('.collision',exist_ok=True)
def name(o):
    p=o
    while p.parent and p!=cat:p=p.parent
    if p==person:return 'Person'
    if p==cat:return 'Miso'
    if p.name.startswith(('Flute','Gold lip')):return 'Pen stand'
    return p.name
class Solid:
    def __init__(self,k,n,v,t):
        self.k=k; self.n=n; self.v=v; self.t=t
        self.lo=v.min(axis=0);self.hi=v.max(axis=0)
        self.b=None
    def bvh(self):
        if self.b is None:self.b=BVHTree.FromPolygons(self.v.tolist(),self.t.tolist(),all_triangles=True)
        return self.b
def build(quant=False):
    dg=C.evaluated_depsgraph_get()
    solids=[]
    for o in objects:
        if quant and o.type=='FONT':continue
        obj=o.evaluated_get(dg);me=obj.to_mesh()
        xyz=np.empty(len(me.vertices)*3,'f');me.vertices.foreach_get('co',xyz)
        M=np.array(obj.matrix_world)
        coords=xyz.reshape((-1,3))@M[:3,:3].T+M[:3,3]
        if quant:coords=np.rint(coords*18000)/18000
        me.calc_loop_triangles()
        tri=np.empty(len(me.loop_triangles)*3,'i');me.loop_triangles.foreach_get('vertices',tri)
        if quant and o==person:coords=repair(coords,tri)
        solids.append(Solid(name(o),o.name,coords,tri.reshape(-1,3)));obj.to_mesh_clear()
    return solids
import re,base64,gzip,hashlib
def number(n):return int(n.rsplit('.',1)[1]) if re.search(r'\.\d{3}$',n) else 0
def typ(n):return re.sub(r'\.\d{3}$','',n)
def joined(a,x,b,y):
    if a!=b:return False
    labels={typ(x),typ(y)}
    if a=='Ficus':
        blades={'Blade','Petiole','Midrib'}
        if labels<=blades:return number(x)==number(y)
        if labels=={'Stem','Petiole'}:
            i,j=(number(x),number(y)) if typ(x)=='Stem' else (number(y),number(x))
            return i==(0 if j<11 else 1 if j<19 else 2)
        return not labels.intersection(blades)
    if a.startswith('Volume'):
        return not (len(labels)==1 and typ(x) in ['Index','Hardcover','Paper edge'])
    if a=='Keyboard':return labels!={'Keycap'}
    return True
def candidates(solids):
    hi=np.array([s.hi for s in solids]);lo=np.array([s.lo for s in solids])
    overlap=np.triu(np.ones((len(solids),len(solids)),bool),1)
    for ax in range(3):
        mask=hi[:,ax,None]>lo[:,ax]+1.e-7
        overlap&=mask&mask.T
    return zip(*np.nonzero(overlap))
def inside(point,container):
    # Majority vote on skew rays only when a whole bounding box fits inside another.
    votes=0
    for ray in [(1,.173,.104),(-.215,1,.117),(.147,.32,-1)]:
        v=V(ray).normalized();p=V(point);n=0
        for iteration in range(96):
            pos,_,_,_=container.bvh().ray_cast(p,v)
            if pos is None:break
            n+=1;p=pos+v*1.e-6
        votes+=n%2
    return votes>=2
def test(solids,moving=False):
    pairs=[];nested=[]
    for i,j in candidates(solids):
        a,b=solids[i],solids[j]
        allowed=joined(a.k,a.n,b.k,b.n)
        if moving and (allowed or not {a.k,b.k}.intersection({'Person','Miso','Ficus'})):continue
        hits=a.bvh().overlap(b.bvh())
        if hits:pairs.append([a.k,a.n,b.k,b.n,len(hits)])
        elif not allowed:
            for part,shell in [(a,b),(b,a)]:
                if np.all(part.lo>shell.lo) and np.all(part.hi<shell.hi) and inside(part.v[0],shell):
                    nested.append([part.n,shell.n])
    return pairs,nested
def selfcheck(s):
    hits=np.array(s.bvh().overlap(s.bvh()),dtype=int)
    if len(hits)==0:return 0
    hits=hits[hits[:,0]<hits[:,1]]
    _,ind=np.unique(np.round(s.v*1000000),axis=0,return_inverse=True)
    vv=ind.ravel()[s.t[hits]]
    hits=hits[~(vv[:,0,:,None]==vv[:,1,None,:]).any(axis=(1,2))]
    if len(hits):print("SELF",s.n,len(hits),s.v[s.t[hits]].mean(axis=(1,2)).min(0),s.v[s.t[hits]].mean(axis=(1,2)).max(0))
    return len(hits)
def overview(solids):
    pairs,nested=test(solids)
    bad=[pair for pair in pairs if not joined(*pair[:4])]
    who=next(s for s in solids if s.k=='Person')
    result=dict(objects=len(solids),triangles=sum(len(s.t) for s in solids),pairs=len(solids)*(len(solids)-1)//2,
        collisions=bad,containments=nested,below_ground=[s.n for s in solids if s.lo[2]<-1e-6],
        character_self=selfcheck(who),other_self={s.n:n for s in solids if s!=who and D.objects[s.n].type!="FONT" and (n:=selfcheck(s))},assembly_contacts=[p for p in pairs if p not in bad])
    print('STATIC',list(result.values())[:-1],len(result['assembly_contacts']),flush=True)
    return result
def verify(solids):
    script=open(path+'assets/desk.js','rb').read()
    dims=json.loads(script.split(b'=')[1].split(b';')[0])
    data=gzip.decompress(base64.b64decode(script.split(b'"')[1]))
    pos=0
    for k,(nv,nt) in enumerate(dims):
        def groupid(s):return D.objects[s.n]['axis'] if s.k in ('Miso',) else layer(D.objects[s.n])
        v=np.frombuffer(data,'<u2',nv*3,pos).reshape(3,nv).cumsum(1).astype('<i2').T;pos+=nv*6
        indices=np.frombuffer(data,'<u2',nt,pos).cumsum().astype('<u2');pos+=nt*2
        expected=np.vstack([s.v[s.t.ravel()] for s in solids if groupid(s)==k])
        assert np.array_equal(v[indices],np.rint(expected*18000)),k
    assert pos==len(data)
    return hashlib.sha256(script).hexdigest()
native=build()
report={'source':overview(native)}
del native
run('desk-portfolio/source/lod')
packed=build(True)
report['sha256']=verify(packed)
report['web']=overview(packed)
run('desk-portfolio/source/motion')
with open(path+'inspection.json','w') as f:json.dump(report,f,ensure_ascii=False,indent=1)
assert not report['motion']['failures']
for k in ['source','web']:
    for detail in ['collisions','containments','below_ground','character_self','other_self']:assert not report[k][detail],(k,detail)
