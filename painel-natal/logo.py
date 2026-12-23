# Converte a logo (PNG/WebP com fundo transparente) em curvas, uma camada por cor.
import sys, numpy as np, potrace
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGBA'); k = 2
im = im.resize((im.width*k, im.height*k), Image.LANCZOS); a = np.asarray(im).astype(int)
cores = {'#0f6b3c': (15,107,60), '#c11220': (193,18,32), '#ffca3a': (255,202,58)}
d = np.stack([((a[...,:3]-np.array(c))**2).sum(-1) for c in cores.values()]); perto = d.argmin(0); out = ''
for i, c in enumerate(cores):
    m = (a[...,3] > 127) & (perto == i); p = potrace.Bitmap(Image.fromarray(np.where(m,0,255).astype('uint8'))).trace(turdsize=60, alphamax=1.1, opttolerance=.4); s = ''
    q = lambda p: f'{p.x/k:.1f} {p.y/k:.1f}'
    for cv in p:
        s += 'M'+q(cv.start_point)
        for g in cv.segments: s += f'L{q(g.c)}L{q(g.end_point)}' if g.is_corner else f'C{q(g.c1)} {q(g.c2)} {q(g.end_point)}'
        s += 'Z'
    out += f'<path fill="{c}" fill-rule="evenodd" d="{s}"/>'
open('logo.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {im.width//k} {im.height//k}">{out}</svg>')
