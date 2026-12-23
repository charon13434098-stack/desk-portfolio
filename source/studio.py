import bpy as B, os, sys, random
from math import *
from mathutils import Vector as V
import numpy as np
B.ops.wm.read_factory_settings(use_empty=True)
D = B.data
C = B.context
S = C.scene
root = os.getcwd()
args = sys.argv[sys.argv.index('--') + 1:]
mode = args[0]
random.seed(31)
rand = random.uniform


def rgb(c):
    return tuple(((int(c[i:i +2], 16)/255+.055)/1.055)**2.4 for i in (0, 2, 4))
def mat(n, col, r=.55, m=0, tex=None,emit=0,bump=0,wood=False,cloth=0):
    if n in D.materials:return D.materials[n]
    a = D.materials.new(n)
    a.use_nodes = True
    a.diffuse_color = (*rgb(col), 1)
    N = a.node_tree.nodes
    L = a.node_tree.links.new
    bs = N.get('Principled BSDF')
    p = bs.inputs
    p['Base Color'].default_value = a.diffuse_color
    p['Roughness'].default_value = r
    p['Metallic'].default_value = m

    def node(k, x, y=0):
        t = N.new('ShaderNode' + k)
        t.location = (x, y)
        return t
    if tex:
        t = node('TexImage', -550)
        t.image = D.images.load(root +'/textures/' +tex, check_existing=True)
        L(t.outputs[0], p['Base Color'])
    if emit:
        if tex:
            L(t.outputs[0], p['Emission Color'])
        else:
            p['Emission Color'].default_value = a.diffuse_color
        p['Emission Strength'].default_value = emit
    if cloth:
        p['Sheen Weight'].default_value = .23
    if bump or wood or cloth:
        co = node('TexCoord', -1250, -200)
        v = co.outputs['Object']
        if wood or cloth:
            sc = node('VectorMath', -1050, -220)
            sc.operation = 'MULTIPLY'
            L(v, sc.inputs[0])
            sc.inputs[1].default_value = (2,39,51) if wood else (cloth,cloth,cloth)
            v = sc.outputs[0]
        if cloth:
            t = node('TexImage', -830, -300)
            t.image = D.images.load(root+'/textures/v5/wool.png', check_existing=True)
            t.image.colorspace_settings.name = 'Non-Color'
            t.projection='BOX'
            t.projection_blend=.35;L(v,t.inputs[0]);out=t.outputs[0]
        else:
            t = node('TexNoise', -825, -300)
            L(v, t.inputs[0])
            t.inputs['Scale'].default_value = 2.1 if wood else bump
            t.inputs['Detail'].default_value=4
            t.inputs['Distortion'].default_value=.7 if wood else 0;out=t.outputs[0]
        if not tex:
            ra = node('ValToRGB', -510, 210)
            L(out, ra.inputs[0])
            L(ra.outputs[0], p['Base Color'])
            for i, l in enumerate(ra.color_ramp.elements):
                l.position = [.26, .74][i]
                l.color = tuple(k*([.53, 1.45] if wood else [.75, 1.09])[i] for k in rgb(col))+(1,)
        b = node('Bump', -350, -320)
        L(out, b.inputs['Height'])
        b.inputs['Strength'].default_value = .53 if cloth else .22
        b.inputs['Distance'].default_value=.001 if wood or cloth else .00034
        L(b.outputs[0],p['Normal'])
    return a


def group(n):
    global coll
    coll = D.collections.new(n)
    S.collection.children.link(coll)
def ob(n, data, loc=(0, 0, 0),par=None,rot=(0,0,0)):
    o = D.objects.new(n, data)
    coll.objects.link(o)
    o.parent = par
    o.location=loc
    o.rotation_euler=rot;return o
def pivot(n, l, rot=(0, 0, 0),par=None):return ob(n,None,l,par,rot)
def mesh(n, vs, fs, a, l=(0,0,0),par=None,rot=(0,0,0),smooth=True,sub=0):
    me = D.meshes.new(n)
    me.from_pydata(vs, [], fs)
    me.update()
    o=ob(n,me,l,par,rot)
    me.materials.append(a)
    if smooth:
        me.polygons.foreach_set('use_smooth', [True] * len(fs))
    if sub:
        mod = o.modifiers.new('Soft', 'SUBSURF')
        mod.levels = sub
        mod.render_levels = sub
        mod.use_limit_surface = False
    return o
def box(n, l, d, a, b=.002,par=None,rot=(0,0,0)):
    x, y, z = [i /2 for i in d]
    o = mesh(n, [(i*x, j*y, k*z) for k in (-1,1) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]],[(3,2,1,0),(4,5,6,7)]+[(i,(i+1)%4,4+(i+1)%4,i+4) for i in range(4)],a,l,par,rot,False)
    if b:
        m = o.modifiers.new('Edge', 'BEVEL')
        m.width = b
        m.segments = 4 if b >=.005 else 2
        m.harden_normals = True
    return o
def plane(n, l, w, h, a,par=None,rot=(0,0,0),uv=(0,0,1,1)):
    o = mesh(n, [(-w/2, -h/2, 0),(w/2,-h/2,0),(w/2,h/2,0),(-w/2,h/2,0)],[(0,1,2,3)],a,l,par,rot,False)
    u, v, r,t = uv
    lay = o.data.uv_layers.new()
    for i, co in enumerate([(u, v), (r,v),(r,t),(u,t)]):
        lay.data[i].uv = co
    return o
def grid(n, rows, a, par=None, loop=True,cap=False,sub=0,l=(0,0,0),rot=(0,0,0),rev=False):
    k = len(rows[0])
    f = []
    for j in range(len(rows) - 1):
        for i in range(k if loop else k - 1):
            p = j * k + i
            q = j *k +(i +1)%k
            f.append((p, q, q+k,p+k))
    if cap:
        f.extend([list(reversed(range(k))), list(range(k *(len(rows) -1), k *len(rows)))])
    return mesh(n, [v for row in rows for v in row], [x[::-1] for x in f] if rev else f, a,l,par,rot,True,sub)


def angles(k): return [tau * i / k for i in range(k)]
def lat(n, l, rz, a, par=None,k=40,sub=0,rot=(0,0,0),rib=0):
    return grid(n, [[(r*cos(t)*(1+.012*cos(rib*t)), r*sin(t)*(1+.012*cos(rib*t)), z) if rib else (r*cos(t), r*sin(t),z) for t in angles(k)] for r,z in rz],a,par,True,True,sub,l,rot)
def ball(n, l, d, a, par=None,rot=(0,0,0),k=24):
    x, y, z = d
    rows=[[(x*cos(t)*cos(b),y*sin(t)*cos(b),z*sin(b)) for t in angles(k)] for b in np.linspace(-pi/2,pi/2,k//2+1)[1:-1]]
    vs=sum(rows,[]);last=len(vs)-k;pole=len(vs)
    vs.extend([(0,0,-z),(0,0,z)])
    fs=[]
    for i in range(k):
        j=(i+1)%k
        fs.extend([(pole,j,i),(pole+1,last+i,last+j)])
        for off in range(0,last,k):fs.append((off+i,off+j,off+j+k,off+i+k))
    return mesh(n,vs,fs,a,l,par,rot)
def sample(arr, steps):
    v = [V(x) for x in arr]
    out = []
    for i in range(len(v) - 1):
        a, b, c, d = v[max(0,i-1)],v[i],v[i+1],v[min(len(v)-1,i+2)]
        for j in range(steps):
            t = j / steps
            out.append(b + .5 * t * ((c - a) + t * ((2 * a - 5 * b + 4 * c - d) + t * (3 * b - 3 * c + d - a))))
    return out + [v[-1]]
def tube(n, pts, r, a, par=None,k=10,s=1,rib=0):
    P = sample([(*x, r[i] if type(r) in (list, tuple) else r) for i, x in enumerate(pts)],s)
    rows = []
    u = None
    for i, v in enumerate(P):
        tangent = (P[min(i +1, len(P) -1)].xyz -P[max(i -1, 0)].xyz).normalized()
        if u is None:
            u = tangent.orthogonal().normalized()
        w = tangent.cross(u).normalized()
        u = w.cross(tangent)
        rows.append([v.xyz + v.w * (1 + (.024 * cos(rib * t) if rib else 0))
                    * (u * cos(t) + w * sin(t)) for t in angles(k)])
    return grid(n, rows, a, par, True,True)
def ring(n, l, r, h, a,par=None):
    return grid(n,[ [((r+h*cos(t))*cos(j),(r+h*cos(t))*sin(j),h*sin(t)) for j in angles(56)] for t in np.linspace(0,tau,6 if mode=="web" and n=="Woven hem" else 12)],a,par,l=l)
def rod(n, x, y, r, a,par=None):return tube(n,[x,y],r,a,par,20)
def light(n, pos, target, w, col,size,kind='AREA'):
    data = D.lights.new(n, kind)
    o = ob(n, data,pos)
    data.energy = w
    data.color = rgb(col)
    if kind == 'AREA':
        data.shape = 'DISK'
        data.size = size
        o.rotation_euler = (V(target)-V(pos)).to_track_quat('-Z','Y').to_euler()
    else:
        data.shadow_soft_size = size
    return o

up = (pi/2, 0, 0)
brass = mat('Aged brass', 'd8a65f', .28, .78,bump=420)
black = mat('Graphite', '18171b', .4,.28)
iron = mat('Blued steel', '273237', .31,.58)
oak = mat('Oiled oak', 'b97445', .45,wood=True)
walnut = mat('Walnut', '87492a', .47,wood=True)
ivory = mat('Porcelain', 'ffe9be', .26)
paper = mat('Laid paper', 'f5deae', .77,bump=420)
green = mat('Persimmon enamel', 'b63219', .3,.16)
red = mat('Oxide', '812538', .5,bump=380)
def printmat(n): return mat(n, 'eeeeee', .8, tex=n+'.png',bump=480)
def disk(n, l, r, h, a,par=None):
    return lat(n, l, [(r*.93, 0), (r,h*.18),(r,h*.82),(r*.93,h)],a,par)


def run(file):
    exec(compile(open(file+'.py').read(),file+'.py','exec'),globals())
