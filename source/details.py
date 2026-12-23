# Small cues that only come into focus on the way to the screen.
mono=D.fonts.load('/usr/share/fonts/truetype/noto/NotoSansMono-Bold.ttf')
def print_on(n,s,pos,size,col,par,ang=up,font=mono):
    d=D.curves.new(n,type='FONT');d.body=s;d.align_x='CENTER';d.align_y='CENTER';d.font=font;d.size=size;d.extrude=.00004
    o=ob(n,d,pos,par,ang);d.materials.append(col);return o
def sparkle(pos,r,par,col,points=4):
    x,y,z=pos
    pts=[(x+sin(a)*r*(.24 if i%2 else 1),y,z+cos(a)*r*(.24 if i%2 else 1)) for i,a in enumerate(angles(2*points))]
    mesh('Star inlay',pts,[list(range(len(pts)))],col,par=par,smooth=False)
# Keyboard and computer
keys=['0123456789ABCD',' ZXCVBNM,. /  ',' ASDFGHJKL;:  ',' QWERTYUIOP[] ',' 1234567890-= ']
for i,o in enumerate([v for v in kb.children if v.name.startswith('Keycap')]):
    row=0 if i<9 else (i-9)//14+1
    col=i if row==0 else (i-9)%14
    ch=keys[row][col] if row>0 else ''
    if row==4 and col==0:ch='esc'
    if row==2 and col==13:ch='↵'
    if ch.strip():print_on('Legend',ch,tuple(o.location+V((0,0,.01465))),.020 if len(ch)==1 else .013,vent,kb,(0,0,0))
print_on('System','DESK  /  01',(-.061,-.3081,.181),.027,vent,pc)
for j in range(3):
    D.objects['Ribbons'+('.%03d'%j if j else '')].location.x=-.247
D.objects['Badge'].location.x=-.247
D.objects['System'].location.x=-.132
for i in range(6):
    x=.017+.016*i
    box('Drive ridge',(x,-.31,.148),(.009,.003,.003),trim,.001,pc)
# Broad, fluted, celadon pencil pot, tea cup with ivory constellation.
for i in range(26):
    a=tau*i/26
    tube('Flute',[(.987+r*cos(a),.137+r*sin(a),z) for r,z in [(.084,.158),(.087,.17),(.091,.334),(.089,.345)]],.0053,jar,k=7)
ring('Gold lip',(.987,.137,.357),.092,.0029,gold)
ring('Cup rim',(0,0,.235),.128,.0021,ivory,cup)
ring('Foot',(0,0,.026),.114,.0026,ivory,cup)
sparkle((0,-.128,.134),.046,cup,ivory)
sparkle((.045,-.121,.171),.015,cup,ivory)
sparkle((-.049,-.119,.11),.012,cup,ivory)
# Library tabs, cloth bookmarks, foil tooling
coll=D.collections['Bound volumes']
sunflower=mat('Turmeric','e19320',.58)
middle=D.objects['Volume.001']
for j,(x,z,col) in enumerate([(-.322,.067,sunflower),(-.25,.053,teal),(-.185,.054,rose)]):
    length=.061+j*.013
    p=pivot('Index tab',(x,-.219,z),(0,0,.04*(-1)**j),middle)
    rows=[]
    for t in np.linspace(0,1,10):
        rows.append([(a*.024,-length*t,-t**2*.044) for a in [-1,1]])
    part=grid('Index',rows,col,p,False);part.modifiers.new('Stock','SOLIDIFY').thickness=.0018
for b,w,d,h in [(D.objects['Volume'],.842,.553,.114),(D.objects['Volume.002'],.737,.462,.126)]:
    for j in [-1,1]:
        pos=(w*.36*j,-.475*d-.0205,h*.5)
        sparkle(pos,.022,b,gold)
        # Closed toroidal inlay, with neither overlapping end caps nor an open seam.
        vs=[(pos[0]+(.023+.00125*cos(a))*sin(t),pos[1]+.00125*sin(a),pos[2]+(.031+.00125*cos(a))*cos(t)) for t in angles(32) for a in angles(6)]
        def uid(i,j):return 6*(i%32)+j%6
        mesh('Foil',vs,[(uid(i,j),uid(i+1,j),uid(i+1,j+1),uid(i,j+1)) for i in range(32) for j in range(6)],gold,par=b)
    for x in [-.25,.25]:
        sparkle((w*x,-.475*d-.0203,h*.5),.009,b,gold)
