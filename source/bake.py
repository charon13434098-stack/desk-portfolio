"""Pack Blender render passes for the projection shader. Run from workspace root."""
from pathlib import Path
from PIL import Image
import numpy as np
from scipy.ndimage import distance_transform_edt
import base64,io,json
assets=Path('desk-portfolio/assets')
plates=[Image.open('.desk-build/plate%d.png'%i).convert('RGBA') for i in range(3)]
# Optional targeted Cycles pass (same lens, same pixel registration).
import sys
if '--patch' in sys.argv:
    for i,box in enumerate([(.68,.768,.69,.89),(.682,.788,.21,.515)]):
        patch=Image.open('.desk-build/patch%d.png'%i).convert('RGBA')
        assert patch.size==plates[i].size
        w,h=patch.size
        a,b,c,d=box
        clip=(round(a*w),round(c*h),round(b*w),round(d*h))
        plates[i].paste(patch.crop(clip),clip)
# Prevent a second, stationary tail or paw on the monitor when orbiting.
shell=Image.open('.desk-build/shell.png').convert('RGBA')
cat=Image.open('.desk-build/miso.png').convert('RGBA')
w,h=plates[1].size
assert shell.size==(w,h) and cat.size==(1536,1152)
clip=(round(.494*w),0,round(.795*w),round(.52*h))
plates[1].paste(shell.crop(clip),clip)
# Shortest-distance texel padding prevents transparent seams around the UV islands.
def texture(plate):
    pixels=np.array(plate)
    idx=distance_transform_edt(pixels[:,:,3]<128,return_distances=False,return_indices=True)
    tex=Image.fromarray(pixels[idx[0],idx[1],:3])
    out=io.BytesIO();tex.save(out,format='WEBP',quality=94,method=5)
    return 'data:image/webp;base64,'+base64.b64encode(out.getvalue()).decode()
# The keyboard cable is behind the case. Person sits in front of the books.
poster=Image.new('RGBA',plates[0].size)
split=plates[0].width//2
poster.alpha_composite(plates[0],(split,0),(split,0))
poster.alpha_composite(plates[2].resize(plates[0].size,Image.Resampling.LANCZOS))
poster.alpha_composite(plates[1])
# The cat uses an oversampled projection tile. Its alpha composite is the
# no-WebGL poster and the offline drawing export, never a second live sprite.
poster.alpha_composite(cat.resize((480,360),Image.Resampling.LANCZOS),(1360,0))
poster.alpha_composite(plates[0],(0,0),(0,0,split,plates[0].height))
poster.thumbnail((2048,1024),Image.Resampling.LANCZOS)
poster.save(assets/'desk.webp',quality=92)
plates.append(cat)
(assets/'light.js').write_text('window.light='+json.dumps(list(map(texture,plates)))+';')
# file:// images can be displayed but taint an export canvas. Load this
# data URL only when a visitor saves their first hand-drawn postcard.
(assets/'print.js').write_text('window.printDesk="data:image/webp;base64,'+base64.b64encode((assets/'desk.webp').read_bytes()).decode()+'";')
