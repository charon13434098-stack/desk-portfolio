exec(open('desk-portfolio/source/studio.py').read())
path=root+'/desk-portfolio/'
stand=(-.482,-.096);sole=.11432;seat_scale=1;chair_angle=.79
run('character_v10')
group('Bound volumes')
cream=mat('Vanilla','f5e6cb',.38,bump=1050)
rose=mat('Pomodoro','b91c10',.2,bump=550)
teal=mat('Bottle','175456',.5,bump=600)
brown=mat('Sepia','46271b')
gold=mat('Gilt','ffc875',.34,.53)
golden=mat('Ochre','b94227',.73,bump=800)
ink=mat('Midnight','1e3446',.65,bump=600)
page=mat('Old paper','edd6b0',.7,bump=600)
def book(x,y,z,w,d,h,ang,col,flip=False):
    p=pivot('Volume',(x,y,z),(0,0,ang))
    for a in [.007,h-.007]:box('Hardcover',(0,0,a),(w,d,.014),col,.005,p)
    box('Leaves',(0,0,h/2),(w-.025,d-.028,h-.028),page,.006,p)
    for i in range(7):
        box('Paper edge',(0,0,.017+(h-.034)*(i+rand(.1,.9))/7),(w-.024,d-.027,.0012),paper,.0005,p)
    box('Spine',(0,d*(.475 if flip else -.475),h/2),(w,.039,h),col,.017,p)
    if not flip:
        for k in [-1,1]:
            for j in [.068,.083,.20]:
                box('Tooling',(k*w*(.5-j),-.475*d-.0196,h/2),(.004,.001,h*.78),gold,.0004,p)
            box('Rule',(k*w*.29,-.475*d-.0196,h/2),(.007,.001,h*.78),gold,.0004,p)
        for j in range(2):
            box('Rule',(0,-.475*d-.0196,h*(.21 if j==0 else .79)),(w*.43,.001,.0017),gold,.0004,p)
    return p
book(-.509,-.048,0,.842,.553,.114,-.042,teal)
book(-.51,.055,.114,.794,.480,.097,.108,red,True)
book(-.519,.079,.211,.737,.462,.126,.025,golden)
f=D.fonts.load('/usr/share/fonts/truetype/noto/NotoSerif-SemiBold.ttf')
for k,title in [(0,'ATLAS  OF  TIDES'),(2,'HARBOR  TALES')]:
    v=D.curves.new('Title',type='FONT')
    v.body=title;v.align_x='CENTER';v.align_y='CENTER';v.font=f;v.size=.047;v.extrude=.0002
    bookparent=D.objects['Volume'+('.002' if k==2 else '')]
    ob('Title',v,(0,-.475*(.462 if k==2 else .553)-.0205,.062 if k==2 else .056),bookparent,up)
    v.materials.append(gold)
# Ficus
run('desk-portfolio/source/plant')
tree.location=(-1.101,.167,0);tree.scale=(.79,)*3
for e in bisque.node_tree.nodes['Color Ramp'].color_ramp.elements:e.color=(*rgb('b55530' if e.position<.5 else 'd77b45'),1)
group('Person personal computer')
shell=mat('ABS','e4d7bc',.46,bump=810)
trim=mat('Trim','beb29c',.5,bump=700)
vent=mat('Slot','3e3932')
screen=mat('Cathode','101d1e',.39)
pc=pivot('Computer',(.35,.144,0),(0,0,-.26))
box('Plinth',(0,0,.046),(.63,.481,.092),trim,.027,pc)
box('Back housing',(0,.032,.464),(.686,.512,.8),shell,.062,pc)
box('Seam',(0,-.19,.464),(.699,.03,.804),trim,.014,pc)
box('Faceplate',(0,-.244,.465),(.71,.127,.813),cream,.035,pc)
def frame(n,l,w,h,r,profile,col,p):
    rows=[]
    for f,y in profile:
        rows.append([(i*(w/2-r)+(r-f)*cos(t),y,j*(h/2-r)+(r-f)*sin(t)) for m,(i,j) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]) for t in np.linspace(m*pi/2,(m+1)*pi/2,12)])
    return grid(n,rows,col,p,True,False,l=l,rev=True)
frame('Bezel',(0,-.306,.554),.628,.536,.065,[(0,.001),(.006,-.006),(.014,-.008),(.023,-.005),(.04,.018)],trim,pc)
box('Display',(0,-.293,.554),(.575,.036,.478),screen,.017,pc)
box('Floppy',( .133,-.307,.184),(.307,.02,.036),trim,.009,pc)
box('3.5 inch drive',( .133,-.317,.184),(.275,.004,.013),vent,.002,pc)
box('Badge',(-.177,-.309,.181),(.079,.008,.079),shell,.004,pc)
for i,cc in enumerate([teal,golden,rose]):
    box('Ribbons',(-.177,-.314,.165+i*.015),(.043,.002,.014),cc,.001,pc)
for i in range(13):
    for j in [-1,1]:
        box('Louvre',(j*.343,-.085+i*.021,.709),(.003,.009,.149),vent,.0015,pc)
    box('Lower vent',(-.101+i*.017,-.241,.043),(.009,.004,.05),vent,.001,pc)
led=mat('On','b1ff60',emit=1.6)
ball('On',(.26,-.311,.132),(.009,.004,.006),led,pc)
# keyboard
kb=pivot('Keyboard',(.365,-.484,.0),(0,0,-.113))
box('Keyboard deck',(0,0,.031),(.687,.222,.055),shell,.018,kb)
box('Wells',(0,0,.055),(.654,.19,.012),vent,.006,kb)
for i in range(5):
    count=14 if i>0 else 9
    for j in range(count):
        w=.045
        x=(j-6.5)*w
        if i==0:
            if j==3:w*=6;x+=.1125
            elif j>3:x+=.225
        a=trim if (j==0 or j>=count-2 or i==0 and j!=3) else cream
        if i==4 and j==0:a=rose
        if i==1 and j==13:a=golden
        box('Keycap',(x,(i-2)*.037,.073),(w-.004,.033,.029),a,.005,kb)
tube('USB cable',[(.45328,-.37995,.032),(.4559,-.357,.032),(.53,-.316,.026),(.694,-.279,.012),(.738,-.191,.01),(.712,-.102,.018),(.686,-.049,.032),(.658,-.027,.041),(.633,-.020,.042)],.007,trim,s=7)
# Work materials
book(.955,.101,.0,.433,.354,.08,-.16,ink,True)
book(.978,.117,.08,.408,.332,.063,.08,red)
jar=mat('Sage','789687',.24,bump=250)
lat('Pen stand',(.987,.137,.143),[(.084,0),(.087,.01),(.094,.211),(.09,.219),(.082,.219),(.08,.21),(.075,.01)],jar)
for i in range(8):
    a=(i*3%8)*pi/4+.13
    x=.987+.036*cos(a);y=.137+.036*sin(a)
    p=pivot('Staedtler',(x,y,.1547),(-.136*sin(a),.139*cos(a),0))
    h=rand(.332,.454)
    lat('Pencil',(0,0,0),[(.012,0),(.012,h)],random.choice([red,golden,ink,rose,oak]),p,k=6)
    lat('Sharpened',(0,0,h),[(.012,0),(.003,.033)],page,p,k=6)
    lat('Graphite',(0,0,h+.033),[(.003,0),(.0001,.009)],black,p,k=6)
cup=pivot('Mug',(.927,-.332,.0),(0,0,-.18))
lat('Glaze',(0,0,0),[(.084,0),(.11,.008),(.123,.04),(.128,.207),(.13,.237),(.123,.243),(.114,.238),(.112,.221),(.11,.05)],rose,cup,k=64,sub=2)
disk('Tea',(0,0,.212),.1116,.005,brown,cup)
tube('Ear',[(.113,0,.187),(.18,0,.19),(.213,0,.153),(.198,0,.091),(.121,0,.063)],.018,rose,cup,18,6)
run('desk-portfolio/source/cat')
run("desk-portfolio/source/details")
group('Studio')
floor=mat('Backdrop','ffefd2',.78)
plane('Ground',(0,0,0),200,200,floor)
light('Softbox',(-2.4,-3.2,4.3),(0,0,.46),295,'fff1da',1.84)
light('Bounce',(2.3,-1.84,2.17),(0,0,.5),37,'e8f3ff',1.64)
light('Rim',(.2,1.9,2.93),(0,0,.5),234,'ffe7cc',1.22)
light('Eyes',(-.51,-2.2,1.4),(-.3,0,.9),9,'fff8f4',.42)
S.render.engine='CYCLES'
S.cycles.use_denoising=True
S.cycles.samples=int(args[2]) if len(args)>2 else 4
S.cycles.max_bounces=4;S.cycles.diffuse_bounces=2;S.cycles.glossy_bounces=2;S.cycles.sample_clamp_indirect=4
S.world=D.worlds.new('Ivory');S.world.use_nodes=True
bg=S.world.node_tree.nodes['Background'];bg.inputs[0].default_value=(.80,.88,1,1);bg.inputs[1].default_value=.172
S.view_settings.view_transform='AgX'
S.view_settings.look='AgX - Medium High Contrast'
S.render.resolution_percentage=100
S.render.resolution_x=int(args[1]);S.render.resolution_y=int(args[1])//2
S.render.image_settings.file_format='PNG'
cam=ob('Desk',D.cameras.new('Desk'),(.21,-5.2,1.70))
cam.rotation_euler=(V((0,0,.464))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.lens=62.5
S.camera=cam
C.view_layer.update()
S.render.film_transparent=True
D.objects['Ground'].visible_camera=False
S.render.filepath=root+'/.desk-build/'+mode+'.png'
if mode=="atlas":run("desk-portfolio/source/layers")
elif mode=="mesh":run("desk-portfolio/source/mesh")
elif mode=="audit":run("desk-portfolio/source/audit")
else:B.ops.render.render(write_still=True)
