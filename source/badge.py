"""Export compact atlas tiles for the two faces of the résumé stamp."""
from pathlib import Path
from PIL import Image
base=Path(__file__).resolve().parents[2]
for name,render,box,limit in [('person','plate0',(626,50,1086,566),460), ('cat','miso',(90,112,1330,1010),560)]:
    tile=Image.open(base/'.desk-build'/(render+'.png')).crop(box)
    tile.thumbnail((limit,540),Image.Resampling.LANCZOS)
    tile.save(base/'desk-portfolio/assets'/('stamp-'+name+'.webp'),quality=91,method=5)
