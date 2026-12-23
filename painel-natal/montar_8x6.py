# Painel 8 x 6 (48 folhas A4) com a bola de 94 cm impressa nas folhas.
# python3 montar_8x6.py [semente]  e depois: node gerar_8x6.js
import sys, os, json, base64, random, math
AQ=os.path.dirname(os.path.abspath(__file__)); os.chdir(AQ); sys.path.insert(0,os.path.join(AQ,'..','redondos-natal'))
from redondos import *
NC,NL=8,6; W,H=NC*210,NL*297; X0,Y0=W/2,H/2; ANEL=470; RB=462
nome=lambda l,c: f'{chr(65+l)}{c+1}'; pos=lambda k:(ord(k[0])-65,int(k[1])-1)
OC=[pos(k) for k in('C4','C5','D4','D5')]; CANTO=[pos(k) for k in('C3','C6','D3','D6')]
FIX={pos('B4'):('xadrez','R'),pos('E5'):('listras','C'),pos('B5'):('mini','G'),pos('E4'):('mini','G')}
cel=[(l,c) for l in range(NL) for c in range(NC) if (l,c) not in OC+CANTO and (l,c) not in FIX]
L=list(MOTIVOS)+['noite','estampa']; assert len(L)==len(cel),(len(L),len(cel))
PROIB={'gorroM':'RC','noel':'R','noelinteiro':'RC','ramobagas':'G','cacau':'C','boneco':'C','casinha':'C','anjo':'C','guirlanda':'G','lacopinho':'C','estampa':'C'}
SO={**{pos(k):{'estrelao','flocao','bola'} for k in('B3','B6')},**{pos(k):{'arvore','flocao','estrelao'} for k in('E3','E6')},
 **{pos(k):{'meia','pinguim','biscoitos','bengalas','azevinhos','ramobagas','pirulito'} for k in('C2','C7','D2','D7')}}
viz=lambda l,c:[(l-1,c),(l,c-1),(l+1,c),(l,c+1)]
GR=(('noite','estampa','piscapisca'),('pinguim','boneco'),('bola','bolas3'),('presente','presentes'),('noel','noelinteiro','gorroM'),('biscoito','biscoitos','casinha'),('lacao','lacopinho'),('azevinhos','ramobagas','poinsetia','guirlanda'),('estrelao','flocao'))
rd=random.Random(int(sys.argv[1]) if len(sys.argv)>1 else 3)
def fundos():
    while 1:
        b={k:v[1] for k,v in FIX.items()}
        for p in sorted(cel+CANTO):
            op=[x for x in 'RGC' if all(b.get(v)!=x for v in viz(*p)) and not (x=='G' and p[1] in (0,NC-1))]
            if not op: break
            b[p]=rd.choice(op)
        else:
            if min(list(b.values()).count(x) for x in 'RGC')>=12: return b
def custo(a,b):
    s=0; it=list(a.items())
    for i,(p,k) in enumerate(it):
        if b[p] in PROIB.get(k,''): s+=30
        if p in SO and k not in SO[p]: s+=30
        for q,m in it[i+1:]:
            d=abs(p[0]-q[0])+abs(p[1]-q[1])
            if k==m: s+=max(0,6-d)*6+(8 if b[p]==b[q] else 0)
            elif d<3:
                for g1 in GR:
                    if k in g1 and m in g1: s+=6*(3-d)
    return s
melhor=None
for _ in range(12):
    b=fundos(); f=L[:]; rd.shuffle(f); a=dict(zip(cel,f)); c=custo(a,b); T0=14
    for i in range(5000):
        p,q=rd.sample(cel,2); a[p],a[q]=a[q],a[p]; n=custo(a,b)
        if n<=c or rd.random()<math.exp((c-n)/max(.05,T0*(1-i/4500))): c=n
        else: a[p],a[q]=a[q],a[p]
        if c==0: break
    if melhor is None or c<melhor[0]: melhor=(c,b,dict(a))
    if melhor[0]==0: break
c0,b,a=melhor; print('custo',c0)
COR={'R':R,'G':G,'C':C}; est=lambda pt,cor: ''.join(g(P(estrela(q*1.7,4,.3),cor),x,y) for x,y,q in pt)
def conteudo(l,c):
    p=(l,c)
    if p in OC: s=B(0,0,210,297,CR)
    elif p in CANTO:
        s=B(0,0,210,297,COR[b[p]]); fx=(lambda x:x) if c<4 else (lambda x:210-x); fy=(lambda y:y) if l<3 else (lambda y:297-y)
        s+=est([(fx(16),fy(24),5),(fx(38),fy(12),3)],OURO if b[p]=='C' else '#ffd35a')
    elif p in FIX and FIX[p][0]=='mini':
        s=B(0,0,210,297,G); y=(lambda v:v) if l<3 else (lambda v:297-v); x=(lambda v:v) if c>3 else (lambda v:210-v)
        s+=est([(x(26),y(30),4),(x(60),y(16),3),(x(182),y(26),5),(x(190),y(118),4),(x(30),y(92),3),(x(160),y(12),3)],'#ffd35a')
        s+=g(laco('R',.8),x(112),y(66)-(4 if l<3 else 12)) if l<3 else g(presente('G'),x(108),y(70),.5)
    elif p in FIX: s=folha(*FIX[p],l*8+c)
    elif p in SO:   # vizinhas da bola: desenho um pouco menor e puxado para fora
        e=.86; ox=0 if c<4 else 210; oy=0 if l<2 else 297 if l>3 else 148.5
        s=B(0,0,210,297,COR[b[p]])+f'<g transform="translate({ox*(1-e)} {oy*(1-e)}) scale({e})">{folha(a[p],b[p],l*8+c)}</g>'
    else: s=folha(a[p],b[p],l*8+c)
    dx,dy=max(0,abs((c+.5)*210-X0)-105),max(0,abs((l+.5)*297-Y0)-148.5)
    if math.hypot(dx,dy)<ANEL+20:
        s+=f'<g transform="translate({X0-c*210} {Y0-l*297})">'+('' if p in OC else ''.join(O(0,5,ANEL+13-i*1.6,'#000',o=.035) for i in range(9)))+'<g clip-path="url(#cbf)"><use href="#bola"/></g></g>'
    return s
art='<clipPath id="crb"><circle r="100"/></clipPath>'+O(0,0,ANEL+3,OURO)+g(f'<g clip-path="url(#crb)">{m3(125,-7)}</g>',0,0,RB/100)
cs=[(l,c) for l in range(NL) for c in range(NC)]
defs=f'<svg width="0" height="0" style="position:absolute"><defs>{DEFS}<clipPath id="cbf"><circle r="{ANEL}"/></clipPath><g id="bola">{art}</g>'+''.join(f'<g id="f{l}{c}">{conteudo(l,c)}</g>' for l,c in cs)+'</defs></svg>'
fs="@font-face{font-family:Lob;src:url(data:font/ttf;base64,"+base64.b64encode(open('Lobster.ttf','rb').read()).decode()+")}"
base=lambda st,x: f'<!DOCTYPE html><meta charset="utf-8"><title>Painel Natal em Família 8 x 6</title><style>{fs}*{{box-sizing:border-box}}body{{margin:0}}svg{{display:block}}@page{{size:210mm 297mm;margin:0}}.p{{width:210mm;height:297mm;break-after:page;overflow:hidden}}.p:last-child{{break-after:auto}}{st}</style>{defs}{x}'
tx=lambda x,y,t,s,c='#333': f'<text x="{x}" y="{y}" font-size="{s}" text-anchor="middle" fill="{c}" style="font-family:Arial,sans-serif">{t}</text>'
open('8_cheia.html','w').write(base('',''.join(f'<svg class="p" viewBox="0 0 210 297"><use href="#f{l}{c}"/></svg>' for l,c in cs)))
hh=297*200/210; my=(297-hh)/2
marcas=''.join(f'<path d="M{x} {my-1.5}V{my-5.5}M{x} {297-my+1.5}V{297-my+5.5}M3 {y}H4.4M205.6 {y}H207" stroke="#555" stroke-width=".25"/>' for x in (5,205) for y in (my,297-my))
open('8_margem.html','w').write(base('',''.join(f'<svg class="p" viewBox="0 0 210 297"><svg x="5" y="{my:.3f}" width="200" height="{hh:.3f}" viewBox="0 0 210 297"><use href="#f{l}{c}"/></svg>{marcas}{tx(105,297-my+4.4,f"{nome(l,c)}  (fila {l+1}, coluna {c+1})",3)}</svg>' for l,c in cs)))
grade=lambda f: ''.join(f'<svg x="{c*210}" y="{l*297}" width="210" height="297" viewBox="0 0 210 297"><use href="#f{l}{c}"/>{f(l,c)}</svg>' for l,c in cs)
et=lambda l,c: f'<circle cx="105" cy="148" r="40" fill="#fff" stroke="#111" stroke-width="3"/>'+tx(105,164,nome(l,c),44,'#111')
open('8_painel.html','w').write(base(f'body{{width:{W}px}}',f'<svg id="a" width="{W}" height="{H}" viewBox="0 0 {W} {H}">{grade(lambda l,c:"")}</svg>'))
open('8_mapa.html','w').write(base('.p{padding:12mm 15mm}h1{font:400 25pt Lob;color:#b5121f;margin:0 0 2mm}p{font:10.5pt/1.45 Arial,sans-serif;margin:0 0 1.5mm}svg.m{margin:4mm auto 0}',f'<div class="p"><h1>Mapa de montagem</h1><p>São 48 folhas: 8 na largura e 6 na altura, em pé. O PDF está na ordem de leitura: a página 1 é A1, a 8 é A8, a 9 é B1 e a 48 é F8.</p><p>Comece pelo centro da bola, onde se encontram C4, C5, D4 e D5. Depois complete a bola e siga até as pontas.</p><svg class="m" width="178mm" height="{178*H/W}mm" viewBox="0 0 {W} {H}">{grade(et)}</svg></div>'))
