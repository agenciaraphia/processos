# Desenhos do painel. Cada função devolve SVG centrado em (0,0), em milímetros, dentro de uns 160 x 220.
import math, random
R, G, C = '#b5121f', '#0f5c36', '#fbf2df'          # fundos: vermelho, verde, creme
OURO, TINTA = '#f2b632', '#4a1d10'
def grad(id, cs, rad=True, **k):
    st = ''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in cs)
    if rad: return f'<radialGradient id="{id}" cx="{k.get("cx",.35)}" cy="{k.get("cy",.28)}" r="{k.get("r",.85)}">{st}</radialGradient>'
    return f'<linearGradient id="{id}" x1="{k.get("x1",0)}" y1="{k.get("y1",0)}" x2="{k.get("x2",0)}" y2="{k.get("y2",1)}">{st}</linearGradient>'
DEFS = ''.join([
    grad('bR',[(0,'#ff8a80'),(.28,'#dd2531'),(.72,'#a90f1c'),(1,'#6f0812')]), grad('bG',[(0,'#9fe3b4'),(.28,'#2f9f5f'),(.72,'#12693a'),(1,'#073f22')]),
    grad('bO',[(0,'#fff6cf'),(.3,'#ffd35a'),(.72,'#e09a1c'),(1,'#a4660a')]), grad('bC',[(0,'#ffffff'),(.45,'#fbf4e6'),(1,'#d9c7a5')]),
    grad('lR',[(0,'#e23540'),(1,'#9c0e1a')],0), grad('lG',[(0,'#2f9a5c'),(1,'#0b4d2b')],0), grad('lO',[(0,'#ffdf7e'),(1,'#d08c16')],0), grad('lC',[(0,'#ffffff'),(1,'#eadcc0')],0),
    grad('hO',[(0,'#c98614'),(.35,'#ffe79a'),(.65,'#f5bb3a'),(1,'#b8760d')],0,x2=1,y2=0),
    grad('bis',[(0,'#d98f4a'),(.7,'#bd6c2b'),(1,'#96501b')],cy=.3), grad('pele',[(0,'#ffe0c7'),(1,'#f3b48f')]), grad('neve',[(0,'#ffffff'),(1,'#d5e6e6')],0),
    grad('noite',[(0,'#062c1c'),(.6,'#0f5337'),(1,'#2d7f5b')],0), grad('marrom',[(0,'#a9673a'),(1,'#6d3a1b')]), grad('lua',[(0,'#fffbe6'),(1,'#ffe39a')]),
    grad('chama',[(0,'#fff8d0'),(.45,'#ffd044'),(1,'#f07c1a')],cy=.7,cx=.5), '<radialGradient id="luz"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".75"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient>',
    grad('vidro',[(0,'#eafaf6'),(1,'#a9d9d2')]), grad('xR',[(0,'#8f0b17'),(.3,'#cf1f2c'),(.6,'#e8434c'),(1,'#960d19')],0,x2=1,y2=0)])
g = lambda s, x=0, y=0, e=1, r=0, ex=None: f'<g transform="translate({x:.2f} {y:.2f}) rotate({r:.2f}) scale({e if ex is None else ex:.3f} {e:.3f})">{s}</g>'
P = lambda d, f='none', s=None, w=1, o=1, x='': f'<path d="{d}" fill="{f}"' + (f' stroke="{s}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"' if s else '') + (f' opacity="{o}"' if o != 1 else '') + f' {x}/>'
O = lambda x, y, r, f, ry=None, o=1, s=None, w=1: f'<ellipse cx="{x:.2f}" cy="{y:.2f}" rx="{r:.2f}" ry="{(r if ry is None else ry):.2f}" fill="{f}"' + (f' stroke="{s}" stroke-width="{w}"' if s else '') + (f' opacity="{o}"' if o != 1 else '') + '/>'
B = lambda x, y, w, h, f, r=0, s=None, sw=1, o=1: f'<rect x="{x:.2f}" y="{y:.2f}" width="{w:.2f}" height="{h:.2f}" rx="{r}" fill="{f}"' + (f' stroke="{s}" stroke-width="{sw}"' if s else '') + (f' opacity="{o}"' if o != 1 else '') + '/>'
esp = lambda s: s + f'<g transform="scale(-1 1)">{s}</g>'
_n = [0]
def corta(forma, dentro):
    _n[0] += 1; return f'<clipPath id="k{_n[0]}">{forma}</clipPath><g clip-path="url(#k{_n[0]})">{dentro}</g>'
def pol(x, y, r, a): return x + r*math.cos(math.radians(a)), y + r*math.sin(math.radians(a))

# ---------- elementos ----------
def baga(x, y, r=6, q='bR'): return O(x, y, r, f'url(#{q})') + O(x-r*.32, y-r*.36, r*.24, '#fff', o=.85)
def azevinho(L=52, f='lG'):  # folha de azevinho apontando para cima
    h = L*.3; pts = [(0,0),(h*.95,-L*.16),(h*1.15,-L*.42),(h*.95,-L*.68),(0,-L)]
    def lado(s):
        d = 'M0 0'
        for i in range(1,5):
            x0,y0 = pts[i-1]; x1,y1 = pts[i]; d += f'Q{s*(x0+x1)/2*.55:.1f} {(y0+y1)/2 + (L*.02):.1f} {s*x1:.1f} {y1:.1f}'
        return d
    e = P(lado(-1)+'Z', '#2f9a5c' if f == 'lG' else '#e7b94a') + P(lado(1)+'Z', '#146b3c' if f == 'lG' else '#c08a1c')
    e += P(f'M0 0L0 {-L*.93:.1f}', s='#a9dcb0' if f == 'lG' else '#fff0b8', w=L*.02)
    for t in (.24,.47,.68): e += esp(P(f'M0 {-L*t:.1f}Q{h*.4:.1f} {-L*(t+.06):.1f} {h*.72:.1f} {-L*(t+.12):.1f}', s='#a9dcb0' if f == 'lG' else '#fff0b8', w=L*.013, o=.7))
    return e
def raminho(e=1): return g(g(azevinho(),0,0,1,-62)+g(azevinho(),0,0,1,62)+g(azevinho(46),0,0,1,0)+baga(-7,2,7.5)+baga(8,3,7.5)+baga(0,-9,7.5), e=e)
def pinho(L=80, n=26, w=2.1, a=22, cs=('#0d4f2c','#23834b','#46a968')):  # galho de pinheiro para cima
    s = P(f'M0 0Q{L*.04:.1f} {-L*.5:.1f} 0 {-L}', s='#6b4322', w=w*1.3)
    for k, c in enumerate(cs):
        d = ''
        for i in range(n):
            t = i/(n-1); y = -L*(.04+.93*t); l = a*(1-.55*t)*(1-.16*k); q = 38+10*math.sin(i*2.1+k*2)
            for sg in (-1,1): X, Y = pol(0, y - k*1.3, l, -90+sg*q); d += f'M0 {y - k*1.3:.1f}L{X:.1f} {Y:.1f}'
        s += P(d + f'M0 {-L}L0 {-L-a*.45:.1f}', s=c, w=w*(1-.18*k))
    return s
def laco(q='R', e=1, cauda=True):
    a, b, m, br = {'R':('lR','#7c0a15','#c51c29','#ff9a94'),'O':('lO','#a86a0a','#eeb236','#fff4c4'),'G':('lG','#073a20','#1c7a45','#9fe0b3'),'C':('lC','#cdb78c','#f3e8d0','#ffffff')}[q]
    c = esp(P('M-3 4C-12 26 -30 50 -50 72L-32 70L-24 86C-10 60 2 34 5 8Z', f'url(#{a})')+P('M-3 10C-14 34 -26 52 -40 70',s=b,w=1.3,o=.45)+P('M1 14C-6 38 -14 54 -23 72',s=br,w=1.2,o=.5)) if cauda else ''
    v = esp(P('M0 0C-18 -36 -60 -50 -69 -28C-75 -12 -70 16 -59 21C-42 26 -14 14 0 0Z', f'url(#{a})')
        + P('M-9 -1C-24 -21 -48 -31 -55 -19C-59 -9 -55 7 -48 9C-36 11 -20 6 -9 -1Z', b) + P('M-9 -1C-24 -12 -42 -16 -53 -11C-56 -4 -53 6 -48 9C-36 11 -20 6 -9 -1Z', m, o=.8)
        + P('M-14 -17C-30 -33 -50 -39 -61 -30', s=br, w=2.2, o=.75) + P('M-12 10C-26 17 -42 21 -56 17', s=b, w=1.3, o=.45))
    n = P('M-11 -12C-5 -16 5 -16 11 -12C14 -5 14 6 11 13C5 17 -5 17 -11 13C-14 6 -14 -5 -11 -12Z', f'url(#{a})') + P('M-5 -11C-7 -3 -7 5 -5 12M5 -11C7 -3 7 5 5 12', s=b, w=1.2, o=.5) + P('M-8 -9C-4 -11 1 -11 4 -10', s=br, w=1.8, o=.8)
    return g(c+v+n, e=e)
def estrela(r, n=5, k=.42, a=-90): return 'M'+'L'.join('{:.2f} {:.2f}'.format(*pol(0,0,r if i%2==0 else r*k,a+i*180/n)) for i in range(2*n))+'Z'
def facetada(r, n=5, k=.42, cs=('#ffe58e','#dd9a1f'), a=-90):
    s = ''
    for i in range(2*n):
        x0,y0 = pol(0,0,r if i%2==0 else r*k,a+i*180/n); x1,y1 = pol(0,0,r if i%2 else r*k,a+(i+1)*180/n); s += P(f'M0 0L{x0:.2f} {y0:.2f}L{x1:.2f} {y1:.2f}Z', cs[i%2], cs[i%2], .3)
    return s
def brilhos(c, seed, n=9, livre=None):  # estrelinhas e pontos ao redor
    rd = random.Random(seed); s = ''; ps = []
    for _ in range(900):
        if len(ps) >= n: break
        x, y = rd.uniform(-86,86), rd.uniform(-130,130)
        if (abs(x) < 66 and abs(y) < 104) or any(math.hypot(x-a,y-b) < 34 for a,b in ps): continue
        ps.append((x,y))
    for i,(x,y) in enumerate(ps):
        r = rd.uniform(3.4,6)
        s += g(P(f'M0 {-r}Q{r*.14} {-r*.14} {r} 0Q{r*.14} {r*.14} 0 {r}Q{-r*.14} {r*.14} {-r} 0Q{-r*.14} {-r*.14} 0 {-r}Z', c), x, y) if i%3 else O(x,y,1.7,c)
    return s
def floco(r, c, w=3):
    s = ''
    for i in range(6): s += g(P(f'M0 0L0 {-r}M0 {-r*.42}L{r*.2} {-r*.62}M0 {-r*.42}L{-r*.2} {-r*.62}M0 {-r*.68}L{r*.17} {-r*.86}M0 {-r*.68}L{-r*.17} {-r*.86}', s=c, w=w), r=i*60)
    return s + P(estrela(r*.2,6,.6), c)
def casq(y, c='hO'): return B(-9,y,18,12,f'url(#{c})',2) + O(0,y-3.4,4.6,'none',s='#d99a22',w=2.4)

# ---------- motivos (bg = 'R', 'G' ou 'C') ----------
def outro(bg, a, b): return a if bg == 'G' else b
def bolaN(r, q, tipo, fio=60):
    d = {'bR':'#ffd35a','bG':'#ffd35a','bO':'#b5121f','bC':'#b5121f'}[q]; f = O(0,0,r,'#000'); s = ''
    if tipo == 'faixa':
        s = B(-r,-r*.3,2*r,r*.6,d,o=.95)+P(f'M{-r} {-r*.38}L{r} {-r*.38}M{-r} {r*.38}L{r} {r*.38}',s=d,w=r*.035)
        s += ''.join(g(P(estrela(r*.17),{'bO':'#ffe9a8','bC':'#fff'}.get(q,'#b5121f' if q=='bG' else '#0f5c36')),x*r*.45,0) for x in (-2,-1,0,1,2))
    if tipo == 'floco': s = floco(r*.68, d, r*.05)+''.join(O(*pol(0,0,r*.84,i*30+15),r*.035,d) for i in range(12))
    if tipo == 'zigue':
        for y,w in ((-.45,.05),(0,.09),(.45,.05)): s += P('M'+'L'.join(f'{-r+i*r/4:.1f} {r*(y+(.1 if i%2 else -.1)):.1f}' for i in range(9)),s=d,w=r*w)
        s += ''.join(O((i-3)*r*.28,y*r,r*.045,d) for y in (-.24,.24) for i in range(7))
    if tipo == 'ramo':
        for a in range(0,360,60): s += g(P(f'M0 {-r*.1}Q{r*.06} {-r*.4} 0 {-r*.68}',s=d,w=r*.03)+''.join(g(O(r*.1,0,r*.1,d,r*.045),0,-r*t,r=sg) for t in (.3,.43,.56) for sg in (-35,215)),r=a)
        s += P(estrela(r*.14),d)
    return P(f'M0 {-r-10}L0 {-r-10-fio}',s='#d99a22',w=1.5)+casq(-r-9)+O(0,0,r,f'url(#{q})')+corta(f,s)+corta(f,O(-r*.12,-r*.1,r*1.12,'none',o=.0)+P(f'M{-r} {r*.35}A{r} {r} 0 0 0 {r} {r*.35}L{r} {r}L{-r} {r}Z','#000',o=.13))+P(f'M{-r*.72} {-r*.3}Q{-r*.58} {-r*.66} {-r*.24} {-r*.78}',s='#fff',w=r*.085,o=.8)+O(-r*.77,-r*.1,r*.05,'#fff',o=.75)
def bola(bg): return g(g(bolaN(58,{'R':'bO','G':'bR','C':'bG'}[bg],{'R':'ramo','G':'floco','C':'faixa'}[bg],110),0,22)+g(laco({'R':'G','G':'O','C':'R'}[bg],.5),0,-52))
def bolas3(bg):
    a,b,c = {'R':('bO','bG','bC'),'G':('bR','bO','bC'),'C':('bR','bO','bG')}[bg]
    return g(bolaN(29,a,'zigue',120),-42,-28)+g(bolaN(31,b,'ramo',190),2,54)+g(bolaN(26,c,'floco',110),46,-34)
def presente(bg):
    cx,ft,q = {'R':('lC','R','G'),'G':('lR','O','O'),'C':('lG','O','O')}[bg]
    if bg == 'R': ft = 'G'
    fx = {'O':'hO','G':'lG'}[ft]; pt = {'R':'#d9a02c','G':'#ff8a86','C':'#6fc28e'}[bg]
    s = O(0,84,70,'#000',7,.16)+B(-60,-18,120,100,f'url(#{cx})',3)
    s += corta(B(-60,-18,120,100,'#000',3),''.join(g(P(estrela(4.6),pt),x+(11 if j%2 else 0),y) for j,y in enumerate(range(-6,84,17)) for x in range(-55,66,22)))
    s += B(-11,-18,22,100,f'url(#{fx})')+B(-60,-18,120,9,'#000',o=.16)+B(-66,-40,132,25,f'url(#{cx})',3)+B(-11,-40,22,25,f'url(#{fx})')+P('M-62 -36L-14 -36',s='#fff',w=1.6,o=.5)
    return g(s+g(laco(q,.78),0,-46),0,14)
def presentes(bg):
    def cx(x,y,w,h,f,ft,t,q): 
        d = {'l':P('M'+'M'.join(f'{x+i} {y}L{x+i} {y+h}' for i in range(8,int(w),12)),s='#fff',w=3,o=.45),'p':''.join(O(x+7+(i%9)*13+(6 if (i//9)%2 else 0),y+8+(i//9)*12,2.4,'#fff',o=.75) for i in range(63))}[t]
        fm=B(x,y,w,h,'#000',2); return B(x,y,w,h,f'url(#{f})',2)+corta(fm,d+B(x+w*.58,y,w*.42,h,'#000',o=.08))+B(x+w/2-6,y,12,h,f'url(#{ft})')
    a = {'R':('lC','lG','lO'),'G':('lR','lC','lO'),'C':('lR','lG','lO')}[bg]
    s = O(0,92,76,'#000',6,.16)+cx(-68,28,78,62,a[0],'hO','l','O')+cx(14,46,54,44,a[1],'hO' if a[1]!='lC' else 'lG','p','O')+cx(-52,-26,66,54,a[2],'lR' if bg!='R' else 'lG','p','O')+cx(20,2,40,44,a[0],'lG' if a[0]!='lG' else 'hO','p','R')
    return g(s+g(laco('R' if bg!='R' else 'G',.6),-19,-30)+g(laco('G' if bg!='G' else 'O',.38),40,0),0,-8,1.14)
def biscoito(bg):
    ic='#fffaf0'; f='url(#bis)'; ct='#8a4717'
    corpo='M-17 -28C-34 -30 -52 -32 -62 -24C-72 -14 -66 2 -52 2C-42 2 -34 0 -27 0C-26 20 -34 44 -44 62C-50 78 -38 92 -24 88C-12 84 -6 66 0 54C6 66 12 84 24 88C38 92 50 78 44 62C34 44 26 20 27 0C34 0 42 2 52 2C66 2 72 -14 62 -24C52 -32 34 -30 17 -28Z'
    s=P(corpo,f,ct,2.4)+O(0,-58,38,f,36,s=ct,w=2.4)+P('M-18 -31C-8 -25 8 -25 18 -31L18 -24L-18 -24Z','#bd6c2b')
    s+=esp(P('M-58 -23q4 5 1 10t1 12M-46 63q7 -1 10 5t11 7',s=ic,w=3))+esp(O(-14,-62,4.6,'#3a1608')+O(-15.4,-63.6,1.4,'#fff')+O(-22,-50,5.5,'#e0705a',4,.6))+P('M-13 -48Q0 -36 13 -48',s=ic,w=3.2)
    s+=P('M-30 -78q5 -6 10 -4t10 -5t10 0t10 5t10 4',s=ic,w=3)
    return g(s+baga(0,2,5.5)+baga(0,20,5.5,'bG')+baga(0,37,5.5)+g(laco('R' if bg!='R' else 'G',.42),0,-21),0,0,1.08)
def biscoitos(bg):
    ic='#fffaf0'
    def bc(d,x,y,r,dec): return g(P(d,'url(#bis)','#8a4717',2.4)+g(P(d,'none',ic,3),e=.82)+dec,x,y,1,r)
    cor='M0 34C-46 4 -40 -30 -18 -30C-6 -30 0 -20 0 -14C0 -20 6 -30 18 -30C40 -30 46 4 0 34Z'
    arv='M0 -46L24 -14L14 -14L34 16L20 16L20 34L-20 34L-20 16L-34 16L-14 -14L-24 -14Z'
    est='M'+' '.join(('L' if i else '')+'{:.1f} {:.1f}'.format(*pol(0,0,44 if i%2==0 else 24,-90+i*36)) for i in range(10))+'Z'
    return bc(est,-30,-62,-12,floco(17,ic,2.2))+bc(arv,36,-24,10,P('M-13 -4q7 6 13 0t13 0M-20 14q7 6 13 0t14 0t13 0',s=ic,w=2.6)+baga(0,-22,3.4)+baga(-7,6,3)+baga(8,6,3,'bO'))+bc(cor,-34,38,-10,baga(-10,-8,4)+baga(10,-8,4)+baga(0,8,4,'bG'))+g(biscoito(bg),36,64,.46,8)
def casinha(bg):
    ic='#fffaf0'
    s=O(0,86,80,'#fff',9)+B(-50,-6,100,90,'url(#bis)',2)+B(22,-72,16,34,'url(#bis)')+P('M18 -72q4 -7 8 -2t8 0t8 2v6h-24Z',ic)
    s+=P('M0 -84L72 2L-72 2Z','url(#bR)')+corta(P('M0 -84L72 2L-72 2Z','#000'),''.join(P('M'+' '.join(f'{x} {y}a9 9 0 0 0 18 0' for x in range(-90+(9 if j%2 else 0),90,18)),s='#ffb3a8',w=1.7) for j,y in enumerate(range(-70,2,13))))
    s+=P('M-76 2L0 -89L76 2',s=ic,w=9)+P('M-76 4'+'q5 14 10 0'*15,ic)+''.join(baga(x,y,4,q) for x,y,q in ((-58,-16,'bG'),(-38,-40,'bO'),(-18,-64,'bG'),(18,-64,'bO'),(38,-40,'bG'),(58,-16,'bO')))
    s+=P('M-14 84L-14 46A14 14 0 0 1 14 46L14 84Z','url(#lG)',ic,3)+baga(8,64,2.4,'bO')
    s+=esp(B(-43,28,22,24,'#ffd868',2,ic,3)+P('M-32 28L-32 52M-43 40L-21 40',s=ic,w=2))+g(P('M0 6C-10 -2 -8 -9 -3.5 -9C-1 -9 0 -7 0 -5C0 -7 1 -9 3.5 -9C8 -9 10 -2 0 6Z','#b5121f'),0,-32,2)
    s+=esp(g(P('M0 0L0 -20',s=ic,w=3)+O(0,-26,9,'url(#bR)')+P('M0 -26m-5 0a5 5 0 1 1 5 5',s=ic,w=2.2),-62,86))
    return g(s,0,4,1.08)
def gorro(e=1,pomp=True):
    s=P('M-46 0C-44 -46 -20 -78 14 -78C44 -78 62 -52 68 -18C58 -28 48 -34 40 -34C46 -22 48 -10 47 0Z','url(#bR)')+P('M-24 -8C-18 -36 0 -56 22 -62M8 -6C12 -26 22 -36 38 -36',s='#7c0a15',w=2,o=.45)
    s+=P('M-54 -4C-58 -14 -46 -18 -40 -13C-34 -21 -22 -20 -18 -13C-12 -21 0 -21 4 -13C10 -21 22 -20 26 -13C32 -20 44 -18 46 -12C56 -14 60 -2 54 4C58 12 48 18 40 14C34 20 22 20 18 14C12 20 0 20 -4 14C-10 20 -22 20 -26 14C-32 19 -44 18 -46 11C-56 12 -60 2 -54 -4Z','url(#bC)','#cbb68c',1.3)
    if pomp: s+=O(69,-8,14,'url(#bC)',s='#cbb68c',w=1.3)
    return g(s,e=e)
def rosto():
    b='#fffdf6'; s=P('M-52 -14C-72 4 -70 32 -57 42C-61 58 -46 70 -34 67C-28 82 -10 86 0 80C10 86 28 82 34 67C46 70 61 58 57 42C70 32 72 4 52 -14Z','url(#bC)','#cbb68c',1.3)
    s+=P('M-27 46C-26 58 -18 66 -9 69M27 46C26 58 18 66 9 69M0 50C-3 58 3 64 0 71M-49 26C-51 38 -44 46 -37 50M49 26C51 38 44 46 37 50',s='#d9c7a5',w=2)
    s+=O(0,2,42,'url(#pele)',34)+esp(O(-24,14,9.5,'#ef8d7b',7,.65)+O(-15,-4,4.4,'#3a1608',5.4)+O(-16.4,-6,1.5,'#fff')+P('M-25 -16Q-16 -23 -7 -16',s=b,w=5.5))
    s+=P('M-10 32Q0 44 10 32Q0 36 -10 32Z','#a3141f')+esp(P('M0 18C-10 12 -26 16 -34 28C-42 32 -48 28 -50 22C-50 38 -34 44 -22 40C-10 38 -2 30 0 22Z',b,'#e3d3b4',1.2))+O(0,11,10,'#f0997c',8.4)+O(-3,8,3,'#fff',2,.55)
    return s
def noel(bg): return g(g(rosto(),0,6)+g(gorro(1.02),0,-22),-7,2,1.16)
def noelinteiro(bg):
    s=O(0,104,58,'#000',6,.16)
    s+=esp(P('M-8 70L-34 70L-36 92L-6 92Z','url(#lR)')+P('M-37 86L-6 86L-6 104L-46 104C-50 94 -42 90 -37 90Z','#2b1510')+B(-39,82,35,9,'url(#bC)',4))
    if bg != 'x': s+=g(P('M-30 40C-44 0 -30 -34 -4 -44L4 -44C32 -32 44 2 30 40C10 50 -12 50 -30 40Z','url(#marrom)')+P('M-12 -46C-18 -56 -10 -60 0 -56C10 -60 18 -56 12 -46Z','url(#marrom)')+B(-13,-48,26,6,'url(#hO)',2)+g(P(estrela(11),OURO),0,4),52,40,1.05,12)
    s+=P('M-30 -10C-52 14 -56 50 -44 76C-20 84 20 84 44 76C56 50 52 14 30 -10Z','url(#bR)')+B(-6.5,-6,13,84,'url(#bC)',4)
    s+=P('M-51 40C-20 48 20 48 51 40L52 53C20 61 -20 61 -52 53Z','#2b1510')+B(-13,41,26,18,'none',3,'#f2b632',4)
    s+=P('M-28 2C-46 6 -66 -8 -72 -30L-56 -38C-50 -22 -40 -16 -24 -18Z','url(#lR)')+g(B(-11,-6,22,11,'url(#bC)',5)+P('M-9 -5C-14 -16 -8 -28 0 -27C10 -28 14 -16 9 -5Z','url(#lG)'),-65,-36,1,-22)
    s+=P('M30 0C46 8 56 22 54 36L38 38C36 26 30 20 22 16Z','url(#lR)')+B(34,33,24,10,'url(#bC)',5)+O(46,48,10,'url(#lG)')
    return g(s+g(g(rosto(),0,6)+g(gorro(1.02),0,-22),0,-40,.74),2,-2,1.06)
def guirlanda(bg):
    rd=random.Random(5); s=''
    for k,(c1,rr) in enumerate((('#0b4526',54),('#176c3d',54),('#2f9457',55),('#5cb87c',54))):
        d=''
        for i in range(210 if k<3 else 90):
            a=rd.uniform(0,360); r0=rr+rd.uniform(-15,15)*(1-.15*k); x,y=pol(0,0,r0,a); X,Y=pol(x,y,rd.uniform(10,17),a+90+rd.uniform(-60,60)); d+=f'M{x:.1f} {y:.1f}L{X:.1f} {Y:.1f}'
        s+=P(d,s=c1 if not(bg=='G' and k==0) else '#2f9457',w=3.4-.5*k)
    for i,a in enumerate(range(-60,240,30)):
        x,y=pol(0,0,54+(6 if i%2 else -5),a); s+=baga(x,y,8 if i%2 else 6.4,'bO' if i%2 else 'bR')
        if i%2==0: s+=''.join(baga(*pol(x,y,9,a+q),4,'bR') for q in (60,200))
    return g(s+g(laco('O' if bg=='R' else 'R',.8),0,56),0,-14,1.14)
def arvore(bg):
    s=O(0,100,46,'#000',6,.16)+B(-9,72,18,24,'url(#marrom)',2)+P('M-20 84L20 84L15 102L-15 102Z','url(#lR)' if bg!='R' else 'url(#lO)')
    cs=[(-66,38,.62),(-30,54,.8),(10,68,1)]
    for i,(y,w,_) in reversed(list(enumerate(cs))):
        y1=y+66; d=f'M0 {y-20}C{-w*.3:.0f} {y+18} {-w*.7:.0f} {y1-20} {-w} {y1-8}'; n=5+i
        for j in range(n): x0=-w+2*w*j/n; x1=-w+2*w*(j+1)/n; d+=f'Q{(x0+x1)/2:.1f} {y1+10} {x1:.1f} {y1-8 if j==n-1 else y1-3}'
        d+=f'C{w*.7:.0f} {y1-20} {w*.3:.0f} {y+18} 0 {y-20}Z'
        s+=P(d,'url(#lG)','#5cb87c' if bg=='G' else 'none',1.6)+corta(P(d,'#000'),P(f'M{w*.15} {y-20}L{w*1.1} {y1+20}L{w*.3} {y1+20}Z','#000',o=.12)+P(f'M{-w} {y1-16}Q0 {y1+8} {w} {y1-34}',s='#ffd35a',w=3.4)+P(f'M{-w*.6} {y1-42}Q0 {y1-24} {w*.6} {y1-54}',s='#ffd35a',w=2.4))
    for x,y,q in ((-40,58,'bR'),(-8,66,'bO'),(28,58,'bR'),(-22,20,'bO'),(14,24,'bR'),(38,34,'bO'),(-14,-18,'bR'),(14,-14,'bO'),(-34,28,'bC'),(0,44,'bC'),(0,-46,'bR')): s+=baga(x,y,6,q)
    return g(s+g(facetada(17),0,-92),0,2,1.08)
def bengala1(fx='#c51c29'):
    d='M0 80L0 -36A25 25 0 0 1 50 -36L50 -28'; c='M-9 80L-9 -36A34 34 0 0 1 59 -36L59 -28A9 9 0 0 1 41 -28L41 -36A16 16 0 0 0 9 -36L9 80A9 9 0 0 1 -9 80Z'
    st=''.join(P(f'M-16 {y}L66 {y-46}',s=fx,w=8.4) for y in range(-90,140,20))
    return P(d,s='#d9c7a5',w=20)+P(c,'#fffaf0')+corta(P(c,'#000'),st)+P('M-5 76L-5 -36A30 30 0 0 1 24 -65',s='#fff',w=2.6,o=.75)
def bengalas(bg):
    s=g(bengala1(),-37,10,1,-26)+g(f'<g transform="scale(-1 1)">{bengala1(fx="#c51c29" if bg!="C" else "#15713f")}</g>',37,10,1,26)
    return g(s+g(raminho(.8),0,38,1,180)+g(laco('O' if bg=='R' else 'R',.72),0,22),0,-6,1.05)
def meia(bg):
    m={'R':('lG','bG'),'G':('lR','bR'),'C':('lR','bR')}[bg]
    d='M-32 -50L26 -50C24 -20 24 8 28 22C36 38 62 42 66 60C70 80 50 90 30 88C6 86 -20 78 -30 58C-38 36 -30 -10 -32 -50Z'
    s=g(bengala1(),-14,-88,.62,-12)+g(presente('C' if bg!='C' else 'G'),14,-78,.34,10)+g(O(0,0,15,'url(#bis)',s='#8a4717',w=1.6)+esp(O(-5,-2,2,'#3a1608'))+P('M-5 4Q0 8 5 4',s='#fffaf0',w=1.6),-6,-74)
    s+=P(d,f'url(#{m[1]})')+corta(P(d,'#000'),P('M40 40Q70 40 80 70L40 100Z','#ffd35a')+P('M-44 44Q-10 40 -8 90L-50 90Z','#ffd35a')+''.join(g(floco(9,'#fff7e6',1.7),x,y) for x,y in ((-14,-14),(10,2),(-8,24),(14,46),(12,-26)))+P('M4 -50C10 0 0 40 30 90L80 90L40 -50Z','#000',o=.08))
    s+=B(-42,-66,78,27,'url(#bC)',12)+P('M-34 -46q4 5 8 0t8 0t8 0t8 0t8 0t8 0t8 0',s='#d9c7a5',w=1.6)+g(raminho(.5),-3,-48)
    return g(s,-6,12,1.04)
def sinos(bg):
    def sino(): return O(0,49,11,'url(#bO)')+P('M0 -46C-26 -46 -32 -18 -34 8C-36 28 -46 34 -50 42L50 42C46 34 36 28 34 8C32 -18 26 -46 0 -46Z','url(#hO)')+O(0,42,50,'#c98614',7)+O(0,41,42,'#8f5a08',4.6)+P('M-34 14Q0 24 34 14M-33 6Q0 16 33 6',s='#a86a0a',w=1.8)+P('M-20 -20C-24 -6 -24 4 -25 12',s='#fff',w=4,o=.6)
    v='R' if bg!='R' else 'G'
    return g(g(sino(),-32,28,.98,16)+g(sino(),34,30,.98,-16)+g(azevinho(56),-6,-38,1,-78)+g(azevinho(56),6,-38,1,78)+g(azevinho(46),-4,-44,1,-38)+g(azevinho(46),4,-44,1,38)+g(laco(v,.8),0,-40)+baga(-9,-64,6.5,'bR')+baga(8,-65,6.5,'bR')+baga(0,-74,6.5,'bR'),0,4,.99)
def vela(bg):
    s=O(0,-66,62,'url(#luz)')+g(pinho(66,18),-10,62,1,-72)+g(pinho(66,18),10,62,1,72)+g(pinho(52,16),-10,60,1,-44)+g(pinho(52,16),10,60,1,44)
    q='#eadcc0' if bg!='C' else '#7c0a15'; f='bC' if bg!='C' else 'xR'
    s+=B(-21,-36,42,96,'url(#lC)' if bg!='C' else 'url(#xR)',3)+B(8,-34,13,94,'#000',o=.07)+O(0,-36,21,'#fffdf4' if bg!='C' else '#e8434c',6)+P('M-21 -34C-20 -10 -12 -12 -12 -22C-10 -2 -2 2 0 -18C2 -26 8 -24 8 -14C10 -2 18 -10 21 -34Z','#fffdf4' if bg!='C' else '#e8434c',q,1)
    s+=P('M0 -38L0 -48',s='#3a1608',w=2.4)+P('M0 -100C-16 -76 -16 -48 0 -46C16 -48 16 -76 0 -100Z','url(#chama)')+P('M0 -78C-6 -66 -6 -53 0 -52C6 -53 6 -66 0 -78Z','#fffbe0')
    return g(s+g(azevinho(50),-6,64,1,-62)+g(azevinho(50),6,64,1,62)+g(azevinho(44),-4,64,1,-108)+g(azevinho(44),4,64,1,108)+baga(-11,62,8)+baga(10,63,8)+baga(0,52,8)+baga(0,71,7,'bO'),0,14,1.1)
def azevinhos(bg):
    return g(g(azevinho(86),0,4,1,-58)+g(azevinho(86),0,4,1,58)+g(azevinho(78),0,8,1,-150)+g(azevinho(78),0,8,1,150)+g(azevinho(76),0,0,1,-2)+baga(-15,-2,14)+baga(15,-1,14)+baga(0,20,14)+baga(0,-18,11),0,0,1.02)
def ramobagas(bg):
    s=g(pinho(170,44,2.2,34,('#1c7a45','#2f9457','#79cb95') if bg=='G' else ('#0d4f2c','#23834b','#46a968')),-34,84,1,20)
    ax,ay=pol(0,0,1,-70)
    for i,(p,sg) in enumerate(((44,1),(66,-1),(86,1),(108,-1),(126,1),(146,-1))):
        x,y=-34+ax*p,84+ay*p; X,Y=pol(x,y,25-i*1.6,-70+sg*78); X2,Y2=pol(x,y,33-i*2,-70+sg*48)
        s+=P(f'M{x:.1f} {y:.1f}L{X:.1f} {Y:.1f}M{x:.1f} {y:.1f}L{X2:.1f} {Y2:.1f}',s='#6b4322',w=2)+baga(X,Y,8.4)+baga(X2,Y2,7)+baga(x+ax*3,y,6)
    for x,y,r in ((-34,66,-30),(-18,74,18)): s+=g(''.join(P(f'M{-w} {yy}Q0 {yy+13} {w} {yy}Q0 {yy-10} {-w} {yy}Z',c,'#4a2710',.8) for yy,w,c in ((-16,6,'#a9673a'),(-9,11,'#8d5229'),(-1,14,'#a9673a'),(8,14,'#8d5229'),(17,11,'#a9673a'),(25,6,'#8d5229'))),x,y,1.15,r)
    return g(s,0,-2,1.02)
def poinsetia(bg):
    def pet(L,w,a,b): return P(f'M0 0C{-w} {-L*.3:.0f} {-w*.8:.0f} {-L*.72:.0f} 0 {-L}Z',a)+P(f'M0 0C{w} {-L*.3:.0f} {w*.8:.0f} {-L*.72:.0f} 0 {-L}Z',b)+P(f'M0 -8L0 {-L*.88:.0f}',s='#fff',w=1,o=.35)+esp(P(f'M0 {-L*.35:.0f}L{w*.4:.0f} {-L*.52:.0f}M0 {-L*.55:.0f}L{w*.32:.0f} {-L*.7:.0f}',s='#fff',w=.8,o=.25))
    a,b,c,d = ('#e9414a','#b5121f','#f4636a','#cc1c29') if bg!='R' else ('#fffaf0','#e9d8b6','#ffffff','#f3e6cc')
    s=''.join(g(pet(94,24,'#2f9a5c','#146b3c'),r=i*60+30) for i in range(6))+''.join(g(pet(80,25,a,b),r=i*60) for i in range(6))+''.join(g(pet(54,20,c,d),r=i*60+30) for i in range(6))+''.join(g(pet(30,12,a,b),r=i*72) for i in range(5))
    return s+''.join(baga(*pol(0,0,9,i*60),4.4,'bO') for i in range(6))+baga(0,0,4.6,'bO')
def estrelao(bg):
    cs=('#ffe58e','#d3901a') if bg!='C' else ('#f8c94f','#b97a0e')
    return g(facetada(56,8,.36,cs,-67.5)+facetada(92,4,.2,cs)+O(0,0,8,'#fff6cf'),e=.98)
def flocao(bg):
    c={'R':'#fffaf0','G':'#fffaf0','C':'#b5121f'}[bg]
    s=floco(82,c,5)+''.join(O(*pol(0,0,50,i*60),4,OURO) for i in range(6))+''.join(g(P('M0 -26L7 -36L0 -48L-7 -36Z',OURO),r=i*60) for i in range(6))+P(estrela(18,6,.6),c)+O(0,0,6,OURO)
    return s
def boneco(bg):
    s=O(0,98,66,'url(#neve)',12)+P('M-34 24L-72 -4M-60 5L-72 14M-62 3L-64 -14M34 24L72 -4M60 5L72 14M62 3L64 -14',s='#6b4322',w=4)
    s+=O(0,58,48,'url(#neve)',44)+O(0,2,36,'url(#neve)',33)+O(0,-46,28,'url(#neve)',26)+P('M20 82C40 72 46 54 40 34M22 24C34 14 36 0 32 -12',s='#a9c9c9',w=2,o=.6)
    s+=esp(O(-10,-52,3.4,'#2b1510',4)+O(-17,-41,5,'#f0a090',3.4,.7))+P('M0 -46L24 -40L0 -38Z','#f28a2a')+P('M-12 -34Q0 -26 12 -34',s='#2b1510',w=2.2)
    s+=P('M-30 -24C-10 -12 12 -12 30 -24L32 -10C12 2 -12 2 -32 -10Z','url(#lR)' if bg!='R' else 'url(#lG)')+P('M10 -10L30 -14L36 34L16 38Z','url(#lR)' if bg!='R' else 'url(#lG)')+P('M16 38L18 46M22 37L24 45M29 36L31 44',s='#ffd35a',w=2.6)+P('M13 6L33 2M15 18L35 14',s='#ffd35a',w=3)
    s+=baga(0,16,4.4,'bG' if bg!='G' else 'bR')+baga(0,46,4.4,'bG' if bg!='G' else 'bR')+baga(0,64,4.4,'bG' if bg!='G' else 'bR')
    s+=B(-25,-112,50,44,'#2b1510',3)+O(0,-68,38,'#2b1510',7)+B(-25,-84,50,11,'url(#lR)' if bg!='R' else 'url(#lO)')+g(raminho(.3),14,-80)
    return g(s,0,8,.98)
def rena(bg):
    ch=P('M-16 -46C-22 -66 -40 -70 -46 -94M-24 -64C-36 -62 -48 -66 -58 -76M-38 -76C-34 -86 -32 -94 -34 -104',s='#e0b076' if bg!='C' else '#8a5326',w=8)
    s=esp(ch+P('M-32 -34C-56 -52 -76 -42 -78 -30C-66 -16 -46 -14 -32 -20Z','#7b431f')+P('M-40 -32C-54 -42 -66 -38 -69 -31C-60 -23 -48 -22 -40 -25Z','#e9a88a'))
    s+=P('M0 -56C-34 -56 -42 -28 -36 0C-34 14 -42 30 -36 46C-28 64 28 64 36 46C42 30 34 14 36 0C42 -28 34 -56 0 -56Z','url(#marrom)')+O(0,34,31,'#e3b88f',25)
    s+=esp(O(-15,-10,6.6,'#fff',8)+O(-14,-9,4.6,'#2b1510',6)+O(-15.6,-12,1.8,'#fff')+P('M-24 -24Q-15 -29 -8 -24',s='#4a2710',w=3)+O(-24,22,6,'#ef8d7b',4.6,.6))
    s+=P('M-12 44Q0 54 12 44M0 34L0 48',s='#4a2710',w=2.6)+baga(0,22,14)+P('M-7 -56C-9 -68 0 -72 4 -64C10 -70 14 -60 6 -55Z','#7b431f')
    return g(s+P('M-40 60C-16 74 16 74 40 60L44 78C16 92 -16 92 -44 78Z','url(#lR)' if bg!='R' else 'url(#lG)')+P('M-26 72l3 13M-9 76l1 13M9 76l-1 13M26 72l-3 13',s='#ffd35a',w=4)+g(raminho(.52),-24,-46,1,-14),0,10,1.1)
def gorroM(bg): return g(g(gorro(1.45),0,34)+g(raminho(.62),-40,34),-15,-4,.88)
def cacau(bg):
    m={'R':'lG','G':'lR','C':'lR'}[bg]
    s=O(-4,86,66,'#000',6,.16)+P('M40 6C78 0 82 56 38 58',s='#fffaf0',w=13)+P('M40 6C78 0 82 56 38 58',s='#d9c7a5',w=3,o=.5)+g(bengala1(),20,-52,.72,18)
    s+=P('M-52 -14L46 -14L40 66C38 80 30 86 18 86L-24 86C-36 86 -44 80 -46 66Z',f'url(#{m})')+P('M-42 0L-37 62',s='#fff',w=4.5,o=.35)
    s+=g(floco(23,'#fffaf0',3.2),-3,36)+O(-3,-14,49,'#fffaf0',11)+O(-3,-13,43,'#5a2a12',8)
    s+=g(B(-13,-9,26,18,'url(#bC)',6),-24,-20,1,-14)+g(B(-13,-9,26,18,'url(#bC)',6),4,-22,1,10)+g(B(-11,-8,22,16,'url(#bC)',6),-10,-34,1,4)
    s+=''.join(P(f'M{x} {y}c-8 -10 8 -16 0 -28s6 -14 2 -22',s='#fffaf0' if bg!='C' else '#cdb78c',w=3.6,o=.6) for x,y in ((-34,-46),(-12,-54)))
    return g(s,-2,6,1.12)
def globo(bg):
    f=O(0,-18,62,'#000'); s=O(0,-18,62,'url(#vidro)')+corta(f,P('M-70 26C-30 10 20 18 70 22L70 60L-70 60Z','#fff')+g(arvore('C'),-20,-6,.42)+g(casinha('C'),26,8,.36)+''.join(O(x,y,2,'#fff') for x,y in ((-40,-50),(-20,-66),(4,-54),(26,-60),(44,-36),(-50,-20),(10,-34),(-6,-74),(34,-22))))
    s+=O(0,-18,62,'none',s='#ffffff',w=3)+P('M-48 -36Q-40 -64 -12 -71',s='#fff',w=6,o=.8)+P('M-48 36C-20 46 20 46 48 36L60 74C30 88 -30 88 -60 74Z','url(#lR)' if bg!='R' else 'url(#lG)')+P('M-50 42C-20 53 20 53 50 42M-59 72C-30 85 30 85 59 72',s='#ffd35a',w=3.4)+g(P(estrela(9),OURO),0,63)+g(P(estrela(6),OURO),-26,60)+g(P(estrela(6),OURO),26,60)
    return g(s,0,-2,1.14)
def luvas(bg):
    q={'R':'lG','G':'lR','C':'lR'}[bg]
    d='M-24 30C-30 0 -30 -30 -20 -46C-10 -58 14 -58 22 -44C28 -32 28 -20 27 -12C36 -22 50 -20 48 -6C46 8 30 14 26 30Z'
    l=P(d,f'url(#{q})')+corta(P(d,'#000'),P('M-40 6L60 6M-40 12L60 12',s='#fffaf0',w=2.4)+g(floco(15,'#fffaf0',2.6),0,-24)+P('M-40 20'+'l6 -5l6 5'*9,s='#ffd35a',w=2.4))+B(-30,27,62,22,'url(#bC)',9)
    return P('M-38 40C-20 100 30 60 44 44',s=OURO,w=3)+g(l,-38,8,1.08,-14)+g(f'<g transform="scale(-1 1)">{l}</g>',40,14,1.08,14)+g(P('M0 12C-20 -4 -16 -18 -7 -18C-2 -18 0 -14 0 -10C0 -14 2 -18 7 -18C16 -18 20 -4 0 12Z',OURO),0,-70,1.3)
def lacao(bg): return g(laco({'R':'O','G':'R','C':'R'}[bg],1.12),0,-14)
def lacopinho(bg):
    s=''.join(g(pinho(L,20,2.2,24,('#2f9457','#46a968','#8fd6a6') if bg=='G' else ('#0d4f2c','#23834b','#46a968')),0,-6,1,a) for a,L in ((-100,74),(100,74),(-62,78),(62,78),(-28,72),(28,72),(0,80)))
    return g(s+g(laco('O' if bg=='R' else 'R',1),0,0)+baga(-12,-24,7)+baga(12,-24,7)+baga(0,-32,7),0,4)
def pirulito(bg):
    def pr(r,c1,c2):
        s=B(-3.4,r-4,6.8,96,'url(#lC)',3)+O(0,0,r,c1)
        for i in range(6): s+=g(P(f'M0 0C{r*.5:.1f} {-r*.1:.1f} {r*.75:.1f} {-r*.55:.1f} {pol(0,0,r,-70)[0]:.1f} {pol(0,0,r,-70)[1]:.1f}A{r} {r} 0 0 1 {pol(0,0,r,-40)[0]:.1f} {pol(0,0,r,-40)[1]:.1f}C{r*.9:.1f} {-r*.2:.1f} {r*.5:.1f} {r*.12:.1f} 0 0Z',c2),r=i*60)
        return s+O(0,0,r,'none',s=c1,w=2)+P(f'M{-r*.7:.1f} {-r*.35:.1f}Q{-r*.5:.1f} {-r*.68:.1f} {-r*.15:.1f} {-r*.78:.1f}',s='#fff',w=r*.09,o=.8)
    a='#fffaf0'; return g(g(pr(44,a,'#c51c29' if bg!='R' else '#15713f'),-16,-40,1,-9)+g(pr(32,a,'#15713f' if bg!='G' else '#e0a020'),38,2,1,13)+g(laco('R' if bg!='R' else 'O',.55),6,56),0,0,1.0)
def pinguim(bg):
    s=O(0,92,60,'url(#neve)',11)+esp(P('M-40 -6C-62 14 -66 40 -58 52C-48 44 -40 34 -36 26Z','#1d2b2a')+O(-19,88,19,'url(#bO)',8))
    s+=P('M0 -84C-34 -84 -44 -54 -44 -22C-52 20 -52 60 -30 82C-14 92 14 92 30 82C52 60 52 20 44 -22C44 -54 34 -84 0 -84Z','#1d2b2a')+P('M0 -40C-10 -66 -34 -60 -33 -36C-32 -20 -26 -16 -30 6C-38 40 -34 70 -18 80C-8 85 8 85 18 80C34 70 38 40 30 6C26 -16 32 -20 33 -36C34 -60 10 -66 0 -40Z','url(#bC)')
    s+=esp(O(-14,-40,5,'#1d2b2a',6.4)+O(-15.6,-43,1.8,'#fff')+O(-23,-27,5.5,'#ef8d7b',4,.7))+P('M-10 -32C-4 -37 4 -37 10 -32C5 -22 -5 -22 -10 -32Z','url(#bO)')
    q='url(#lR)' if bg!='R' else 'url(#lG)'
    s+=P('M-41 -16C-16 0 16 0 41 -16L43 0C16 16 -16 16 -43 0Z',q)+P('M12 2L32 -4L38 42L18 46Z',q)+P('M15 14L35 9M17 26L37 21',s='#ffd35a',w=3)+P('M19 46l2 9M26 45l2 9M33 43l2 9',s='#ffd35a',w=2.6)
    return g(s+g(gorro(.98),-3,-66),-3,14,.98)
def anjo(bg):
    s=esp(P('M-14 -6C-40 -44 -76 -42 -78 -18C-80 -6 -72 0 -66 0C-74 10 -64 20 -56 18C-60 28 -48 36 -40 30C-30 30 -20 16 -14 6Z','url(#bC)','#d9c7a5',1.4)+P('M-68 -10C-56 -20 -40 -14 -28 0M-58 8C-48 0 -38 2 -28 10',s='#d9c7a5',w=2))
    q='url(#lR)' if bg!='R' else 'url(#lG)'
    s+=P('M-12 -14C-26 20 -46 60 -52 84'+'q8.7 12 17.3 0'*6+'C46 60 26 20 12 -14Z',q)+P('M-46 70'+'q7.7 9 15.3 0'*6,s='#ffd35a',w=3)+''.join(g(P(estrela(5.5),'#ffd35a'),x,y) for x,y in ((-22,48),(0,56),(22,48),(-10,34),(10,34)))
    s+=esp(P('M-14 -8C-32 4 -34 20 -8 24L-2 14C-12 12 -14 6 -8 2Z',q,'#ffd35a',1.2))+g(P('M0 6C-10 -2 -8 -9 -3.5 -9C-1 -9 0 -7 0 -5C0 -7 1 -9 3.5 -9C8 -9 10 -2 0 6Z','url(#bO)','#a86a0a',.6),0,16,2.1)
    s+=O(0,-42,31,'#8d5229',30)+O(0,-38,27,'url(#pele)',26)+P('M-28 -42C-26 -66 26 -66 28 -42C18 -46 10 -54 4 -58C-2 -50 -16 -44 -28 -42Z','#8d5229')+esp(O(-30,-30,8,'#8d5229')+O(-28,-18,6.5,'#8d5229')+P('M-16 -34Q-11 -29 -6 -34',s='#3a1608',w=2.4)+O(-16,-26,5,'#ef8d7b',3.8,.7))+P('M-6 -23Q0 -17 6 -23',s='#a3141f',w=2.2)
    return g(s+O(0,-84,24,'none',6,s=OURO,w=4.5)+O(0,-85,24,'none',6,s='#fff0b0',w=1.4),0,0,1.1)
def lanterna(bg):
    q='xR' if bg!='R' else 'lG'; e='#7c0a15' if bg!='R' else '#0b4526'
    s=O(0,-4,86,'url(#luz)')+O(0,94,54,'#000',6,.16)+O(0,-96,14,'none',s='#d99a22',w=4)+P('M-12 -76L12 -76L16 -68L-16 -68Z','url(#hO)')+P('M-14 -68L14 -68L46 -38L-46 -38Z',f'url(#{q})')+B(-52,-40,104,10,f'url(#{q})',3)
    s+=B(-42,-30,84,98,'#ffe9a8')+B(-42,-30,84,98,'#fff',o=.25)+g(vela('G'),0,24,.5)+P('M-42 19L42 19M0 -30L0 -22',s=e,w=3,o=.0)+esp(B(-46,-32,9,102,f'url(#{q})')+P('M-32 -22L-32 4M-26 -22L-26 -10',s='#fff',w=3,o=.85))
    s+=B(-52,66,104,12,f'url(#{q})',3)+B(-58,78,116,13,f'url(#{q})',3)+P('M-50 -35L50 -35M-50 72L50 72',s='#ffd35a',w=2)
    return g(s+g(laco('O' if bg=='R' else 'R',.5),0,-60),0,6,1.06)
def carta(bg):
    s=g(B(-50,-76,100,110,'url(#lC)',3)+''.join(P(f'M-36 {y}L{x} {y}',s='#c9b48a',w=3) for y,x in ((-36,34),(-22,26),(-8,34),(6,10)))+g(P(estrela(9),'#c51c29'),-28,-58)+g(P(estrela(9),'#15713f'),0,-58)+g(P(estrela(9),OURO),28,-58),4,-14,1,5)
    v='#c51c29' if bg!='R' else '#15713f'; w='#15713f' if bg!='R' else '#e0a020'
    f=B(-72,-22,144,98,'#000',4); s+=O(0,84,76,'#000',6,.14)+f.replace('#000','#fffaf0')+corta(f,P('M-72 -22L0 34L72 -22L72 -30L-72 -30Z','#e6d6b4')+P('M-72 76L-14 22M72 76L14 22',s='#d9c7a5',w=2)+P('M-72 -22L0 38L72 -22Z','#f6ecd6','#d9c7a5',2)+''.join(P(f'M{-72+i*18} 76l6 -8h9l-6 8Z',v if i%2 else w) for i in range(9)))+f.replace('#000','none').replace('/>',f' stroke="{v}" stroke-width="3"/>')
    s+=O(0,30,17,'url(#bR)')+O(0,30,12.5,'none',s='#7c0a15',w=1.6,o=.6)+g(P('M0 6C-10 -2 -8 -9 -3.5 -9C-1 -9 0 -7 0 -5C0 -7 1 -9 3.5 -9C8 -9 10 -2 0 6Z','#ffb3a8'),0,31.5,1)
    return g(s+g(raminho(.62),-56,-18,1,-20),0,6,1.08)
def piscapisca(bg):
    s=''; q=[x for x in ('bR','bO','bC','bG') if x!='b'+bg]
    for j,(y,sg) in enumerate(((-108,1),(-44,-1),(20,1),(84,-1))):
        f=lambda u: (u, y+sg*u*.16+22*(1-(u/105)**2))
        pts=[f(-105+i*7) for i in range(31)]; s+=P('M'+'L'.join(f'{a:.1f} {b:.1f}' for a,b in pts),s='#0b2e1c' if bg!='G' else '#062416',w=3)
        for i in range(5):
            x,yy=f(-84+i*42); c=q[(i+j)%len(q)]
            s+=g(O(0,22,25,'url(#luz)')+P('M0 40C-13 28 -12 12 -6 7L6 7C12 12 13 28 0 40Z',f'url(#{c})')+P('M-5 14Q-8 20 -5 27',s='#fff',w=2.4,o=.8)+B(-6,-2,12,10,'#0b2e1c' if bg!='G' else '#062416',2),x,yy,1,(i-2)*-7*sg*.6)
    return s
# ---------- cenas e estampas de folha inteira (210 x 297) ----------
def noite(bg):
    rd=random.Random(8); s=B(-105,-148.5,210,297,'url(#noite)')+O(46,-84,60,'url(#luz)')+O(46,-84,27,'url(#lua)')
    for _ in range(60): x,y=rd.uniform(-102,102),rd.uniform(-145,30); s+=O(x,y,rd.uniform(.6,1.6),'#fff',o=.85) if math.hypot(x-46,y+84)>32 else ''
    tr=lambda e: g(P('M-26 2C-28 16 -18 20 0 20L20 20C28 20 30 8 26 -8C20 2 6 4 -26 2Z','#b5121f')+P('M-30 27L26 27C36 27 38 18 32 14M-18 20L-20 27M16 20L18 27',s='#ffd35a',w=2.6)+g(rosto()+g(gorro(1.02),0,-22),-2,-12,.24)+P('M-26 2C-34 -16 -20 -24 -12 -12L-10 3Z','#8d5229')+g(P(estrela(4),OURO),-20,-6),e=e)
    rn=g(O(0,0,14,'#9c5c30',7)+P('M9 -3L17 -17L24 -15L22 -10L15 3Z','#9c5c30')+P('M17 -17L14 -28M15 -23L9 -27M20 -17L21 -28M20.5 -23L26 -26',s='#e0b076',w=1.8)+P('M9 4L20 11L17 17M6 6L14 15M-9 4L-20 10L-26 6M-11 4L-16 14L-24 14',s='#7b431f',w=3)+baga(25,-13,2.2)+P('M9 -6L13 5',s='#c51c29',w=2.4))
    s+=g(P('M22 6C44 -4 60 -8 104 -20',s='#ffd35a',w=1.4)+tr(1)+g(rn,58,-6,1,-12)+g(rn,98,-18,1,-12),-62,-22,1.12)+''.join(O(-100+i*4,24-i*1.2,1.2,OURO,o=.8) for i in range(8))
    s+=P('M-105 62C-60 30 -20 58 20 46C60 34 84 40 105 50L105 149L-105 149Z','#9fcdbb')+P('M-105 84C-70 66 -20 70 10 84C50 100 80 76 105 82L105 149L-105 149Z','#d9ece2')
    def cs(w,h,c,t): return B(-w/2,-h,w,h,c)+P(f'M{-w/2-5} {-h}L0 {-h-w*.6}L{w/2+5} {-h}Z',t)+P(f'M{-w/2-6} {-h+1}L0 {-h-w*.62}L{w/2+6} {-h+1}',s='#fff',w=5)+B(-w*.32,-h*.72,w*.24,h*.3,'#ffd868',1)+B(w*.08,-h*.72,w*.24,h*.3,'#ffd868',1)+P(f'M{-w*.1} 0L{-w*.1} {-h*.3}A{w*.1} {w*.1} 0 0 1 {w*.1} {-h*.3}L{w*.1} 0Z','#4a2710')
    pn=lambda e: g(''.join(P(f'M0 {y-22}L{w} {y+8}L{-w} {y+8}Z','#0d4f2c')+P(f'M0 {y-23}L{w*.45} {y-8}Q0 {y-2} {-w*.45} {y-8}Z','#fff') for y,w in ((0,24),(-18,19),(-34,14))),e=e)
    s+=g(pn(1.1),-84,84)+g(cs(44,36,'#c4783f','#a3141f'),-42,98)+g(pn(.9),0,82)+g(cs(38,46,'#e3c79a','#15713f'),42,94)+g(pn(1.2),86,92)
    return s+P('M-105 112C-60 92 -10 104 30 116C60 124 84 112 105 106L105 149L-105 149Z','#fffdf6')
def xadrez(bg):
    a='#b5121f' if bg!='G' else '#0f5c36'; b='#0b4526' if bg!='G' else '#8f0b17'; s=B(-105,-148.5,210,297,a)
    for x in range(-105,106,52): s+=B(x-13,-148.5,26,297,b,o=.62)+B(x+24,-148.5,3,297,'#ffd35a',o=.85)+B(x+18,-148.5,1.4,297,'#fffaf0',o=.7)
    for y in range(-148,150,52): s+=B(-105,y-13,210,26,b,o=.62)+B(-105,y+24,210,3,'#ffd35a',o=.85)+B(-105,y+18,210,1.4,'#fffaf0',o=.7)
    return s
def listras(bg): return B(-105,-148.5,210,297,C)+''.join(P(f'M{x} -160L{x+36} -160L{x-284} 160L{x-320} 160Z',c)+P(f'M{x+45} -160L{x+49} -160L{x-271} 160L{x-275} 160Z',OURO) for x,c in ((i*66-110,'#b5121f' if i%2 else '#0f5c36') for i in range(10)))
def estampa(bg):
    m=[lambda:floco(15,C if bg!='C' else '#15713f',2.4),lambda:P(estrela(12),OURO),lambda:raminho(.34) if bg!='G' else bolaN(11,'bR','faixa',0),lambda:laco('O' if bg=='R' else 'R',.24)]; s=''
    for j in range(6):
        for i in range(5): s+=g(m[(i+j*2+(j//2))%4](),-84+i*42+(21 if j%2 else 0),-122+j*49,1,(i*37+j*53)%30-15)
    return s
BG={'R':R,'G':G,'C':C}
CENAS={'noite':noite,'xadrez':xadrez,'listras':listras,'estampa':estampa}
MOTIVOS={k:globals()[k] for k in 'bola bolas3 presente presentes biscoito biscoitos casinha noel noelinteiro guirlanda arvore bengalas meia sinos vela azevinhos ramobagas poinsetia estrelao flocao boneco rena gorroM cacau globo luvas lacao lacopinho pirulito pinguim anjo lanterna carta piscapisca'.split()}
def folha(nome, bg, seed=1):  # conteúdo de uma folha, coordenadas 0..210 x 0..297
    s=B(0,0,210,297,BG[bg])
    if nome in CENAS: d=CENAS[nome](bg)
    else: d=('' if nome=='piscapisca' else brilhos({'R':'#ffd35a','G':'#ffd35a','C':'#e0a83a'}[bg],nome+bg+str(seed)))+MOTIVOS[nome](bg)
    return s+g(d,105,148.5)
