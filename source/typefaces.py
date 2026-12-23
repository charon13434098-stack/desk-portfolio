"""Build the offline CJK fonts from the Noto variable fonts.
python3 desk-portfolio/source/typefaces.py FOLDER   (sources in assets/fonts/SOURCES.txt)
Every CJK character in the pages, styles and scripts goes into each Chinese face,
so new copy never falls back to a system font.
"""
import re,sys
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

site=Path(__file__).resolve().parents[1];out=site/'assets/fonts';src=Path(sys.argv[1])
CJK='[　-ヿ㐀-鿿豈-﫿！-･]'
text=''.join(f.read_text(encoding='utf-8') for f in sorted(site.iterdir()) if f.suffix in('.html','.js','.css'))
used=set(re.findall(CJK,text))
kana=set(re.findall('[ぁ-ヿ]',text))
def make(name,ttf,weight,optional=False):
    target=out/(name+'.woff2')
    chars=used|({chr(c) for c in TTFont(target).getBestCmap()} if target.exists() else set())
    font=TTFont(src/ttf);cmap=font.getBestCmap()
    missing={c for c in chars if ord(c) not in cmap}
    # The Japanese face covers Japanese text only. Simplified characters are not in it.
    if missing and not optional:raise ValueError((name,missing))
    assert not missing&kana
    opts=subset.Options();opts.layout_features=['locl','vert','vrt2','ccmp','mark','mkmk'];opts.hinting=False
    s=subset.Subsetter(options=opts);s.populate(unicodes=[ord(c) for c in chars-missing]);s.subset(font)
    font=instancer.instantiateVariableFont(font,{'wght':weight})
    font.flavor='woff2';font.save(target)
    print(name,len(TTFont(target).getBestCmap()),target.stat().st_size,'missing',len(missing))
make('DeskBrush','NotoSerifSC-VF.ttf',700)
make('DeskTitle','NotoSerifSC-VF.ttf',600)
make('DeskKai','NotoSansSC-VF.ttf',400)
make('DeskMincho','NotoSerifJP-VF.ttf',500,True)
