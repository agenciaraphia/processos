# Versão final: 63 folhas com a bola vermelha (82,4 cm) já impressa nelas.
# Com o argumento 'separada', a bola sai em 12 folhas à parte, para colar por cima.
# python3 montar_bola.py  (usa posicoes.json do montar.py) e depois: node gerar_bola.js
import sys, os, json, base64
AQ=os.path.dirname(os.path.abspath(__file__)); os.chdir(AQ); sys.path.insert(0,os.path.join(AQ,'..','redondos-natal'))
from redondos import *
pos=json.load(open('posicoes.json')); nome=lambda l,c: f'{chr(65+l)}{c+1}'
troca={'G4':'D3','D3':'G4','E3':'D7','D7':'E3'}; SEP='separada' in sys.argv; RB,ANEL=405,412   # raio da arte e raio final com o anel dourado
est=lambda pt,cor: ''.join(g(P(estrela(q*1.7,4,.3),cor),x,y) for x,y,q in pt)
def liso(cor,itens,pt): return B(0,0,210,297,cor)+est(pt,OURO if cor==C else '#ffd35a')+itens
esp={'C4':liso(R,g(floco(40,'#fffaf0',5.2),62,66),((130,40,5),(178,22,3.5),(28,140,4),(120,78,3),(22,20,3))),
 'C6':liso(C,g(azevinhos('C'),148,70,.52),((80,40,5),(34,22,3.5),(184,142,4),(92,78,3),(190,18,3))),
 'E4':liso(R,g(laco('O',.62),66,228),((130,258,5),(178,276,3.5),(26,158,4),(24,276,3))),
 'E6':liso(C,g(floco(40,'#b5121f',5.2),148,231),((80,257,5),(34,276,3.5),(184,157,4),(92,220,3),(190,278,3))),
 'C5':liso(G,'',((30,22,4),(75,18,3),(105,24,5),(140,16,3),(182,24,4))),
 'E5':liso(G,'',((30,275,4),(75,279,3),(105,273,5),(140,281,3),(182,273,4)))}
tx=lambda x,y,t,s=9,c='#666': f'<text x="{x}" y="{y}" font-size="{s}" text-anchor="middle" fill="{c}" style="font-family:Arial,sans-serif">{t}</text>'
def folhaP(l,c):
    k=nome(l,c)
    if k in('D4','D5','D6') and not SEP: s=B(0,0,210,297,CR)
    elif k in('D4','D5','D6'):   # ficam escondidas atrás da bola: brancas, para economizar tinta
        s=B(0,0,210,297,'#fff')+tx(105,60,f'{k}: fica atrás da bola')
        return s+(P('M105 118.5V178.5M75 148.5H135',s='#333',w=.8)+O(105,148.5,12,'none',s='#333',w=.8)+tx(105,196,'centro da bola') if k=='D5' else '')
    elif k in esp: s=esp[k]
    else: n,b=pos[troca.get(k,k)]; s=folha(n,b,l*9+c)
    if 2<=l<=4 and 2<=c<=6 and not SEP:   # bola na própria folha, com sombra suave em vetor
        s+=f'<g transform="translate({945-c*210} {1039.5-l*297})">'+''.join(O(0,5,ANEL+13-i*1.6,'#000',o=.035) for i in range(9))+'<g clip-path="url(#cbf)"><use href="#bola"/></g></g>'
    elif 2<=l<=4 and 2<=c<=6:    # guia tracejada, coberta pela bola
        s+=f'<circle cx="{945-c*210}" cy="{1039.5-l*297}" r="399" fill="none" stroke="#fff" stroke-width="1.4"/><circle cx="{945-c*210}" cy="{1039.5-l*297}" r="399" fill="none" stroke="#222" stroke-width="1.4" stroke-dasharray="7 7"/>'
    return s
art='<clipPath id="crb"><circle r="100"/></clipPath>'+O(0,0,ANEL+3,OURO)+g(f'<g clip-path="url(#crb)">{m3(125,-7)}</g>',0,0,RB/100)
defs=f'<svg width="0" height="0" style="position:absolute"><defs>{DEFS}<clipPath id="cbf"><circle r="{ANEL}"/></clipPath><g id="bola">{art}</g>'+''.join(f'<g id="f{l}{c}">{folhaP(l,c)}</g>' for l in range(7) for c in range(9))+'</defs></svg>'
fs="@font-face{font-family:Lob;src:url(data:font/ttf;base64,"+base64.b64encode(open('Lobster.ttf','rb').read()).decode()+")}"
base=lambda st,b: f'<!DOCTYPE html><meta charset="utf-8"><title>Painel Natal em Família</title><style>{fs}*{{box-sizing:border-box}}body{{margin:0}}svg{{display:block}}@page{{size:210mm 297mm;margin:0}}.p{{width:210mm;height:297mm;break-after:page;overflow:hidden}}.p:last-child{{break-after:auto}}{st}</style>{defs}{b}'
FO=[(nome(l,c)+f'  (fila {l+1}, coluna {c+1})',f'<use href="#f{l}{c}"/>') for l in range(7) for c in range(9)]
BO=[(f'Bola {l*4+c+1}  (fila {l+1}, coluna {c+1})',f'<use href="#bola" x="{420-c*210}" y="{445.5-l*297}"/>') for l in range(3) for c in range(4)] if SEP else []
open('b_cheia.html','w').write(base('',''.join(f'<svg class="p" viewBox="0 0 210 297">{x}</svg>' for _,x in FO+BO)))
hh=297*200/210; my=(297-hh)/2
marcas=''.join(f'<path d="M{x} {my-1.5}V{my-5.5}M{x} {297-my+1.5}V{297-my+5.5}M3 {y}H4.4M205.6 {y}H207" stroke="#555" stroke-width=".25"/>' for x in (5,205) for y in (my,297-my))
open('b_margem.html','w').write(base('',''.join(f'<svg class="p" viewBox="0 0 210 297"><svg x="5" y="{my:.3f}" width="200" height="{hh:.3f}" viewBox="0 0 210 297">{x}</svg>{marcas}{tx(105,297-my+4.4,n,3,"#333")}</svg>' for n,x in FO+BO)))
et=lambda x,y,t,r=44,f=48: f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" stroke="#111" stroke-width="3"/>'+tx(x,y+f*.36,t,f,'#111')
grade=lambda f: ''.join(f'<svg x="{c*210}" y="{l*297}" width="210" height="297" viewBox="0 0 210 297"><use href="#f{l}{c}"/>{f(l,c)}</svg>' for l in range(7) for c in range(9))
bolaV=f'<clipPath id="cbv"><circle r="{ANEL}"/></clipPath><g transform="translate(945 1039.5)"><g clip-path="url(#cbv)"><use href="#bola"/></g></g>'
cs='.p{padding:12mm 15mm}h1{font:400 25pt Lob;color:#b5121f;margin:0 0 2mm}p,li{font:10.5pt/1.45 Arial,sans-serif;margin:0 0 1.5mm}ol{margin:0 0 4mm;padding-left:6mm}svg.m{margin:4mm auto 0}'
bg=''.join(f'<path d="M{x} 0V891" stroke="#111" stroke-width="3" stroke-dasharray="12 8"/>' for x in (210,420,630))+''.join(f'<path d="M0 {y}H840" stroke="#111" stroke-width="3" stroke-dasharray="12 8"/>' for y in (297,594))+f'<rect width="840" height="891" fill="none" stroke="#111" stroke-width="3"/>'
XY=[(150,190),(315,110),(525,110),(690,190),(105,445),(315,540),(525,540),(735,445),(150,701),(315,790),(525,790),(690,701)]
if not SEP: open('b_mapa.html','w').write(base(cs,f'''<div class="p"><h1>Mapa de montagem</h1><p>São 63 folhas: 9 na largura e 7 na altura, em pé. O PDF está na ordem de leitura: a página 1 é A1, a 9 é A9, a 10 é B1 e a 63 é G9.</p><p>Comece a colar por D5, a folha do meio. Depois complete a bola (C3 a E7) e siga até as pontas.</p><svg class="m" width="178mm" height="195.8mm" viewBox="0 0 1890 2079">{grade(lambda l,c: et(105,148,nome(l,c)))}</svg></div>'''))
else: open('b_mapa.html','w').write(base(cs,f'''<div class="p"><h1>1. Mosaico: 63 folhas</h1><p>Páginas 1 a 63 do PDF, na ordem de leitura: a página 1 é A1, a 9 é A9, a 10 é B1 e a 63 é G9. São 9 folhas na largura e 7 na altura, em pé.</p><p>Comece a colar por D5, no meio da parede. D4, D5 e D6 são brancas de propósito: ficam escondidas atrás da bola.</p><svg class="m" width="178mm" height="195.8mm" viewBox="0 0 1890 2079">{grade(lambda l,c: et(105,148,nome(l,c)))}</svg></div>
<div class="p"><h1>2. Bola: 12 folhas</h1><ol><li>Páginas 64 a 75 do PDF: 4 folhas na largura e 3 na altura.</li><li>Junte as folhas encostadas, sem sobrepor, com fita por trás.</li><li>Com tudo unido, recorte o círculo pelo anel dourado.</li><li>Alinhe a emenda do meio, no centro da bola, com a cruz da folha D5 e cole. A bola deve cobrir toda a guia tracejada.</li></ol><svg class="m" width="108mm" height="114.6mm" viewBox="-2 -2 844 895"><use href="#bola" x="420" y="445.5"/>{bg}{''.join(et(x,y,i+1,32,36) for i,(x,y) in enumerate(XY))}</svg><h1 style="margin-top:7mm">Resultado</h1><svg class="m" style="margin-top:0" width="62mm" height="68.2mm" viewBox="0 0 1890 2079">{grade(lambda l,c:'')}{bolaV}</svg></div>'''))
