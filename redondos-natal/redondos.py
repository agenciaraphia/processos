# Seis modelos redondos com a logo. Círculo de raio 100, com sangria até 104.
import sys, os, math, random
AQ=os.path.dirname(os.path.abspath(__file__)); PN=os.path.join(AQ,'..','painel-natal'); sys.path.insert(0,PN)
from arte import *
lg=open(PN+'/logo.svg').read(); lg=lg[lg.index('>')+1:lg.rindex('</svg>')]
CR='#fffdf7'
def logo(h, dy=0): e=h/2000; return g(lg,-704*e,-h/2+dy,e)
anel=lambda r,c,w: O(0,0,r,'none',s=c,w=w)
volta=lambda n,r,f,a0=-90,gira=True: ''.join(g(f(i),*pol(0,0,r,a0+i*360/n),1,(a0+i*360/n+90) if gira else 0) for i in range(n))
def coroa(r0,larg,seed=5,n=520):  # guirlanda de pinheiro no raio r0
    rd=random.Random(seed); s=''
    for k,c in enumerate(('#0b4526','#176c3d','#2f9457','#5cb87c')):
        d=''
        for i in range(n if k<3 else n//3):
            a=rd.uniform(0,360); x,y=pol(0,0,r0+rd.uniform(-1,1)*larg*(1-.17*k),a); X,Y=pol(x,y,rd.uniform(7,12),a+90+rd.uniform(-55,55))
            m=math.hypot(X,Y)
            if m>97: X,Y=X*97/m,Y*97/m
            d+=f'M{x:.1f} {y:.1f}L{X:.1f} {Y:.1f}'
        s+=P(d,s=c,w=2.3-.35*k)
    return s
def m1():  # clássico verde
    s=O(0,0,104,G)+anel(95.5,OURO,1.3)+anel(77,OURO,2.2)+O(0,0,76,CR)
    s+=volta(24,86.3,lambda i: P(estrela(3.6),OURO) if i%2 else O(0,0,1.5,'#fffaf0'))
    return s+logo(113,-6)+g(g(azevinho(40),-3,0,1,-78)+g(azevinho(40),3,0,1,78)+g(azevinho(32),-2,0,1,-122)+g(azevinho(32),2,0,1,122)+baga(-6,0,6)+baga(6,0,6)+baga(0,-6,6)+baga(0,6,5,'bO'),0,81,.84)
def m2():  # guirlanda
    s=O(0,0,104,CR)+coroa(83,8.5)
    for i in range(22):
        a=-90+i*360/22+8; x,y=pol(0,0,83+(4 if i%2 else -4),a)
        if y>62 and abs(x)<32: continue
        s+=baga(x,y,4.6,'bO') if i%3==0 else ''.join(baga(*pol(x,y,3.4,a+q),2.9) for q in (0,120,240))
    return s+logo(106,-10)+g(laco('R',.34),0,68)
def m3(h=117,dy=-3):  # vermelho com neve
    s=O(0,0,104,R)+P('M'+'L'.join('{:.2f} {:.2f}'.format(*pol(0,0,77.5+2.2*math.cos(math.radians(a*36)),a)) for a in range(0,360))+'Z',CR,OURO,1.4)
    rd=random.Random(4); s+=volta(12,88.6,lambda i: floco(7.6,'#fffaf0',1.25))+''.join(O(*pol(0,0,84+(i%2)*9.5,i*15+7.5-90),1.1,OURO if i%2 else '#fffaf0') for i in range(24))
    return s+logo(h,dy)
def m4():  # xadrez com laço
    f=O(0,0,104,'#000'); s=corta(f,g(xadrez('R'),0,0,1.02))+O(0,0,80,OURO)+O(0,0,78,G)+O(0,0,75,OURO)+O(0,0,74,CR)
    return s+logo(104,8)+g(g(pinho(58,16,2.2,20),0,0,1,-78)+g(pinho(58,16,2.2,20),0,0,1,78)+g(pinho(44,13,2.2,18),0,0,1,-112)+g(pinho(44,13,2.2,18),0,0,1,112)+g(laco('R',.62),0,0),0,-82,.56)
def m5():  # bengala doce
    s=O(0,0,104,'#fffaf0')
    for i in range(20):
        a=i*18; p=[pol(0,0,104,a),pol(0,0,104,a+9),pol(0,0,76,a+21),pol(0,0,76,a+12)]; s+=P('M{:.2f} {:.2f}A104 104 0 0 1 {:.2f} {:.2f}L{:.2f} {:.2f}A76 76 0 0 0 {:.2f} {:.2f}Z'.format(*[v for q in p for v in q]),'#c51c29')
        b=a+13.4; s+=P('M{:.2f} {:.2f}L{:.2f} {:.2f}'.format(*pol(0,0,104,b),*pol(0,0,76,b+12)),s='#15713f',w=1.3)
    s+=anel(98.5,'#7c0a15',1,).replace('/>',' opacity=".0"/>')+O(0,0,79,G)+O(0,0,75,OURO)+O(0,0,73.6,CR)
    return s+logo(110,-3)+g(raminho(.62),-56,56,.9,-135)+g(raminho(.62),56,56,.9,135)
def m6():  # personagens
    s=O(0,0,104,G)+O(0,0,68.5,OURO)+O(0,0,67,CR)+anel(97,OURO,1.1)
    it=[g(noel('G'),0,1,.128),g(presente('G'),0,0,.145),g(biscoito('G'),0,0,.14),g(bolaN(52,'bR','floco',0),0,3,.2),g(rena('G'),0,0,.13),g(sinos('G'),0,-1,.135),g(arvore('G'),0,0,.128),g(boneco('G'),0,0,.122),g(guirlanda('R'),0,-1,.132),g(meia('G'),0,0,.128)]
    s+=volta(10,82.7,lambda i: it[i],gira=False)+volta(10,82.7,lambda i: P(estrela(2.6,4,.3),'#ffd35a'),-72)
    return s+logo(100,-3)
M=[('1-classico-verde',m1),('2-guirlanda',m2),('3-vermelho-com-neve',m3),('4-xadrez-com-laco',m4),('5-bengala-doce',m5),('6-personagens',m6)]
if __name__=='__main__':
    defs=f'<svg width="0" height="0" style="position:absolute"><defs>{DEFS}<clipPath id="cir"><circle r="100"/></clipPath>'+''.join(f'<g id="{n}">{f()}</g>' for n,f in M)+'</defs></svg>'
    cab=lambda st: f'<!DOCTYPE html><meta charset="utf-8"><title>Modelos redondos Natal em Família</title><style>*{{box-sizing:border-box}}body{{margin:0}}svg{{display:block}}.p{{width:210mm;height:297mm;break-after:page;overflow:hidden}}.p:last-child{{break-after:auto}}{st}</style>{defs}'
    use=lambda n,x,y,d: f'<use href="#{n}" transform="translate({x} {y}) scale({d/200})"/>'
    marca=lambda x,y,r: ''.join(f'<path d="M{x+a*(r+3)} {y+b*(r+3)}l{a*3} {b*3}" stroke="#666" stroke-width=".2"/>' for a,b in ((1,0),(-1,0),(0,1),(0,-1)))
    corte='<clipPath id="sg"><circle r="104"/></clipPath>'
    u=lambda n,x,y,d: f'<g transform="translate({x} {y}) scale({d/200})"><g clip-path="url(#sg)"><use href="#{n}"/></g></g>'
    pg='@page{size:210mm 297mm;margin:0}'
    A=lambda c: f'<svg class="p" viewBox="0 0 210 297"><defs>{corte}</defs>{c}</svg>'
    open('grande.html','w').write(cab(pg)+''.join(A(u(n,105,148.5,190)+marca(105,148.5,96)) for n,_ in M))
    open('folha9.html','w').write(cab(pg)+A(''.join(u(n,x,y,90) for (n,_),(x,y) in zip(M,[(55,54.3),(155,54.3),(55,148.5),(155,148.5),(55,242.7),(155,242.7)]))))
    open('folha5.html','w').write(cab(pg)+''.join(A(''.join(u(n,30+c*50+0,30+l*59.2,45) for l in range(5) for c in range(4))) for n,_ in M))
    open('png.html','w').write(cab('body{background:transparent}')+''.join(f'<svg id="p{i}" width="1000" height="1000" viewBox="-100 -100 200 200"><g clip-path="url(#cir)"><use href="#{n}"/></g></svg>' for i,(n,_) in enumerate(M)))
    open('previa.html','w').write(cab('body{background:#e9e4da;width:1800px}#a{display:grid;grid-template-columns:repeat(3,540px);gap:50px;padding:40px}#a svg{filter:drop-shadow(0 10px 14px #0005)}')+'<div id="a">'+''.join(f'<svg width="540" height="540" viewBox="-100 -100 200 200"><g clip-path="url(#cir)"><use href="#{n}"/></g></svg>' for n,_ in M)+'</div>')
    print(' '.join(n for n,_ in M))
