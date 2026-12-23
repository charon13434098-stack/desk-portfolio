from pathlib import Path
from random import Random
r=Random(213)
def skyline(base,wide,h,col,win):
    out='';x=-25
    while x<810:
        w=r.randint(wide//2,wide);a=r.randint(int(h*.24),h)
        out+=f'<path fill="{col}" d="M{x} {base}v-{a}h{w}v{a}Z M{x+6} {base-a}v-9h{w//3}v9Z"/>'
        for y in range(base-a+7,base,13):
            for i in range(x+5,x+w-6,11):
                if r.random()<.33:out+=f'<path fill="{win}" d="M{i} {y}h5v6h-5z"/>'
        x+=w+2
    return out
city=skyline(387,48,144,'#bf6c50','#ffbf74')+skyline(433,84,153,'#434259','#f29458')
cars=''
for i in range(4):
    x=235*i-60
    cars+=f'<g transform="translate({x} 390)"><rect width="226" height="72" rx="8" fill="#fce8b3"/><path fill="#078874" d="M0 49h226v13H0z"/><rect x="37" y="-6" width="115" height="8" rx="2" fill="#665763"/>'
    for j in range(7):cars+=f'<rect x="{10+j*30}" y="11" width="24" height="{53 if j%3==0 else 31}" rx="3" fill="#193848"/><path d="M{13+j*30} 15h18v17h-18Z" fill="#ffc362"/>'
    cars+='</g>'
s=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#155169"/><stop offset=".46" stop-color="#fc9d65"/><stop offset="1" stop-color="#ffda89"/></linearGradient></defs>
<path fill="url(#sky)" d="M0 0h800v600H0Z"/><circle cx="502" cy="220" r="110" fill="#fff3be"/>
<path d="M0 98l320 34-232 5 235 21L0 152zm800 66-260 24h260zm0-60-223 18h223z" fill="#f7c8a0" opacity=".7"/>
<path d="M0 372Q120 300 262 322T520 330 800 306V475H0Z" fill="#7b5568"/><path d="M0 396Q170 330 360 362T800 350V475H0Z" fill="#654861"/>
{city}
<g><path d="M608 420l12-190h44l12 190z" fill="#fff0d6"/><path d="M617 278h50l4 46h-57zM611 366h62l3 44h-68z" fill="#b8402a"/><path d="M620 188h44v42h-44z" fill="#ffd36b"/><path d="M612 188l30-28 30 28zM610 228h64v9h-64z" fill="#5b2a22"/><path d="M620 200L430 176v52zm44 0 136-20v44z" fill="#fff3be" opacity=".55"/></g>
<g fill="#182e39"><path d="M0 455h800v145H0zm87-372h11v381H87zm-31 36h89v8H56zm642 66h8v289h-8zm-18 25h55v7h-55z"/><g fill="none" stroke="#182e39" stroke-width="3"><path d="M0 79Q482 309 800 166M0 109Q429 293 800 202M0 187Q335 322 800 230"/></g>
{cars}
<path d="M0 464h800v16H0Z"/><path stroke="#fba85d" stroke-width="6" d="M0 477h800"/><g fill="#fae3b4"><text x="32" y="552" font-family="Georgia,serif" font-size="48" letter-spacing="8">HARBOR</text><text x="655" y="548" font-size="23" font-family="monospace">No. 01</text></g></g>
</svg>'''
(Path(__file__).resolve().parents[1]/'assets/harbor.svg').write_text(s)
