"""Vector masters for four bespoke 3½ inch project disks."""
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from pathlib import Path
base=Path(__file__).resolve().parents[1]/'assets'
fonts={name:TTFont(base/'fonts'/(name+'.woff2')) for name in ('Caveat','Mono')}
def typeface(txt,left,y,width,color,font='Mono'):
    f=fonts[font];g=f.getGlyphSet();x=0;paths=''
    for c in txt:
        glyph=g[f.getBestCmap()[ord(c)]]
        pen=SVGPathPen(g);glyph.draw(pen)
        paths+=f'<path transform="translate({x})" d="{pen.getCommands()}"/>'
        x+=glyph.width
    return f'<g fill="{color}" transform="translate({left} {y}) scale({width/x:.5f} {-width/x:.5f})">{paths}</g>'
logos=['''<path d="M318 676V474L450 372l132 102v202Z" fill="#f57941"/><path d="M292 494L450 366l158 128" fill="none" stroke="#163f3a" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/><path d="M516 404v-46h32v72" fill="#186259"/>
<path d="M398 680V528q0-52 52-52t52 52v152Z" fill="#163f3a"/><path d="M408 680V530q0-44 42-44v0l58 30v164Z" fill="#fbf2d3"/><path d="M450 486l58 30v164l-58-22Z" fill="#287e6e"/><circle cx="464" cy="588" r="7" fill="#fbf2d3"/>
<path d="M408 658l42-2v24h-42z" fill="#eda437"/><path d="M340 540h36v44h-36zm184 0h36v44h-36z" fill="#fbf2d3" stroke="#163f3a" stroke-width="6"/>''',
'''<defs><pattern id="race" width="48" height="48" patternUnits="userSpaceOnUse" patternTransform="skewX(-16)"><path fill="#251d1a" d="M0 0h24v24H0zm24 24h24v24H24z"/></pattern></defs>
<path d="M76 575Q238 395 423 487T618 414L611 529Q547 608 400 561T58 664Z" fill="url(#race)"/>
<ellipse cx="449" cy="488" rx="100" ry="123" transform="skewX(-18) translate(158)" fill="#ef4226"/><ellipse cx="449" cy="488" rx="53" ry="76" transform="skewX(-18) translate(158)" fill="#f9efda"/>
<path d="M229 508l381-62-235 64 111-2-289 51 125-40z" fill="#201e1d"/>''',
'''<circle cx="447" cy="499" r="124" fill="#2860b6"/>
<path d="M115 594C354 458 377 670 268 595S488 476 541 400" fill="none" stroke="#182449" stroke-dasharray="14 9" stroke-width="6"/>
<path d="M264 456l327-91-113 195-71-42-33 38-15-59z" fill="#fff8e6" stroke="#132440" stroke-width="6" stroke-linejoin="round"/>
<path d="M358 497l227-129-192 145-19 39z" fill="#e46436" stroke="#132440" stroke-width="4"/>
<path d="M268 401q32 0 35-37 0 34 35 37-35 0-35 38-2-38-35-38M486 580q25-1 27-28 0 26 26 28-24 0-26 26-1-26-27-26" fill="#eda437"/>''',
'''<circle cx="236" cy="470" r="46" fill="#e8622f"/>
<g transform="translate(66 6)"><path d="M454 424L108 366v94zM498 424l124-34v66z" fill="#fff3bf" opacity=".85"/>
<path d="M438 600l14-150h48l14 150z" fill="#fff6e0" stroke="#4e2c09" stroke-width="5"/><path d="M448 496h56l4 40h-64zM440 572h72l2 28h-78z" fill="#e8622f"/>
<path d="M450 402h52v46h-52z" fill="#f2b33d" stroke="#4e2c09" stroke-width="5"/><path d="M442 402l34-30 34 30zM440 446h72v10h-72z" fill="#4e2c09"/>
<path d="M370 640q34-54 108-48 84-2 116 48z" fill="#8f5c1f"/></g>
<path d="M84 562q38-20 76 0t76 0 76 0 76 0v84H84z" fill="#3b9aa3"/><path d="M84 606q38-18 76 0t76 0 76 0 76 0 76 0 76 0 80 0v44H84z" fill="#23707b"/>''']
for i,(name,c1,c2,c3,label,w,subtitle) in enumerate([
 ('community','#77b4a4','#237869','#093c38','Open Door',336,'COMMUNITY'),
 ('campaign','#ff9070','#e94c30','#881d0f','Night Lap',330,'CONTENT'),
 ('research','#84b2e7','#4676bd','#183773','Paper Plane',300,'PRODUCT'),
 ('archive','#f2cd7d','#d59a35','#5f370c','Harbor Files',300,'RESEARCH')]):
    t=typeface
    code=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 702 724">
<defs>
<linearGradient id="case" x2=".73" y2="1"><stop stop-color="{c1}"/><stop offset=".55" stop-color="{c2}"/><stop offset="1" stop-color="{c2}"/></linearGradient>
<linearGradient id="foil" x2=".93" y2=".2"><stop stop-color="#77736c"/><stop offset=".06" stop-color="#b4b2ac"/><stop offset=".25" stop-color="#eeede4"/><stop offset=".55" stop-color="#a3a09c"/><stop offset=".87" stop-color="#f7f6ef"/><stop offset="1" stop-color="#b2b0ad"/></linearGradient>
<linearGradient id="paper" x2="0" y2="1"><stop stop-color="#fff5e3"/><stop offset=".94" stop-color="#f7ebd1"/><stop offset="1" stop-color="#d3bc9c"/></linearGradient>
<pattern id="lines" width="7" height="4" patternUnits="userSpaceOnUse"><path d="M0 1H7" stroke="#211300" stroke-opacity=".1" stroke-width=".8"/></pattern>
<pattern id="rib" width="10" height="1" patternUnits="userSpaceOnUse"><path stroke="{c3}" stroke-width="2" d="M4 0v1"/><path stroke="#fff" stroke-opacity=".3" d="M6 0v1"/></pattern>
<path id="shell" d="M33 9H632l59 56v614q0 19-19 19H28q-17 0-17-18V29Q11 9 33 9Z"/>
<clipPath id="art"><rect x="100" y="253" width="499" height="441" rx="9"/></clipPath>
</defs>
<use href="#shell" y="13" fill="{c3}"/><use href="#shell" fill="url(#case)" stroke="{c3}" stroke-width="3"/>
<path d="M15 653V30q0-16 17-16H630l56 55" stroke="#fff" stroke-width="4" opacity=".45" fill="none"/>
<path d="M157 11v188q0 17 17 17h403q14 0 14-17V11" fill="{c3}" opacity=".55"/>
<rect x="478" y="19" width="104" height="191" rx="9" fill="{c2}"/><path fill="url(#rib)" d="M507 24h68v179h-68z"/>
<rect x="173" y="9" width="325" height="206" rx="10" fill="#000" opacity=".42"/>
<rect x="168" y="6" width="326" height="203" rx="9" fill="url(#foil)" stroke="#747471" stroke-width="3"/>
<rect x="168" y="6" width="326" height="203" rx="9" fill="url(#lines)"/>
<path d="M178 13H483M172 18v174" fill="none" stroke="white" stroke-width="4" opacity=".62"/>
<rect x="375" y="29" width="83" height="160" rx="5" fill="{c2}" stroke="#55534e" stroke-width="4"/>
<rect x="383" y="34" width="67" height="151" rx="3" fill="#19191a"/>
<path d="M56 99h66l-33-55z" stroke="{c3}" stroke-width="4" fill="none"/><path d="M57 105h67" stroke="#fff" opacity=".36" stroke-width="3"/>
<path d="M618 149h46v19h-46zm0 27h46v19h-46z" fill="url(#rib)"/>
{t('HD',196,158,56,'#525350')}{t('1.44 MB',196,183,105,'#555553')}
<rect x="91" y="243" width="517" height="460" rx="12" fill="{c3}"/>
<rect x="97" y="249" width="505" height="453" rx="10" fill="url(#paper)"/>
<g clip-path="url(#art)">
<path d="M97 247h511v79H97" fill="{c3}"/>
{t('DISK   /   0'+str(i+1),125,303,188,'#ffefd7')}{t(subtitle,575-len(subtitle)*15,303,len(subtitle)*15,'#ffefd7')}
<path d="M124 446H575M124 506H575M124 566H575M124 626H575" stroke="{c2}" stroke-opacity=".5" stroke-width="2"/>
<g transform="{('translate(63 103) scale(.86)' if i==0 else 'translate(0 19)' if i==1 else 'translate(110 120) scale(.8)' if i==2 else 'translate(0 0)')}">{logos[i]}</g>
<g transform="rotate(-7 151 430)">{t(label,130,434,w,'#191c21','Caveat')}</g>
<path d="M96 634H613v67H96Z" fill="#faedd4"/><path d="M120 638h459" stroke="{c3}" stroke-width="3"/>
{t('HARBOR   +   SAMPLE',125,676,221,c3)}<g fill="{c3}">{''.join(f'<rect x="{431+j*5}" y="649" width="{1+((j+3)*(j+7)%5)}" height="29"/>' for j in range(29))}</g></g>
<g fill="#171816" stroke="{c3}" stroke-width="4"><rect x="34" y="594" width="40" height="55" rx="4"/><rect x="630" y="601" width="38" height="45" rx="4"/></g>
<path fill="#454849" d="M38 619h32v26H38z"/><path d="M36 652h39m555-2h39" stroke="#fff" opacity=".42" stroke-width="4"/>
</svg>'''
    (base/(name+'.svg')).write_text(code)
