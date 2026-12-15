"""Gera a demo standalone e o Aprova com a retrospectiva integrada."""
import re, sys, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
src = root / 'src'
css = (src / 'retro.css').read_text()
js = (src / 'retro.js').read_text()
demo = (src / 'demo.js').read_text()
aprova_path = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None

FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&family=Hanken+Grotesk:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">'
BANNER = ('<div class="rt-banner" id="rt-banner" onclick="RETRO.openMine()"><div class="rt-banner-in">'
          '<div class="rt-waves"><i></i><i></i><i></i></div><div class="rt-banner-title">Sua Retrospectiva 2026</div>'
          '<div class="rt-banner-sub">Reveja seus melhores momentos com a Raphia.</div>'
          '<button class="rt-banner-go">Ver minha retrospectiva</button></div></div>')

logos = {}
if aprova_path:
    html = aprova_path.read_text()
    for v in ('LOGO', 'LOGO_WHITE'):
        m = re.search(r'^var %s = "(data:image/png;base64,[^"]+)"' % v, html, re.M)
        logos[v] = m.group(1)

# ---------- demo standalone ----------
cards = ''.join('<button class="pick" onclick="RETRO.openForClient(\'%s\',\'%s\')"><b>%s</b><span>%s</span></button>' % (p, l, l, s)
                for p, l, s in [('a', 'Clínica Bem Viver', 'Muitos Reels, 1º lugar no ranking'),
                                ('b', 'Dra. Ana Lima', 'Aprova rápido, costuma aprovar à noite'),
                                ('c', 'Studio Norte', 'Detalhista, carrosséis, pede ajustes')])
demo_html = f'''<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<title>Retrospectiva Raphia 2026 (demo)</title>{FONTS}
<style>
*{{box-sizing:border-box}}body{{margin:0;min-height:100vh;background:#06070D;color:#F5F6FC;font-family:'Hanken Grotesk',sans-serif;}}
.bg{{position:fixed;inset:0;z-index:0;overflow:hidden;pointer-events:none}}.bg i{{position:absolute;border-radius:50%;filter:blur(90px);opacity:.45}}
.bg i:nth-child(1){{width:520px;height:520px;background:#FF3D8A;left:-160px;top:-140px}}.bg i:nth-child(2){{width:620px;height:620px;background:#7C5CFF;right:-200px;bottom:-200px}}.bg i:nth-child(3){{width:360px;height:360px;background:#25E6C8;right:10%;top:30%;opacity:.2}}
main{{position:relative;z-index:1;max-width:1000px;margin:0 auto;padding:48px 20px 60px}}
.eb{{font-family:'JetBrains Mono',monospace;font-size:.72rem;letter-spacing:.2em;color:#9A9DBE;text-transform:uppercase}}
h1{{font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:clamp(2.2rem,7vw,3.6rem);line-height:1;margin:10px 0 14px;background:linear-gradient(100deg,#fff 10%,#ffd9ec 35%,#c9b8ff 60%,#9ef3e6 90%);-webkit-background-clip:text;background-clip:text;color:transparent}}
p.lead{{color:#9A9DBE;line-height:1.6;margin:0 0 28px}}
.picks{{display:grid;gap:12px}}.pick{{text-align:left;cursor:pointer;border:1px solid rgba(255,255,255,.09);background:rgba(255,255,255,.045);backdrop-filter:blur(16px);color:#fff;border-radius:20px;padding:18px 20px;font-family:inherit;transition:all .18s cubic-bezier(.23,1,.32,1)}}
.pick:hover{{border-color:#FF3D8A;box-shadow:0 12px 40px rgba(255,61,138,.25);transform:translateY(-2px)}}.pick b{{display:block;font-family:'Bricolage Grotesque',sans-serif;font-size:1.15rem}}.pick span{{color:#9A9DBE;font-size:.88rem}}
h3{{font-family:'Bricolage Grotesque',sans-serif;margin:36px 0 10px}}.rt-banner{{margin:0!important}}
</style><style>{css}</style></head><body>
<div class="bg"><i></i><i></i><i></i></div>
<main><div class="eb">Aprova Raphia · demonstração</div><h1>Retrospectiva 2026</h1>
<p class="lead">Escolha um cliente fictício. Cada perfil gera dados diferentes, e os templates mudam sozinhos (cores, ilustrações, ranking, perfil e o card final). Toque na direita pra avançar, na esquerda pra voltar e segure pra pausar.</p>
<div class="picks">{cards}</div>
<h3>Banner que aparece pro cliente no Aprova</h3>
{BANNER.replace('RETRO.openMine()', "RETRO.openForClient('a','Clínica Bem Viver')").replace('class="rt-banner"', 'class="rt-banner show"')}
<h3 style="margin-top:44px">Área do ADM: Retrospectivas</h3>
<p class="lead" style="margin-bottom:16px">Em "Fotos" você escolhe as fotos do Cloudinary que entram nos cards e na capa, arrasta pra posicionar e ajusta o zoom. Na demo as escolhas ficam salvas neste navegador.</p>
<div id="rt-admin"></div>
</main>
<script>window.RETRO_LOGO_WHITE={logos.get('LOGO_WHITE','null')!r};window.RETRO_LOGO_DARK={logos.get('LOGO','null')!r};</script>
<script>{js}</script><script>{demo}</script><script>DEMO.install();RETRO.adminInit('rt-admin');</script>
</body></html>'''
(root / 'retrospectiva-demo.html').write_text(demo_html)
print('demo ok', len(demo_html))

# ---------- Aprova integrado ----------
if aprova_path:
    h = html
    def sub1(old, new):
        global h
        assert h.count(old) == 1, ('nao unico', old[:60], h.count(old))
        h = h.replace(old, new)
    if '<style>' + css not in h:
        i = h.index('</head>'); h = h[:i] + '<style>' + css + '</style>\n' + h[i:]
    # banner logo abaixo das abas do cliente
    sub1('<div id="panel-calendar" class="cal-wrap">', BANNER + '\n  <div id="panel-calendar" class="cal-wrap">')
    # mostra o banner ao entrar como cliente
    sub1("  renderCalendar(false);\n}\n\nfunction switchCTab(tab) {", "  renderCalendar(false);\n  try { RETRO.initBanner(); } catch(e) {}\n}\n\nfunction switchCTab(tab) {")
    # botao no admin (tabela de clientes)
    sub1("""        '<button class="bic bic-e" title="Editar"><svg class="ico"><use href="#i-pencil"></use></svg></button>'+\n        '<button class="bic bic-d" title="Remover"><svg class="ico"><use href="#i-trash"></use></svg></button>'+""",
         """        '<button class="bic bic-e" title="Editar"><svg class="ico"><use href="#i-pencil"></use></svg></button>'+\n        '<button class="bic bic-r" title="Retrospectiva 2026"><svg class="ico"><use href="#i-sparkles"></use></svg></button>'+\n        '<button class="bic bic-d" title="Remover"><svg class="ico"><use href="#i-trash"></use></svg></button>'+""")
    sub1("    btns[1].onclick=(function(id){return function(){editClient(id);};})(c.id);",
         "    btns[1].onclick=(function(id){return function(){editClient(id);};})(c.id);\n    tr.querySelector('.bic-r').onclick=(function(id,nm){return function(){RETRO.openForClient(id,nm);};})(c.id,c.name);")
    # o indice btns[2] (remover) muda para btns[3]
    m = re.search(r"    btns\[2\]\.onclick", h)
    if m: h = h[:m.start()] + "    btns[3].onclick" + h[m.end():]
    # menu + secao no admin
    sub1('''      <div class="nav-item" id="anav-report" onclick="goSec('report',this)">''',
         '''      <div class="nav-item" id="anav-retro" onclick="goSec('retro',this)"><span class="ni"><svg class="ico"><use href="#i-sparkles"></use></svg></span><span>Retrospectivas</span></div>\n      <div class="nav-item" id="anav-report" onclick="goSec('report',this)">''')
    sub1('''      <div class="a-sec" id="sec-report">''',
         '''      <div class="a-sec" id="sec-retro">\n        <div class="hero-eyebrow">Retrospectiva 2026</div>\n        <div class="sec-hdr"><h2>Retrospectivas dos clientes</h2></div>\n        <div id="rt-admin"></div>\n      </div>\n      <div class="a-sec" id="sec-report">''')
    sub1("  if(sec==='report')    initReport();", "  if(sec==='report')    initReport();\n  if(sec==='retro')     RETRO.adminInit('rt-admin');")
    i = h.rindex('</body>'); h = h[:i] + '<script>\n' + js + '\n</script>\n' + h[i:]
    (root / 'aprova-com-retrospectiva.html').write_text(h)
    print('aprova ok', len(h))
