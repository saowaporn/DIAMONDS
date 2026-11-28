"""Build the site's matching face-up diamond selector illustrations (not product photos)."""
from math import sin, cos, pi
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DEST = ROOT / 'web/public/assets/img/product/diamond-shapes'
DEST.mkdir(parents=True, exist_ok=True)

def points(items):
    return ' '.join(f'{x:.2f},{y:.2f}' for x, y in items)

def scale(items, factor, center=(64, 64)):
    return [(center[0] + (x-center[0])*factor, center[1] + (y-center[1])*factor) for x,y in items]

INK = '#111111'

def polygon(items, fill='none', stroke=INK, width=.8):
    return f'<polygon points="{points(items)}" fill="{fill}" stroke="{stroke}" stroke-width="{width}"/>'

def line(a,b):
    return f'<path d="M{a[0]:.2f} {a[1]:.2f}L{b[0]:.2f} {b[1]:.2f}"/>'

def brilliant(outline, center=(64,64)):
    # Open face-up crown: a large table with triangular facets out to the girdle.
    table=scale(outline[::2],.62,center)
    parts=[polygon(outline,width=.95),polygon(table,width=.72)]
    for i in range(8):
        a=2*i;b=(a+1)%16;j=(i+1)%8
        parts += [line(outline[a],table[i]),line(outline[b],table[i]),line(outline[b],table[j])]
    return '<g stroke="'+INK+'" stroke-width=".72" fill="none">'+''.join(parts)+'</g>'

def stepped(outline):
    rings=[outline,scale(outline,.90),scale(outline,.73),scale(outline,.61)]
    parts=[polygon(r,width=.85 if i==0 else .72) for i,r in enumerate(rings)]
    for i in range(8):
        parts.append(line(rings[0][i],rings[-1][i]))
    return '<g stroke="'+INK+'" stroke-width=".72" fill="none">'+''.join(parts)+'</g>'

def octagon(rx,ry,cut):
    return [(64-rx+cut,64-ry),(64+rx-cut,64-ry),(64+rx,64-ry+cut),(64+rx,64+ry-cut),(64+rx-cut,64+ry),(64-rx+cut,64+ry),(64-rx,64+ry-cut),(64-rx,64-ry+cut)]

def oval(rx,ry):
    return [(64+rx*sin(i*pi/8),64-ry*cos(i*pi/8)) for i in range(16)]

outlines={
    'Round':oval(46,46),
    'Oval':oval(34,48),
    'Pear':[(64,16),(73,31),(85,46),(96,61),(100,77),(96,92),(87,103),(76,110),(64,112),(52,110),(41,103),(32,92),(28,77),(32,61),(43,46),(55,31)],
    'Marquise':[(64,14),(76,28),(87,42),(96,54),(99,64),(96,74),(87,86),(76,100),(64,114),(52,100),(41,86),(32,74),(29,64),(32,54),(41,42),(52,28)],
    'Cushion':[(64,18),(84,19),(102,26),(109,44),(110,64),(109,84),(102,102),(84,109),(64,110),(44,109),(26,102),(19,84),(18,64),(19,44),(26,26),(44,19)],
    'Radiant':[(64,16),(87,16),(101,30),(101,47),(101,64),(101,81),(101,98),(87,112),(64,112),(41,112),(27,98),(27,81),(27,64),(27,47),(27,30),(41,16)],
    'Heart':[(64,36),(76,24),(91,21),(104,29),(110,43),(108,58),(99,73),(83,91),(64,108),(45,91),(29,73),(20,58),(18,43),(24,29),(37,21),(52,24)],
}

# A slender marquise silhouette: length-to-width approximately 2.17:1.
outlines['Marquise'] = [(64 + (x-64)*.66, y) for x,y in outlines['Marquise']]

for name,outline in outlines.items():
    contents=brilliant(outline,center=(64,66) if name=='Heart' else (64,64))
    # Smooth silhouette for curved cuts, while retaining crisp facet boundaries.
    curves={
        'Round':'M64 18A46 46 0 1 1 64 110A46 46 0 1 1 64 18Z',
        'Oval':'M64 16A34 48 0 1 1 64 112A34 48 0 1 1 64 16Z',
        'Pear':'M64 16C73 31 100 55 100 77C100 98 84 112 64 112C44 112 28 98 28 77C28 55 55 31 64 16Z',
        'Marquise':'M64 14C76 34 87.1 49 87.1 64C87.1 79 76 94 64 114C52 94 40.9 79 40.9 64C40.9 49 52 34 64 14Z',
        'Heart':'M64 36C85 6 112 24 110 46C110 66 91 85 64 108C37 85 18 66 18 46C16 24 43 6 64 36Z',
        'Cushion':'M64 18C101 18 110 20 110 64C110 108 108 110 64 110C20 110 18 108 18 64C18 20 27 18 64 18Z',
    }
    if name in curves:
        path=curves[name]
        contents=f'<defs><clipPath id="outline"><path d="{path}"/></clipPath></defs><g clip-path="url(#outline)">{contents}</g><path d="{path}" fill="none" stroke="{INK}" stroke-width=".95"/>'
    (DEST/f'{name}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none" stroke-linejoin="round" stroke-linecap="round"><title>{name} diamond shape</title>{contents}</svg>\n',encoding='utf-8')

for name,outline in [('Emerald',octagon(32,48,11)),('Asscher',octagon(46,46,23))]:
    (DEST/f'{name}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" stroke-linejoin="round"><title>{name} diamond shape</title>{stepped(outline)}</svg>\n',encoding='utf-8')

# Princess: square corners, crossed crown facets and an open diamond table.
outer=[(19,19),(109,19),(109,109),(19,109)]
inner=[(23,23),(105,23),(105,105),(23,105)]
table=[(64,39),(89,64),(64,89),(39,64)]
parts=[polygon(outer,width=.95),polygon(inner,width=.65),polygon(table,width=.72)]
for i in range(4):
    j=(i+1)%4
    parts += [line(inner[i],table[i]),line(inner[i],table[(i-1)%4]),line(inner[i],inner[(i+2)%4])]
contents='<g stroke="'+INK+'" stroke-width=".72" fill="none">'+''.join(parts)+'</g>'
(DEST/'Princess.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" stroke-linejoin="round"><title>Princess diamond shape</title>'+contents+'</svg>\n',encoding='utf-8')
print(f'Created 10 diamond shape illustrations in {DEST}')
