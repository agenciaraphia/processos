# Monta o painel de 9 x 7 folhas A4: escolhe a posição dos desenhos e gera os HTML que viram PDF.
import random, base64, sys, json
from arte import *
F=sys.argv[1]; NC,NL=9,7; CL,CC=range(2,5),range(3,6)
fs=''.join(f"@font-face{{font-family:{n};src:url(data:font/ttf;base64,{base64.b64encode(open(F+'/'+a,'rb').read()).decode()});font-weight:{w}}}" for n,a,w in (('Lobster','Lobster.ttf','400'),))
centro=lambda l,c: l in CL and c in CC
cel=[(l,c) for l in range(NL) for c in range(NC) if not centro(l,c)]
viz=lambda l,c:[(l-1,c),(l,c-1),(l+1,c),(l,c+1)]
# quantas vezes cada desenho aparece: 54 folhas
Q={k:1 for k in list(MOTIVOS)+list(CENAS)}
for k in 'bola guirlanda presente noel arvore biscoito poinsetia lacao bolas3 azevinhos estrelao sinos bengalas meia boneco vela'.split(): Q[k]=2
L=[k for k,n in Q.items() for _ in range(n)]; assert len(L)==len(cel),(len(L),len(cel))
PROIB={'gorroM':'RC','noel':'R','noelinteiro':'RC','ramobagas':'G','cacau':'C','boneco':'C','casinha':'C','anjo':'C','guirlanda':'G','lacopinho':'C','estampa':'C'}
rd=random.Random(int(sys.argv[2]) if len(sys.argv)>2 else 7)
def fundos():
    while 1:
        b={}
        for l,c in cel:
            op=[x for x in 'RGC' if all(b.get(v)!=x for v in viz(l,c)[:2]) and not (x=='G' and c in (0,NC-1)) and not (x=='C' and any(centro(*v) for v in viz(l,c)))]
            if not op: break
            b[l,c]=rd.choice(op)
        else:
            n=[list(b.values()).count(x) for x in 'RGC']
            if min(n)>=15: return b
def custo(a,b):
    s=0; it=list(a.items())
    for i,(p,k) in enumerate(it):
        if b[p] in PROIB.get(k,''): s+=30
        for q,m in it[i+1:]:
            d=abs(p[0]-q[0])+abs(p[1]-q[1])
            if k==m: s+=max(0,6-d)*6+(8 if b[p]==b[q] else 0)
            elif d<3:
                for g1 in (CENAS,('pinguim','boneco'),('bola','bolas3'),('presente','presentes'),('noel','noelinteiro','gorroM'),('biscoito','biscoitos','casinha'),('lacao','lacopinho'),('azevinhos','ramobagas','poinsetia','guirlanda'),('estrelao','flocao')):
                    if k in g1 and m in g1: s+=6*(3-d)
    return s
melhor=None
for _ in range(3):
    b=fundos(); ps=cel[:]; rd.shuffle(ps); a=dict(zip(ps,L)); c=custo(a,b)
    for i in range(2600):
        p,q=rd.sample(cel,2); a[p],a[q]=a[q],a[p]; n=custo(a,b)
        if n<=c or rd.random()<.02*(1-i/2600): c=n
        else: a[p],a[q]=a[q],a[p]
    if melhor is None or c<melhor[0]: melhor=(c,b,dict(a))
c,b,a=melhor; print('custo',c)
# bloco central: 3 x 3 folhas (630 x 891 mm) com a logo em curvas
lg=open('logo.svg').read(); lg=lg[lg.index('>')+1:lg.rindex('</svg>')]
def canto(): return g(g(pinho(120,30,3,34),0,0,1,-92)+g(pinho(120,30,3,34),0,0,1,-178)+g(pinho(96,26,3,32),0,0,1,-135)+g(azevinho(74),0,0,1,-112)+g(azevinho(74),0,0,1,-158)+baga(-12,2,13)+baga(4,-12,13)+baga(5,12,13)+baga(-22,20,8,'bO')+baga(-34,-6,8,'bO')+baga(-2,30,8,'bO'),e=.76)
W,H=630,891; h=664; e=h/2000
cen=B(0,0,W,H,'#fffdf7')+B(15,15,W-30,H-30,'none',16,OURO,3)+B(21,21,W-42,H-42,'none',12,OURO,1)
cen+=g(lg,(W-1408*e)/2,(H-h)/2,e)
for x,y,sx,sy in ((W-34,34,1,1),(34,34,-1,1),(W-34,H-34,1,-1),(34,H-34,-1,-1)): cen+=f'<g transform="translate({x} {y}) scale({sx} {sy})">{canto()}</g>'
for x,y,q in ((150,150,8),(480,150,8),(96,330,6),(534,330,6),(190,96,5),(440,96,5)): cen+=g(P(estrela(q*1.7,4,.3),OURO),x,y)
desenhos=f'<svg width="0" height="0" style="position:absolute"><defs>{DEFS}<g id="centro">{cen}</g>'
for (l,c) in cel: desenhos+=f'<g id="f{l}{c}">{folha(a[l,c],b[l,c],l*9+c)}</g>'
desenhos+='</defs></svg>'
miolo=lambda l,c: f'<use href="#centro" x="{-210*(c-3)}" y="{-297*(l-2)}"/>' if centro(l,c) else f'<use href="#f{l}{c}"/>'
base=lambda est,corpo: f'<!DOCTYPE html><meta charset="utf-8"><title>Painel Natal em Família</title><style>{fs}*{{box-sizing:border-box}}body{{margin:0}}svg{{display:block}}{est}</style>{desenhos}{corpo}'
nome=lambda l,c: f'{chr(65+l)}{c+1}'
# 1) folha cheia
pg=''.join(f'<svg class="p" viewBox="0 0 210 297">{miolo(l,c)}</svg>' for l in range(NL) for c in range(NC))
open('cheia.html','w').write(base('@page{size:210mm 297mm;margin:0}.p{width:210mm;height:297mm;break-after:page;overflow:hidden}.p:last-child{break-after:auto}',pg))
# 2) com margem para recortar: 200 x 282,9 mm, cabe em qualquer impressora
k=200/210; hh=297*k; my=(297-hh)/2
marcas=''.join(f'<path d="M{x} {my-1.5}V{my-5.5}M{x} {297-my+1.5}V{297-my+5.5}M3 {y}H4.4M{205.6} {y}H207" stroke="#555" stroke-width=".25"/>' for x in (5,205) for y in (my,297-my))
pg=''.join(f'<svg class="p" viewBox="0 0 210 297"><svg x="5" y="{my:.3f}" width="200" height="{hh:.3f}" viewBox="0 0 210 297">{miolo(l,c)}</svg>{marcas}<text x="105" y="{297-my+4.4:.2f}" font-size="3" text-anchor="middle" style="font-family:Arial,sans-serif;font-weight:400" fill="#333">{nome(l,c)}  (fila {l+1}, coluna {c+1})</text></svg>' for l in range(NL) for c in range(NC))
open('margem.html','w').write(base('@page{size:210mm 297mm;margin:0}.p{width:210mm;height:297mm;break-after:page;overflow:hidden}.p:last-child{break-after:auto}',pg))
# 3) painel inteiro e simulação na parede de 3,84 x 2,15 m
tudo=lambda extra='': ''.join(f'<svg x="{c*210}" y="{l*297}" width="210" height="297" viewBox="0 0 210 297">{miolo(l,c)}{extra and extra(l,c)}</svg>' for l in range(NL) for c in range(NC))
open('painel.html','w').write(base('body{width:1890px}',f'<svg id="a" width="1890" height="2079" viewBox="0 0 1890 2079">{tudo()}</svg>'))
ox,oy=(3840-1890)/2,(2150-2079)/2
open('parede.html','w').write(base('body{width:1920px}',f'<svg id="a" width="1920" height="1075" viewBox="0 0 3840 2150">{B(0,0,3840,2150,G)}<g transform="translate({ox} {oy})">{tudo()}</g></svg>'))
et=lambda l,c: f'<circle cx="105" cy="148" r="44" fill="#fff" stroke="#111" stroke-width="3"/><text x="105" y="166" font-size="48" text-anchor="middle" style="font-family:Arial,sans-serif" fill="#111">{nome(l,c)}</text>'
open('mapa.html','w').write(base('@page{size:210mm 297mm;margin:0}body{width:210mm}h1{font:400 26pt Lobster;color:#b5121f;margin:12mm 15mm 1mm}p{font:10.5pt/1.45 Arial,sans-serif;margin:0 15mm 4mm}',f'<h1>Mapa de montagem</h1><p>9 folhas na largura e 7 na altura, em pé. O PDF está na ordem de leitura: página 1 é A1, página 9 é A9, página 10 é B1, e a última, 63, é G9. A logo ocupa C4 a E6. Comece a colar por D5, a folha do meio.</p><svg style="margin:0 auto" width="180mm" height="198mm" viewBox="0 0 1890 2079">{tudo(et)}</svg>'))
json.dump({nome(l,c):[a[l,c],b[l,c]] for l,c in cel},open('posicoes.json','w'),indent=0)
