# Bounds follow main.js uniforms. Cartesian extrema exceed the correlated sinusoids.
def smooth(a,b,x):
    u=np.clip((x-a)/(b-a),0,1)
    return u*u*(3-2*u)
def move(s,hx,hy,breath,swing,air,pet,wake,lx,ly,ear,left,right):
    if s.k not in ('Person','Miso','Ficus'):return s
    v=s.v.copy()
    x,y,z=v.T
    if s.k=='Person':
        delta=v-[-.482,-.096,.82]
        v+=np.cross([hy*.028+breath*.008,breath*.013,hx*.052],delta)*smooth(.56,.745,z)[:,None]
        z+=.003*breath*smooth(.42,.735,z)
    elif s.k=='Miso':
        c,sn=cos(.59),sin(.59)
        rot=np.array([[c,-sn,0],[sn,c,0],[0,0,1]])
        a=(v-[.342,.19,.86412])@rot.T/.465
        u,w,h=a.T
        neck=smooth(.148,.348,h)*(1-smooth(-.19,.085,w))
        d=a-[-.036,-.194,.306]
        m=np.cross([-.122*ly,.061*lx,.181*lx],d)*neck[:,None]*wake
        m[:,2]+=(.022*wake+.008*pet)*neck+.006*air*smooth(.13,.35,h)
        ears=smooth(.516,.65,h)*smooth(.087,.169,abs(u+.039))
        m+=np.stack([.021*np.sign(u+.039),np.full_like(u,-.028),np.full_like(u,-.013)],1)*ears[:,None]*ear
        paw=(1-smooth(.065,.193,h))*(1-smooth(-.372,-.216,w))
        l=(1-smooth(.04,.127,abs(u+.116)))*left
        r=(1-smooth(.04,.127,abs(u-.045)))*right
        m+=np.stack([.013*(r-l),-.069*(l+r),.068*(l+r)],1)*paw[:,None]
        tip=smooth(.188,.333,u)*(1-smooth(.092,.228,h))*(1-smooth(.16,.425,w))
        sw=np.clip(swing,-.115,.435)
        m+=np.array([.181*sw,-.059*sw,.181*max(0,sw)])*tip[:,None]
        v+=.465*m@rot
    else:
        x+=.006*air*smooth(.24,.91,z)
    return Solid(s.k,s.n,v,s.t)
poses=[]
for i,(u,v,w) in enumerate(itertools.product((-1,0,1),repeat=3)):
    poses.append((u,v,w,(-.115,.435,0)[i%3],v,w,1,u,v,(w+1)/2,int(w<0),int(w>0)))
for i,swing in enumerate(np.linspace(-.115,.435,57)):
    poses.append((0,0,0,float(swing),cos(i*.62),sin(i*.81),.5+.5*cos(i*.36),sin(i*.17),cos(i*.71),abs(sin(i*.23)),max(0,sin(i*.83)),max(0,-sin(i*.83))))
for wake,lx,ly in itertools.product((0,.15,.5),(-1,0,1),(-1,0,1)):
    poses.append((0,0,0,.435,1,1,wake,lx,ly,1,1,1))
fail=[]
for idx,pose in enumerate(poses):
    frame=[move(s,*pose) if idx<27 or s.k in ('Miso',) else s for s in packed]
    hits,nested=test(frame,True)
    if idx<27 and selfcheck(next(s for s in frame if s.k=="Person")):hits.append("character_self")
    for obj in frame:
        if (obj.k in ('Miso',) or idx<27 and obj.k=='Ficus') and selfcheck(obj):hits.append(obj.n)
    if hits or nested:fail.append([idx,hits,nested])
report['motion']=dict(poses=poses,failures=fail,parameters=['pointerX','pointerY','breath','tailAngle','air','pet','wake','lookX','lookY','ear','leftPaw','rightPaw'])
print('MOTION',len(poses),len(fail),fail[:1],flush=True)

# Native scrolling uses a separate set of deterministic poses. Include the gaze
# contribution to the head transform and both paws at their actual timing peaks.
scrollSamples=json.load(open(path+'source/tour-poses.json'))
failures=[]
for sample in scrollSamples:
    frame=[move(s,*sample['values']) if s.k in ('Miso','Person') else s for s in packed]
    hits,nested=test(frame,True)
    for obj in frame:
        if obj.k in ('Miso','Person') and selfcheck(obj):hits.append(obj.n)
    if hits or nested:failures.append([sample['r'],hits,nested])
report['scroll']={'samples':scrollSamples,'failures':failures}
print('SCROLL',len(scrollSamples),len(failures),failures[:1],flush=True)
assert not failures
