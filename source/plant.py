group('11 • Rubber tree')
leafm=[mat('Glazed leaf '+c,c,.4,bump=160) for c in ('266152','477d4d','769a48','194c43','76984e')]
midrib=mat('Vein','98aa51',.67)
bark=mat('Bark','604729',.8,bump=450)
soil=mat('Potting mix','4b3120',.9,bump=580)
bisque=mat('Speckled biscuit','fbdfac',.47,bump=280)
rim=mat('Slip','b4502f',.46)
def leaf(stem,az,len1,wide,rise,drop,ind,par):
    axis=V((cos(az),sin(az),0));cross=V((-sin(az),cos(az),0));upv=V((0,0,1))
    mid=[];rows=[]
    for s in np.linspace(0,1,11):
        p=V(stem)+axis*len1*s+upv*(rise*s-drop*s**2.7)+cross*.018*sin(s*pi)
        mid.append(p)
        w=wide*max(.004,sin(s*pi)**.73)*(1+.21*s)
        rows.append([p+cross*(w*t)+upv*w*(-.22*abs(t)+.58*t*sin(az+s*3.7)+.11*sin(11*s)*t*t) for t in [-1,-.55,0,.55,1]])
    o=grid('Blade',rows,leafm[ind],par,False,False,0,rev=True)
    tube('Midrib',mid,[.0032-.0029*k/10 for k in range(11)],midrib,par,6)
def planter(n,loc,scale):
    par=pivot(n,loc)
    par.scale=(scale,)*3
    lat('Earthenware',(0,0,0),[(.122,0),(.136,.007),(.14,.028),(.173,.223),(.18,.241),(.181,.255),(.175,.265),(.159,.266),(.155,.252),(.151,.225),(.14,.203)],bisque,par,k=48,sub=1)
    disk('Soil',(0,0,.221),.154,.01,soil,par)
    for z in [.037,.049,.219]:ring('Slip band',(0,0,z),.137+.163*z,.0027,rim,par)
    return par
tree=planter('Ficus',(-1.632,-.01,0),1.12)
for h,x1,y1,num in [(.94,-.052,.031,11),(.79,.125,-.044,8),(.59,-.166,-.042,6)]:
    def trunk(t):return V((x1*t**1.3+.023*sin(t*6),y1*t,.223+(h-.223)*t))
    tube('Stem',[trunk(t) for t in np.linspace(0,1,12)],np.linspace(.015,.005,12).tolist(),bark,tree,9)
    for j in range(num):
        s=j/(num-1)
        leaf_id=len([o for o in tree.children if o.name.startswith('Blade')])
        az=2.4*j+x1*17+{0:-.78,2:.87,5:-.47,14:-.8,20:-1.8,23:.88}.get(leaf_id,0)
        base=trunk(.30+.69*s);length=rand(.202,.287)*(1-.25*s)
        tip=base+V((cos(az)*.063,sin(az)*.063,.034))
        rod('Petiole',base,tip,[.004,.0024],bark,tree)
        leaf(tip,az,length,length*.38,.061+.153*s,rand(.115,.185)-s*.06,random.choice([0,1,3] if s<.72 else [1,2,4]),tree)

        # Rotate the complete blade, midrib and petiole around their common node.
        from mathutils import Matrix
        turn={0:2.144,2:-.067,14:-.402}.get(leaf_id,0)
        if turn:
            transform=Matrix.Translation(base) @ Matrix.Rotation(turn,4,'Z') @ Matrix.Translation(-base)
            for label in ('Blade','Midrib','Petiole'):
                D.objects[label+('.%03d'%leaf_id if leaf_id else '')].data.transform(transform)
