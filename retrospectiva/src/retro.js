/* ============================================================
   RETROSPECTIVA RAPHIA  (estilo Wrapped)
   Todos os slides sao desenhados em canvas 1080x1920.
   O que aparece na tela e exatamente a imagem compartilhada.
   ============================================================ */
var RETRO = (function () {
  var W = 1080, H = 1920;
  var CFG = {
    year: 2026,
    handle: '@raphialab',            // @ do Instagram que aparece nos cards
    site: 'APROVA RAPHIA',           // texto do rodape do card final
    brand: 'Raphia',
    slideMs: 6500,
    showFrom: '2026-12-01',          // banner aparece a partir de
    showUntil: '2027-01-31'          // ate
  };
  var COL = { void: '#06070D', ink: '#0B0D16', text: '#F5F6FC', dim: '#9A9DBE', pink: '#FF3D8A', violet: '#7C5CFF', vdark: '#5C38E0', cyan: '#25E6C8', blush: '#FFD9EC', lilac: '#C9B8FF', mint: '#9EF3E6', paper: '#F1EEF5' };
  var RGB = { pink: '255,61,138', violet: '124,92,255', cyan: '37,230,200', white: '255,255,255', void: '6,7,13' };
  var FD = '"Bricolage Grotesque", sans-serif', FB = '"Hanken Grotesk", sans-serif', FM = '"JetBrains Mono", monospace';
  var MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  var M1 = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
  var TYPES = {
    reel: { label: 'Reels', many: 'Reels' },
    carrossel: { label: 'Carrossel', many: 'carrosséis' },
    post: { label: 'Post único', many: 'posts únicos' },
    story: { label: 'Stories', many: 'stories' }
  };

  /* ---------- PERFIS (personas) ---------- */
  var PERSONAS = {
    relampago: { name: 'Modo Relâmpago', short: 'Relâmpago', desc: 'Aprovou rápido o ano inteiro. Com você, conteúdo nenhum ficou parado esperando.', tags: ['Agilidade', 'Decisão', 'Pontualidade'], bg: COL.cyan, ink: COL.void, badge: COL.void, icon: COL.cyan, accent: COL.cyan, icn: 'bolt' },
    curador: { name: 'Olhar de Curadoria', short: 'Curadoria', desc: 'Você enxerga cada detalhe e sabe exatamente o que quer. Seus ajustes elevaram o nível de tudo.', tags: ['Detalhe', 'Critério', 'Visão'], bg: COL.violet, ink: '#fff', badge: COL.blush, icon: COL.violet, accent: COL.lilac, icn: 'eye' },
    reels: { name: 'Energia de Reels', short: 'Reels', desc: 'Movimento é com você. Seu ano foi em vídeo, do roteiro até o play.', tags: ['Movimento', 'Criatividade', 'Ritmo'], bg: COL.pink, ink: '#fff', badge: COL.void, icon: COL.pink, accent: COL.pink, icn: 'play' },
    carrossel: { name: 'Mente de Carrossel', short: 'Carrossel', desc: 'Você gosta de contar a história completa. Slide a slide, conteúdo que ensina e engaja.', tags: ['Estratégia', 'Profundidade', 'Narrativa'], bg: COL.vdark, ink: '#fff', badge: COL.cyan, icon: COL.vdark, accent: COL.cyan, icn: 'layers' },
    sintonia: { name: 'Sintonia Total', short: 'Sintonia', desc: 'Você e o time falam a mesma língua. Quase tudo aprovado logo de primeira.', tags: ['Confiança', 'Parceria', 'Fluidez'], bg: COL.blush, ink: COL.void, badge: COL.pink, icon: COL.blush, accent: COL.pink, icn: 'venn' },
    constancia: { name: 'Constância de Ouro', short: 'Constância', desc: 'Presença o ano inteiro, mês após mês. Constância é o seu superpoder.', tags: ['Constância', 'Presença', 'Foco'], bg: COL.ink, ink: '#fff', badge: COL.cyan, icon: COL.ink, accent: COL.cyan, icn: 'steps' },
    parceria: { name: 'Parceria de Ouro', short: 'Parceria', desc: 'Você confiou, participou e fez esse ano acontecer junto com a gente.', tags: ['Parceria', 'Confiança', 'Presença'], bg: COL.ink, ink: '#fff', badge: COL.pink, icon: '#fff', accent: COL.pink, icn: 'heart' }
  };

  /* ---------- utilidades ---------- */
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function eo(p) { return 1 - Math.pow(1 - p, 3); }
  function eb(p) { var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); }
  function seg(t, a, b, fn) { return (fn || eo)(clamp((t - a) / (b - a), 0, 1)); }
  function fmt(n) { return Math.round(n).toLocaleString('pt-BR'); }
  function rnd(seed) { var s = seed || 1; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function hash(str) { var h = 7; str = String(str || ''); for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 2147483647; return h || 1; }
  function firstName(n) { n = String(n || '').trim(); if (!n) return 'você'; var p = n.split(/\s+/); var f = p[0]; if (/^(dra?\.?|dr\.?|cl[ií]nica|instituto|ag[eê]ncia|studio|est[uú]dio)$/i.test(f) && p[1]) return n.length <= 22 ? n : p.slice(0, 2).join(' '); return n.length <= 16 ? n : f; }

  /* ---------- helpers de desenho ---------- */
  function F(ctx, w, s, fam) { ctx.font = w + ' ' + s + 'px ' + (fam || FD); }
  function fit(ctx, text, maxW, maxS, w, fam) { F(ctx, w, maxS, fam); var m = ctx.measureText(text).width; var s = maxS; if (m > maxW) { s = Math.floor(maxS * maxW / m); F(ctx, w, s, fam); } return s; }
  function lines(ctx, text, maxW) { var words = String(text).split(' '), out = [], cur = ''; for (var i = 0; i < words.length; i++) { var test = cur ? cur + ' ' + words[i] : words[i]; if (ctx.measureText(test).width > maxW && cur) { out.push(cur); cur = words[i]; } else cur = test; } if (cur) out.push(cur); return out; }
  function para(ctx, text, x, y, maxW, lh) { var ls = lines(ctx, text, maxW); for (var i = 0; i < ls.length; i++) ctx.fillText(ls[i], x, y + i * lh); return ls.length * lh; }
  function fx(ctx, p, dy, fn) { if (p <= 0) return; ctx.save(); ctx.globalAlpha *= p; ctx.translate(0, (1 - p) * (dy || 40)); fn(); ctx.restore(); }
  function spaced(ctx, text, x, y, sp, align) { var ch = String(text).split(''), w = 0, i; for (i = 0; i < ch.length; i++) w += ctx.measureText(ch[i]).width + sp; w -= sp; var sx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; var oa = ctx.textAlign; ctx.textAlign = 'left'; for (i = 0; i < ch.length; i++) { ctx.fillText(ch[i], sx, y); sx += ctx.measureText(ch[i]).width + sp; } ctx.textAlign = oa; return w; }
  function rr(ctx, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function glow(ctx, x, y, r, rgb, a) { var g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
  function gradText(ctx, x0, y0, x1, y1) { var g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#fff'); g.addColorStop(.3, '#ffd9ec'); g.addColorStop(.62, '#c9b8ff'); g.addColorStop(1, '#9ef3e6'); return g; }
  function gradBrand(ctx, x0, y0, x1, y1) { var g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, COL.pink); g.addColorStop(1, COL.violet); return g; }
  function gradTech(ctx, x0, y0, x1, y1) { var g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, COL.pink); g.addColorStop(.55, COL.violet); g.addColorStop(1, COL.cyan); return g; }
  function star(ctx, cx, cy, n, ro, ri, rot) { ctx.beginPath(); for (var i = 0; i < n * 2; i++) { var r = i % 2 ? ri : ro, a = rot + i * Math.PI / n; ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } ctx.closePath(); }
  function sparkle(ctx, x, y, r) { ctx.beginPath(); ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.closePath(); }

  var NOISE = null;
  function grain(ctx, a) {
    if (!NOISE) { NOISE = document.createElement('canvas'); NOISE.width = NOISE.height = 180; var nx = NOISE.getContext('2d'), d = nx.createImageData(180, 180); for (var i = 0; i < d.data.length; i += 4) { var v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } nx.putImageData(d, 0, 0); }
    if (!ctx._rtPat) ctx._rtPat = ctx.createPattern(NOISE, 'repeat');
    ctx.save(); ctx.globalAlpha = a || .06; ctx.globalCompositeOperation = 'overlay'; ctx.fillStyle = ctx._rtPat; ctx.fillRect(0, 0, W, H); ctx.restore();
  }
  function bgAurora(ctx, T, mix) {
    mix = mix || [RGB.pink, RGB.violet, RGB.cyan];
    ctx.fillStyle = COL.void; ctx.fillRect(0, 0, W, H);
    glow(ctx, 180 + Math.sin(T * .23) * 120, 380 + Math.cos(T * .19) * 140, 900, mix[0], .40);
    glow(ctx, 920 + Math.cos(T * .17) * 120, 1560 + Math.sin(T * .21) * 160, 1000, mix[1], .45);
    glow(ctx, 860 + Math.sin(T * .29) * 100, 840 + Math.cos(T * .25) * 120, 640, mix[2], .20);
  }
  function bgSolid(ctx, c) { ctx.fillStyle = c; ctx.fillRect(0, 0, W, H); }

  /* ---------- logos ---------- */
  var IMG = { white: null, dark: null };
  function loadLogos() {
    var w = (typeof LOGO_WHITE !== 'undefined') ? LOGO_WHITE : (window.RETRO_LOGO_WHITE || null);
    var d = (typeof LOGO !== 'undefined') ? LOGO : (window.RETRO_LOGO_DARK || null);
    if (w && !IMG.white) { IMG.white = new Image(); IMG.white.src = w; }
    if (d && !IMG.dark) { IMG.dark = new Image(); IMG.dark.src = d; }
  }
  function drawLogo(ctx, x, y, h, light) {
    var im = light ? IMG.dark : IMG.white;
    if (im && im.complete && im.naturalWidth) { var w = im.naturalWidth / im.naturalHeight * h; ctx.drawImage(im, x, y, w, h); return w; }
    F(ctx, '800', h * .9, FD); ctx.fillStyle = light ? COL.void : '#fff'; ctx.textAlign = 'left'; ctx.fillText('raphia.lab', x, y + h * .8); return ctx.measureText('raphia.lab').width;
  }
  /* cabecalho + rodape padrao dos slides */
  function chrome(ctx, light) {
    var ink = light ? COL.void : '#fff';
    ctx.save(); ctx.fillStyle = ink; ctx.globalAlpha = .7; F(ctx, '700', 28, FM); ctx.textBaseline = 'alphabetic';
    spaced(ctx, 'RETROSPECTIVA ' + CFG.year, 90, 150, 5, 'left'); ctx.restore();
    ctx.save(); drawLogo(ctx, 90, 1790, 52, light);
    ctx.fillStyle = ink; ctx.globalAlpha = .75; F(ctx, '700', 30, FM); ctx.textAlign = 'right'; ctx.fillText(CFG.handle, 990, 1832); ctx.restore();
  }
  function eyebrow(ctx, text, y, light, align) { ctx.save(); ctx.fillStyle = light ? 'rgba(6,7,13,.65)' : 'rgba(255,255,255,.65)'; F(ctx, '700', 30, FM); spaced(ctx, text, align === 'center' ? 540 : 90, y, 6, align || 'left'); ctx.restore(); }

  /* ---------- icones vetoriais ---------- */
  function icon(ctx, kind, cx, cy, s, col) {
    ctx.save(); ctx.translate(cx, cy); ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (kind === 'bolt') { ctx.beginPath(); ctx.moveTo(.12 * s, -.62 * s); ctx.lineTo(-.4 * s, .08 * s); ctx.lineTo(-.02 * s, .08 * s); ctx.lineTo(-.14 * s, .62 * s); ctx.lineTo(.4 * s, -.12 * s); ctx.lineTo(.02 * s, -.12 * s); ctx.closePath(); ctx.fill(); }
    else if (kind === 'eye') { ctx.lineWidth = s * .1; ctx.beginPath(); ctx.moveTo(-.62 * s, 0); ctx.quadraticCurveTo(0, -.62 * s, .62 * s, 0); ctx.quadraticCurveTo(0, .62 * s, -.62 * s, 0); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, .2 * s, 0, Math.PI * 2); ctx.fill(); }
    else if (kind === 'play') { ctx.beginPath(); ctx.moveTo(-.3 * s, -.48 * s); ctx.lineTo(.5 * s, 0); ctx.lineTo(-.3 * s, .48 * s); ctx.closePath(); ctx.fill(); }
    else if (kind === 'layers') { for (var i = 2; i >= 0; i--) { ctx.globalAlpha = 1 - i * .28; rr(ctx, -.36 * s + i * .14 * s, -.44 * s - i * .14 * s, .62 * s, .72 * s, .08 * s); ctx.fill(); } }
    else if (kind === 'venn') { ctx.lineWidth = s * .1; ctx.beginPath(); ctx.arc(-.2 * s, 0, .36 * s, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(.2 * s, 0, .36 * s, 0, Math.PI * 2); ctx.stroke(); }
    else if (kind === 'steps') { for (var j = 0; j < 4; j++) { var bh = (.25 + j * .22) * s; rr(ctx, -.56 * s + j * .3 * s, .5 * s - bh, .22 * s, bh, .05 * s); ctx.fill(); } }
    else if (kind === 'heart') { ctx.beginPath(); ctx.moveTo(0, .5 * s); ctx.bezierCurveTo(-.75 * s, 0, -.5 * s, -.62 * s, 0, -.24 * s); ctx.bezierCurveTo(.5 * s, -.62 * s, .75 * s, 0, 0, .5 * s); ctx.fill(); }
    ctx.restore();
  }

  /* ============================================================
     SLIDES
     cada slide: {key, light, share, nudge, draw(ctx,t,T,D)}
     t = segundos desde que o slide entrou | T = tempo global
     ============================================================ */
  function S_intro() {
    return { key: 'intro', light: false, share: false, draw: function (ctx, t, T, D) {
      bgAurora(ctx, T);
      ctx.save(); ctx.translate(540, 1240);
      for (var i = 0; i < 7; i++) {
        var p = seg(t, .1 + i * .07, 1.3 + i * .07); if (!p) continue;
        ctx.save(); ctx.rotate(T * (.12 + i * .03) * (i % 2 ? 1 : -1) + i);
        ctx.strokeStyle = gradTech(ctx, -600, 0, 600, 0); ctx.globalAlpha = .25 + .1 * (i % 3); ctx.lineWidth = 10 + (i % 3) * 8; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(0, 0, 120 + i * 78, 0, Math.PI * (0.6 + .9 * p) + (i % 2) * .5); ctx.stroke(); ctx.restore();
      }
      var p2 = seg(t, .5, 1.6, eb); ctx.scale(.6 + .4 * p2, .6 + .4 * p2); ctx.globalAlpha = seg(t, .5, 1.2);
      F(ctx, '800', 330, FD); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = gradText(ctx, -300, 0, 300, 0); ctx.fillText(String(CFG.year), 0, 0);
      ctx.restore(); ctx.textBaseline = 'alphabetic';
      fx(ctx, seg(t, .3, 1.1), 40, function () { ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; F(ctx, '800', 112, FD); ctx.fillText('Aperte os cintos,', 86, 400); });
      fx(ctx, seg(t, .6, 1.4), 40, function () { ctx.fillStyle = gradText(ctx, 90, 0, 990, 0); ctx.textAlign = 'left'; fit(ctx, D.first + '.', 900, 112, '800'); ctx.fillText(D.first + '.', 86, 520); });
      fx(ctx, seg(t, 1.1, 1.9), 30, function () { ctx.fillStyle = COL.dim; F(ctx, '600', 42, FB); para(ctx, 'Sua retrospectiva ' + CFG.year + ' com a Raphia está pronta. Bora relembrar tudo que a gente construiu junto?', 90, 640, 860, 58); });
      grain(ctx); chrome(ctx, false);
    } };
  }

  function S_total() {
    return { key: 'total', light: true, share: true, nudge: 'Esse número merece ir pros seus stories', draw: function (ctx, t, T, D) {
      bgSolid(ctx, COL.pink); glow(ctx, 980, 1700, 900, RGB.violet, .55); glow(ctx, 80, 200, 600, '255,217,236', .35);
      fx(ctx, seg(t, .1, .8), 30, function () { ctx.fillStyle = COL.void; ctx.textAlign = 'left'; F(ctx, '800', 70, FD); para(ctx, 'Juntos, a gente colocou no mundo', 90, 330, 880, 82); });
      var n = Math.round(D.total * seg(t, .5, 2.2)); var txt = fmt(n), full = fmt(D.total);
      var s = fit(ctx, full, 900, 560, '800'); var Y = 1180;
      ctx.textAlign = 'left';
      for (var k = 2; k >= 1; k--) { var pk = seg(t, .9 + (2 - k) * .12, 1.8 + (2 - k) * .12); if (!pk) continue; ctx.save(); ctx.globalAlpha = pk * (.5 - k * .14); ctx.strokeStyle = COL.void; ctx.lineWidth = 4; F(ctx, '800', s, FD); ctx.strokeText(full, 90, Y - k * s * .24 * pk); ctx.restore(); }
      fx(ctx, seg(t, .4, 1.0), 60, function () { F(ctx, '800', s, FD); ctx.fillStyle = COL.void; ctx.fillText(txt, 90, Y); });
      fx(ctx, seg(t, 1.2, 1.9), 30, function () { ctx.fillStyle = COL.void; F(ctx, '800', 76, FD); ctx.fillText('conteúdos em ' + CFG.year, 90, Y + 120); });
      fx(ctx, seg(t, 1.6, 2.4), 30, function () { ctx.fillStyle = 'rgba(6,7,13,.78)'; F(ctx, '600', 44, FB); para(ctx, D.cadence, 90, Y + 240, 860, 60); });
      grain(ctx, .08); chrome(ctx, true);
    } };
  }

  function S_rank() {
    return { key: 'rank', light: false, share: true, nudge: 'Pódio assim tem que ir pros stories', draw: function (ctx, t, T, D) {
      bgSolid(ctx, COL.violet); glow(ctx, 540, 1500, 900, RGB.pink, .45); glow(ctx, 100, 300, 700, RGB.cyan, .18);
      if (D.rank <= 3) {
        eyebrow(ctx, 'RANKING RAPHIA ' + CFG.year, 300, false);
        var head = D.rank === 1 ? 'Você foi o cliente que mais postou em ' + CFG.year + '.' : 'Você foi o ' + D.rank + 'º cliente que mais postou em ' + CFG.year + '.';
        var sub = D.rank === 1 ? fmt(D.total) + ' conteúdos. Ninguém produziu tanto quanto você.' : D.rank === 2 ? 'Pertinho do topo, com ' + fmt(D.total) + ' conteúdos.' : 'Direto pro pódio, com ' + fmt(D.total) + ' conteúdos.';
        fx(ctx, seg(t, .1, .9), 40, function () { ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; F(ctx, '800', 84, FD); para(ctx, head, 90, 420, 900, 94); });
        fx(ctx, seg(t, .6, 1.4), 30, function () { ctx.fillStyle = 'rgba(255,255,255,.82)'; F(ctx, '600', 42, FB); para(ctx, sub, 90, 760, 880, 58); });
        var order = [2, 1, 3], xs = [110, 400, 690], hs = { 1: 600, 2: 440, 3: 320 }, base = 1600;
        for (var i = 0; i < 3; i++) {
          var r = order[i], p = seg(t, .5 + i * .15, 1.6 + i * .15, eb), h = hs[r] * p, mine = r === D.rank;
          ctx.save();
          if (mine) { ctx.shadowColor = 'rgba(255,61,138,.8)'; ctx.shadowBlur = 60; ctx.fillStyle = gradBrand(ctx, 0, base - h, 0, base); }
          else ctx.fillStyle = 'rgba(255,255,255,.14)';
          rr(ctx, xs[i], base - h, 280, h + 40, 34); ctx.fill(); ctx.restore();
          if (p > .3) { ctx.save(); ctx.globalAlpha = seg(p, .3, 1); ctx.fillStyle = mine ? '#fff' : 'rgba(255,255,255,.55)'; F(ctx, '800', 170, FD); ctx.textAlign = 'center'; ctx.fillText(String(r), xs[i] + 140, base - h + 180); ctx.restore(); }
          if (mine && p > .8) { ctx.save(); ctx.globalAlpha = seg(t, 1.5, 2.1); ctx.fillStyle = COL.cyan; star(ctx, xs[i] + 140, base - h - 90, 5, 62, 26, -Math.PI / 2 + Math.sin(T * 2) * .12); ctx.fill(); ctx.restore(); }
        }
      } else {
        ctx.save(); ctx.translate(540, 1020); ctx.rotate(T * .12); ctx.globalAlpha = seg(t, .2, 1);
        for (var k = 0; k < 24; k++) { ctx.rotate(Math.PI / 12); ctx.fillStyle = k % 2 ? 'rgba(255,255,255,.08)' : 'rgba(37,230,200,.12)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-90, -1100); ctx.lineTo(90, -1100); ctx.closePath(); ctx.fill(); }
        ctx.restore();
        eyebrow(ctx, 'RANKING RAPHIA ' + CFG.year, 300, false);
        fx(ctx, seg(t, .1, .8), 30, function () { ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; F(ctx, '700', 64, FD); ctx.fillText('Você está entre os', 540, 720); });
        var ps = seg(t, .4, 1.4, eb);
        ctx.save(); ctx.translate(540, 1000); ctx.scale(ps, ps); ctx.globalAlpha = seg(t, .4, .9); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; fit(ctx, 'TOP ' + D.topPct + '%', 940, 300, '800'); ctx.fillText('TOP ' + D.topPct + '%', 0, 0); ctx.restore(); ctx.textBaseline = 'alphabetic';
        fx(ctx, seg(t, 1.0, 1.7), 30, function () { ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; F(ctx, '700', 58, FD); para(ctx, 'clientes que mais publicaram com a Raphia.', 540, 1260, 860, 70); });
        fx(ctx, seg(t, 1.4, 2.1), 30, function () { ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.textAlign = 'center'; F(ctx, '600', 42, FB); ctx.fillText(fmt(D.total) + ' conteúdos no ano.', 540, 1460); });
      }
      grain(ctx); chrome(ctx, false);
    } };
  }

  function S_format() {
    return { key: 'format', light: true, share: true, nudge: 'Mostra pro mundo qual é o seu formato', draw: function (ctx, t, T, D) {
      bgSolid(ctx, COL.cyan); glow(ctx, 900, 400, 700, '255,255,255', .35); glow(ctx, 100, 1700, 800, RGB.violet, .25);
      var f = D.fav;
      eyebrow(ctx, 'SEU FORMATO DO ANO', 300, true);
      fx(ctx, seg(t, .2, 1.0), 50, function () { ctx.fillStyle = COL.void; ctx.textAlign = 'left'; fit(ctx, f.label, 900, 230, '800'); ctx.fillText(f.label, 86, 520); });
      fx(ctx, seg(t, .6, 1.3), 30, function () { ctx.fillStyle = 'rgba(6,7,13,.8)'; F(ctx, '700', 52, FD); ctx.fillText(fmt(f.count) + ' ' + f.many + ' em ' + CFG.year, 90, 610); });
      // ilustracao muda conforme o formato
      var p = seg(t, .4, 1.5, eb), cx = 540, cy = 960;
      ctx.save(); ctx.globalAlpha = seg(t, .4, .9); ctx.translate(cx, cy); ctx.scale(p, p);
      if (f.key === 'reel') {
        ctx.rotate(-.08 + Math.sin(T) * .03); ctx.fillStyle = COL.void; rr(ctx, -170, -290, 340, 580, 46); ctx.fill();
        ctx.fillStyle = gradBrand(ctx, -170, -290, 170, 290); rr(ctx, -150, -270, 300, 540, 32); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 80, 0, Math.PI * 2); ctx.fill(); icon(ctx, 'play', 6, 0, 90, COL.pink);
        ctx.fillStyle = 'rgba(255,255,255,.7)'; rr(ctx, -120, 210, 240 * ((T * .25) % 1), 10, 5); ctx.fill();
      } else if (f.key === 'carrossel') {
        for (var i = 2; i >= 0; i--) { ctx.save(); ctx.rotate((i - 1) * .16 + Math.sin(T + i) * .02); ctx.translate((i - 1) * 140, 0); ctx.fillStyle = i === 1 ? COL.void : (i === 0 ? COL.violet : COL.pink); rr(ctx, -200, -240, 400, 480, 36); ctx.fill(); ctx.restore(); }
        for (var d = 0; d < 5; d++) { ctx.fillStyle = d === 0 ? COL.void : 'rgba(6,7,13,.3)'; ctx.beginPath(); ctx.arc(-80 + d * 40, 320, 11, 0, Math.PI * 2); ctx.fill(); }
      } else if (f.key === 'story') {
        ctx.rotate(T * .4); ctx.lineWidth = 34; ctx.strokeStyle = gradTech(ctx, -260, -260, 260, 260); ctx.beginPath(); ctx.arc(0, 0, 250, 0, Math.PI * 2); ctx.stroke(); ctx.rotate(-T * .4);
        ctx.fillStyle = COL.void; ctx.beginPath(); ctx.arc(0, 0, 205, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff'; F(ctx, '800', 200, FD); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText((D.first || 'R').charAt(0).toUpperCase(), 0, 10); ctx.textBaseline = 'alphabetic';
      } else {
        for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) { var q = seg(t, .5 + (r * 3 + c) * .08, 1.1 + (r * 3 + c) * .08); ctx.fillStyle = (r + c) % 3 === 0 ? COL.void : (r + c) % 3 === 1 ? COL.violet : COL.pink; ctx.globalAlpha = q; rr(ctx, -270 + c * 185, -270 + r * 185, 170 * q, 170 * q, 20); ctx.fill(); }
      }
      ctx.restore();
      var rows = D.types, max = rows[0].count || 1, y0 = 1320;
      for (var j = 0; j < rows.length; j++) {
        var row = rows[j], pr = seg(t, 1.0 + j * .15, 2.0 + j * .15); if (!pr) continue; var y = y0 + j * 82;
        ctx.save(); ctx.globalAlpha = pr; ctx.fillStyle = COL.void; F(ctx, '700', 34, FB); ctx.textAlign = 'left'; ctx.fillText(row.label, 90, y);
        ctx.textAlign = 'right'; ctx.fillText(fmt(row.count), 990, y);
        ctx.fillStyle = 'rgba(6,7,13,.14)'; rr(ctx, 90, y + 16, 900, 20, 10); ctx.fill();
        ctx.fillStyle = j === 0 ? COL.void : 'rgba(6,7,13,.45)'; rr(ctx, 90, y + 16, Math.max(20, 900 * row.count / max * pr), 20, 10); ctx.fill(); ctx.restore();
      }
      grain(ctx, .07); chrome(ctx, true);
    } };
  }

  function S_approved() {
    return { key: 'approved', light: false, share: true, nudge: 'Posta e marca a ' + CFG.handle, draw: function (ctx, t, T, D) {
      bgAurora(ctx, T, [RGB.violet, RGB.pink, RGB.cyan]);
      eyebrow(ctx, 'APROVAÇÕES', 300, false);
      fx(ctx, seg(t, .1, .8), 30, function () { ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; F(ctx, '700', 64, FD); ctx.fillText('Você aprovou', 90, 420); });
      fx(ctx, seg(t, .3, 1.1), 50, function () { var v = fmt(D.approved * seg(t, .3, 1.8)); var s = fit(ctx, fmt(D.approved), 900, 300, '800'); ctx.fillStyle = gradText(ctx, 90, 0, 900, 0); ctx.fillText(v, 86, 420 + s * .92); });
      fx(ctx, seg(t, .7, 1.4), 30, function () { ctx.fillStyle = '#fff'; F(ctx, '700', 64, FD); ctx.fillText('conteúdos em ' + CFG.year, 90, 820); });
      var cx = 540, cy = 1150, r = 230, p = seg(t, .9, 2.4);
      ctx.save(); ctx.lineWidth = 56; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      if (p > 0) { ctx.strokeStyle = gradTech(ctx, cx - r, cy - r, cx + r, cy + r); ctx.shadowColor = 'rgba(255,61,138,.6)'; ctx.shadowBlur = 40; ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * D.firstTry * p); ctx.stroke(); }
      ctx.restore();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; F(ctx, '800', 140, FD); ctx.fillText(Math.round(D.firstTry * 100 * p) + '%', cx, cy + 30);
      F(ctx, '600', 36, FB); ctx.fillStyle = COL.dim; ctx.fillText('aprovados de primeira', cx, cy + 90);
      fx(ctx, seg(t, 1.8, 2.5), 30, function () { ctx.fillStyle = '#fff'; F(ctx, '700', 50, FD); ctx.textAlign = 'center'; para(ctx, D.firstTryLine, 540, 1490, 860, 62); });
      grain(ctx); chrome(ctx, false);
    } };
  }

  function S_engage() {
    return { key: 'engage', light: false, share: true, nudge: 'Top ' + 'engajamento! Esse é pra postar', draw: function (ctx, t, T, D) {
      var g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, COL.pink); g.addColorStop(1, COL.vdark); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.translate(540, 980); ctx.rotate(T * .1); ctx.globalAlpha = seg(t, 0, .8);
      for (var k = 0; k < 28; k++) { ctx.rotate(Math.PI * 2 / 28); ctx.fillStyle = 'rgba(255,255,255,' + (k % 2 ? .07 : .0) + ')'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-70, -1200); ctx.lineTo(70, -1200); ctx.closePath(); ctx.fill(); }
      ctx.restore();
      eyebrow(ctx, 'CLIENTE ENGAJADO', 300, false);
      fx(ctx, seg(t, .1, .8), 30, function () { ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; F(ctx, '700', 64, FD); ctx.fillText('Você está entre os', 540, 760); });
      var ps = seg(t, .4, 1.4, eb);
      ctx.save(); ctx.translate(540, 980); ctx.scale(ps, ps); ctx.globalAlpha = seg(t, .4, .9); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.shadowColor = 'rgba(6,7,13,.35)'; ctx.shadowBlur = 40; ctx.fillStyle = '#fff'; fit(ctx, D.engage, 900, 330, '800'); ctx.fillText(D.engage, 0, 0); ctx.restore(); ctx.textBaseline = 'alphabetic';
      fx(ctx, seg(t, 1.0, 1.7), 30, function () { ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; F(ctx, '700', 60, FD); para(ctx, 'clientes mais engajados da Raphia.', 540, 1230, 800, 72); });
      fx(ctx, seg(t, 1.5, 2.2), 30, function () { ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.textAlign = 'center'; F(ctx, '600', 42, FB); para(ctx, D.engageLine, 540, 1460, 820, 58); });
      grain(ctx); chrome(ctx, false);
    } };
  }

  function S_month() {
    return { key: 'month', light: false, share: true, nudge: 'Que mês, hein? Compartilha', draw: function (ctx, t, T, D) {
      bgAurora(ctx, T, [RGB.cyan, RGB.violet, RGB.pink]);
      eyebrow(ctx, 'MÊS MAIS INTENSO', 300, false);
      fx(ctx, seg(t, .1, .8), 30, function () { ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; F(ctx, '700', 62, FD); ctx.fillText('Seu mês mais movimentado foi', 90, 420); });
      fx(ctx, seg(t, .4, 1.2), 50, function () { var s = fit(ctx, MESES[D.topMonth], 900, 230, '800'); ctx.fillStyle = gradText(ctx, 90, 0, 990, 0); ctx.fillText(MESES[D.topMonth], 84, 420 + s * .95); });
      fx(ctx, seg(t, .8, 1.5), 30, function () { ctx.fillStyle = COL.dim; F(ctx, '600', 44, FB); ctx.fillText(fmt(D.months[D.topMonth]) + ' conteúdos só nesse mês.', 90, 780); });
      var max = Math.max.apply(null, D.months) || 1, base = 1600, mh = 620, bw = 58, gap = (900 - 12 * bw) / 11;
      for (var i = 0; i < 12; i++) {
        var p = seg(t, .6 + i * .06, 1.6 + i * .06, eb), h = Math.max(8, D.months[i] / max * mh) * p, x = 90 + i * (bw + gap), top = i === D.topMonth;
        ctx.save(); if (top) { ctx.shadowColor = 'rgba(255,61,138,.8)'; ctx.shadowBlur = 50; ctx.fillStyle = gradBrand(ctx, 0, base - h, 0, base); } else ctx.fillStyle = 'rgba(124,92,255,.42)';
        rr(ctx, x, base - h, bw, h, 18); ctx.fill(); ctx.restore();
        ctx.fillStyle = top ? '#fff' : COL.dim; F(ctx, '700', 30, FM); ctx.textAlign = 'center'; ctx.fillText(M1[i], x + bw / 2, base + 52);
        if (top && p > .9) { F(ctx, '800', 44, FD); ctx.fillStyle = '#fff'; ctx.fillText(fmt(D.months[i]), x + bw / 2, base - h - 24); }
      }
      grain(ctx); chrome(ctx, false);
    } };
  }

  function S_hour() {
    return { key: 'hour', light: null, share: true, nudge: 'Marca a ' + CFG.handle + ' nos stories', draw: function (ctx, t, T, D) {
      var b = D.hourBucket, light = b.key !== 'noite'; this.light = light;
      var ink = light ? COL.void : '#fff';
      if (b.key === 'manha') { bgSolid(ctx, COL.mint); glow(ctx, 540, 760, 700, '255,255,255', .6); }
      else if (b.key === 'tarde') { var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, COL.blush); g.addColorStop(1, COL.pink); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
      else { bgSolid(ctx, '#080A18'); glow(ctx, 700, 600, 800, RGB.violet, .35); }
      var p = seg(t, .1, 1.3, eb), cx = 540, cy = 740;
      ctx.save(); ctx.globalAlpha = seg(t, .1, .7);
      if (b.key === 'manha') {
        ctx.translate(cx, cy); ctx.rotate(T * .2); for (var i = 0; i < 16; i++) { ctx.rotate(Math.PI / 8); ctx.fillStyle = COL.pink; rr(ctx, -14, -(250 + 90 * p), 28, 80 * p, 14); ctx.fill(); }
        ctx.rotate(-T * .2); ctx.fillStyle = gradBrand(ctx, -200, -200, 200, 200); ctx.beginPath(); ctx.arc(0, 0, 200 * p, 0, Math.PI * 2); ctx.fill();
      } else if (b.key === 'tarde') {
        ctx.beginPath(); ctx.rect(0, 0, W, cy + 120); ctx.clip();
        ctx.fillStyle = COL.vdark; ctx.beginPath(); ctx.arc(cx, cy + 120, 330 * p, Math.PI, 0); ctx.fill();
        ctx.fillStyle = COL.blush; for (var s = 0; s < 6; s++) { var sy = cy + 120 - 40 - s * 46; ctx.fillRect(0, sy, W, 8 + s * 1.5); }
      } else {
        var R = rnd(42); for (var k = 0; k < 40; k++) { var x = R() * W, y = 200 + R() * 1100, tw = .4 + .6 * Math.abs(Math.sin(T * 1.5 + k)); ctx.fillStyle = 'rgba(255,255,255,' + (tw * .9) + ')'; sparkle(ctx, x, y, 6 + R() * 12); ctx.fill(); }
        ctx.fillStyle = COL.lilac; ctx.beginPath(); ctx.arc(cx, cy, 220 * p, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#080A18'; ctx.beginPath(); ctx.arc(cx + 100 * p, cy - 70 * p, 200 * p, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      eyebrow(ctx, 'SEU HORÁRIO NOBRE', 300, light);
      fx(ctx, seg(t, .6, 1.3), 40, function () { ctx.fillStyle = ink; ctx.textAlign = 'center'; fit(ctx, b.title, 920, 150, '800'); ctx.fillText(b.title, 540, 1230); });
      fx(ctx, seg(t, 1.0, 1.7), 30, function () { ctx.fillStyle = ink; ctx.textAlign = 'center'; F(ctx, '700', 52, FD); para(ctx, 'Você costuma aprovar por volta das ' + D.hour + 'h.', 540, 1330, 860, 64); });
      fx(ctx, seg(t, 1.4, 2.1), 30, function () { ctx.fillStyle = light ? 'rgba(6,7,13,.72)' : 'rgba(255,255,255,.75)'; ctx.textAlign = 'center'; F(ctx, '600', 40, FB); para(ctx, b.line, 540, 1490, 840, 54); });
      grain(ctx, .07); chrome(ctx, light);
    } };
  }

  function S_touches() {
    return { key: 'touches', light: false, share: false, draw: function (ctx, t, T, D) {
      bgSolid(ctx, COL.ink); glow(ctx, 200, 1500, 900, RGB.pink, .35); glow(ctx, 950, 300, 700, RGB.violet, .35);
      var R = rnd(7); for (var k = 0; k < 18; k++) { var x = 60 + R() * 960, y = 300 + R() * 1350, r = 10 + R() * 26, tw = .3 + .7 * Math.abs(Math.sin(T * 1.2 + k * 1.7)); ctx.fillStyle = k % 3 === 0 ? 'rgba(37,230,200,' + tw + ')' : k % 3 === 1 ? 'rgba(255,61,138,' + tw + ')' : 'rgba(255,255,255,' + tw * .8 + ')'; ctx.save(); ctx.globalAlpha = seg(t, k * .05, .6 + k * .05); sparkle(ctx, x, y, r); ctx.fill(); ctx.restore(); }
      eyebrow(ctx, 'TOQUES PESSOAIS', 300, false);
      var big = D.touches > 0 ? fmt(D.touches) : 'Zero';
      fx(ctx, seg(t, .2, 1.0), 50, function () { var s = fit(ctx, big, 900, 380, '800'); ctx.fillStyle = gradBrand(ctx, 90, 0, 990, 0); ctx.textAlign = 'left'; ctx.fillText(big, 84, 400 + s * .9); });
      var l1 = D.touches > 0 ? (D.touches === 1 ? 'ajuste pedido por você' : 'ajustes pedidos por você') : 'ajustes em ' + CFG.year;
      var l2 = D.touches > 0 ? 'Cada um deles deixou o conteúdo mais com a sua identidade. Detalhe faz diferença, e você sabe disso.' : 'Sintonia total. O time acertou de primeira em tudo que você aprovou.';
      fx(ctx, seg(t, .7, 1.4), 30, function () { ctx.fillStyle = '#fff'; F(ctx, '800', 70, FD); para(ctx, l1, 90, 920, 900, 80); });
      fx(ctx, seg(t, 1.1, 1.8), 30, function () { ctx.fillStyle = COL.dim; F(ctx, '600', 44, FB); para(ctx, l2, 90, 1100, 880, 60); });
      grain(ctx); chrome(ctx, false);
    } };
  }

  function S_published() {
    return { key: 'published', light: false, share: true, nudge: 'Compartilha e mostra seu ano no feed', draw: function (ctx, t, T, D) {
      bgAurora(ctx, T, [RGB.cyan, RGB.pink, RGB.violet]);
      eyebrow(ctx, 'NO AR', 300, false);
      fx(ctx, seg(t, .1, .9), 50, function () { var v = fmt(D.published * seg(t, .1, 1.6)); var s = fit(ctx, fmt(D.published), 520, 260, '800'); ctx.fillStyle = COL.cyan; ctx.textAlign = 'left'; ctx.fillText(v, 86, 360 + s * .9); });
      fx(ctx, seg(t, .5, 1.2), 30, function () { ctx.fillStyle = '#fff'; F(ctx, '800', 64, FD); ctx.fillText(D.published === 1 ? 'post foi ao ar' : 'posts foram ao ar', 90, 720); F(ctx, '600', 42, FB); ctx.fillStyle = COL.dim; ctx.fillText('e chegaram no feed de muita gente.', 90, 790); });
      var px = 250, py = 870, pw = 580, ph = 820;
      ctx.save(); ctx.globalAlpha = seg(t, .4, 1.0); ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 4; rr(ctx, px, py, pw, ph + 60, 64); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.2)'; rr(ctx, px + 230, py + 24, 120, 14, 7); ctx.fill(); ctx.restore();
      var n = Math.min(15, Math.max(3, D.published)), ts = 168, gap = 8, gx = px + (pw - (3 * ts + 2 * gap)) / 2, gy = py + 80, cols = [COL.pink, COL.violet, COL.cyan];
      for (var i = 0; i < 15; i++) {
        var r = Math.floor(i / 3), c = i % 3, q = i < n ? seg(t, .8 + i * .1, 1.2 + i * .1, eb) : 0; var x = gx + c * (ts + gap), y = gy + r * (ts + gap);
        ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.fillRect(x, y, ts, ts);
        if (q > 0) { ctx.save(); ctx.translate(x + ts / 2, y + ts / 2); ctx.scale(q, q); var g = ctx.createLinearGradient(-ts / 2, -ts / 2, ts / 2, ts / 2); g.addColorStop(0, cols[i % 3]); g.addColorStop(1, cols[(i + 1) % 3]); ctx.fillStyle = g; ctx.globalAlpha = .85; ctx.fillRect(-ts / 2, -ts / 2, ts, ts); ctx.restore(); }
      }
      grain(ctx); chrome(ctx, false);
    } };
  }

  function S_persona() {
    return { key: 'persona', light: null, share: true, nudge: 'Seu perfil Raphia merece um story', draw: function (ctx, t, T, D) {
      var P = D.persona, light = P.ink === COL.void; this.light = light;
      bgSolid(ctx, P.bg); glow(ctx, 540, 820, 800, light ? '255,255,255' : RGB.pink, light ? .45 : .3);
      eyebrow(ctx, 'SEU PERFIL RAPHIA ' + CFG.year, 300, light, 'center');
      fx(ctx, seg(t, .1, .8), 30, function () { ctx.fillStyle = P.ink; ctx.textAlign = 'center'; F(ctx, '600', 44, FB); ctx.fillText('Seu jeito de criar com a gente tem nome', 540, 380); });
      var p = seg(t, .3, 1.5, eb);
      ctx.save(); ctx.translate(540, 780); ctx.scale(p, p); ctx.rotate(T * .15);
      ctx.fillStyle = P.badge; star(ctx, 0, 0, 14, 320, 280, 0); ctx.fill();
      ctx.strokeStyle = P.bg; ctx.lineWidth = 6; ctx.setLineDash([2, 18]); ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, 250, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.rotate(-T * .15); icon(ctx, P.icn, 0, 0, 300, P.icon); ctx.restore();
      fx(ctx, seg(t, .9, 1.6), 40, function () { ctx.fillStyle = P.ink; ctx.textAlign = 'center'; fit(ctx, P.name, 940, 128, '800'); ctx.fillText(P.name, 540, 1250); });
      fx(ctx, seg(t, 1.3, 2.0), 30, function () { ctx.fillStyle = P.ink; ctx.globalAlpha *= .85; ctx.textAlign = 'center'; F(ctx, '600', 42, FB); para(ctx, P.desc, 540, 1340, 860, 58); });
      fx(ctx, seg(t, 1.7, 2.4), 20, function () {
        F(ctx, '700', 34, FB); var ws = P.tags.map(function (x) { return ctx.measureText(x).width + 64; }), tot = ws.reduce(function (a, b) { return a + b; }, 0) + 24 * (ws.length - 1), x = 540 - tot / 2;
        for (var i = 0; i < P.tags.length; i++) { ctx.strokeStyle = P.ink; ctx.globalAlpha = .9; ctx.lineWidth = 3; rr(ctx, x, 1520, ws[i], 70, 35); ctx.stroke(); ctx.fillStyle = P.ink; ctx.textAlign = 'center'; ctx.fillText(P.tags[i], x + ws[i] / 2, 1567); x += ws[i] + 24; }
      });
      grain(ctx, .07); chrome(ctx, light);
    } };
  }

  /* ---------- CARD FINAL (template estilo Wrapped) ----------
     variacoes: tema claro/escuro, cor do "2026", padrao da moldura
     (depende do formato favorito) e imagens dos posts do cliente   */
  function patternFrame(ctx, kind, x, y, w, h, ink, bg, T) {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.fillStyle = bg; ctx.fillRect(x, y, w, h); ctx.fillStyle = ink; ctx.strokeStyle = ink;
    var i, j;
    if (kind === 'checker') { var s = 60; for (i = 0; i * s < w; i++) for (j = 0; j * s < h; j++) if ((i + j) % 2) ctx.fillRect(x + i * s, y + j * s, s, s); }
    else if (kind === 'stripes') { var sw = 34; for (i = 0; i * sw * 2 < w + h; i++) ctx.fillRect(x + i * sw * 2, y, sw, h); ctx.fillStyle = bg; ctx.fillRect(x + 150, y + 60, w - 210, h - 120); for (i = 0; i * sw * 2 < h; i++) { ctx.fillStyle = ink; ctx.fillRect(x + w - 60, y + i * sw * 2, 60, sw); } }
    else if (kind === 'rings') { var cx = x + w * .78, cy = y + h * .5; ctx.lineWidth = 26; for (i = 1; i < 30; i++) { ctx.beginPath(); ctx.arc(cx, cy, i * 56 + (T * 10 % 56), 0, Math.PI * 2); ctx.stroke(); } }
    else { var d = 92; for (i = 0; i * d < w + d; i++) for (j = 0; j * d < h + d; j++) { ctx.beginPath(); ctx.arc(x + i * d + (j % 2) * d / 2, y + j * d, 26, 0, Math.PI * 2); ctx.fill(); } }
    ctx.restore();
  }
  function cropRect(im, w, h, fx, fy, z) {
    var iw = im.naturalWidth, ih = im.naturalHeight, r = w / h, sw, sh;
    if (iw / ih > r) { sh = ih; sw = sh * r; } else { sw = iw; sh = sw / r; }
    z = Math.max(1, z || 1); sw /= z; sh /= z;
    var cx = (fx == null ? .5 : fx) * iw, cy = (fy == null ? .5 : fy) * ih;
    return { sx: clamp(cx - sw / 2, 0, iw - sw), sy: clamp(cy - sh / 2, 0, ih - sh), sw: sw, sh: sh, iw: iw, ih: ih };
  }
  function okImg(o) { var im = o && (o.img || o); return !!(im && im.complete && im.naturalWidth); }
  function drawCover(ctx, o, x, y, w, h) { var im = o.img || o, c = cropRect(im, w, h, o.fx, o.fy, o.z); ctx.drawImage(im, c.sx, c.sy, c.sw, c.sh, x, y, w, h); }
  /* desfoque compativel com Safari: reduz e amplia */
  function drawBlurred(ctx, o, x, y, w, h) { var t = document.createElement('canvas'); t.width = 18; t.height = Math.round(18 * h / w); drawCover(t.getContext('2d'), o, 0, 0, t.width, t.height); ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(t, x, y, w, h); ctx.restore(); }
  function S_card() {
    return { key: 'card', light: null, share: true, nudge: 'Seu card do ano está pronto. Posta nos stories!', draw: function (ctx, t, T, D) {
      var V = D.card, light = V.light; this.light = light;
      var bg = light ? COL.paper : '#1A1B22', ink = light ? COL.void : '#fff', sub = light ? 'rgba(6,7,13,.6)' : 'rgba(255,255,255,.6)';
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      var a = seg(t, 0, .6);
      // moldura com padrao
      ctx.save(); ctx.globalAlpha = a; patternFrame(ctx, V.pattern, 0, 0, W, 880, light ? COL.void : '#fff', bg, T); ctx.restore();
      // area da imagem
      var hx = 220, hy = 64, hw = 790, hh = 752, p = seg(t, .2, 1.1, eb);
      ctx.save(); ctx.translate(hx + hw / 2, hy + hh / 2); ctx.scale(.85 + .15 * p, .85 + .15 * p); ctx.translate(-(hx + hw / 2), -(hy + hh / 2)); ctx.globalAlpha = seg(t, .2, .7);
      ctx.fillStyle = light ? '#fff' : COL.void; ctx.fillRect(hx - 14, hy - 14, hw + 28, hh + 28);
      var imgs = (D.covers || []).filter(okImg);
      if (imgs.length >= 4) { var cw = (hw - 10) / 2, ch = (hh - 10) / 2; for (var i = 0; i < 4; i++) drawCover(ctx, imgs[i], hx + (i % 2) * (cw + 10), hy + Math.floor(i / 2) * (ch + 10), cw, ch); }
      else if (imgs.length >= 1) drawCover(ctx, imgs[0], hx, hy, hw, hh);
      else {
        var P = D.persona; ctx.fillStyle = P.bg; ctx.fillRect(hx, hy, hw, hh); ctx.save(); ctx.beginPath(); ctx.rect(hx, hy, hw, hh); ctx.clip();
        glow(ctx, hx + hw / 2, hy + hh / 2, 600, P.ink === COL.void ? '255,255,255' : RGB.pink, .4);
        ctx.translate(hx + hw / 2, hy + hh / 2); ctx.rotate(T * .15); ctx.fillStyle = P.badge; star(ctx, 0, 0, 14, 300, 262, 0); ctx.fill(); ctx.rotate(-T * .15); icon(ctx, P.icn, 0, 0, 280, P.icon); ctx.restore();
      }
      ctx.restore();
      // 2026 vertical + rabiscos
      ctx.save(); ctx.globalAlpha = seg(t, .4, 1.0); ctx.translate(196, 860); ctx.rotate(-Math.PI / 2);
      F(ctx, '800', 270, FD); ctx.textAlign = 'left'; ctx.fillStyle = V.accent; ctx.strokeStyle = light ? COL.void : '#fff'; ctx.lineWidth = 6;
      var yr = String(CFG.year); var sz = fit(ctx, yr, 800, 290, '800'); ctx.fillText(yr, 0, 0); ctx.strokeText(yr, 0, 0); ctx.restore();
      var R = rnd(V.seed), sp = seg(t, .6, 1.8);
      ctx.save(); ctx.strokeStyle = light ? COL.void : '#fff'; ctx.lineWidth = 3; ctx.globalAlpha = .9;
      for (var k = 0; k < 7; k++) { ctx.beginPath(); var sx = 10 + R() * 200, sy = 80 + R() * 740; ctx.moveTo(sx, sy); ctx.bezierCurveTo(R() * 400, R() * 880, R() * 400, R() * 880, sx + (R() - .5) * 600 * sp, sy + (R() - .5) * 700 * sp); ctx.stroke(); }
      ctx.restore();
      // listas
      var colX = [90, 560];
      fx(ctx, seg(t, .9, 1.5), 20, function () {
        F(ctx, '600', 30, FB); ctx.fillStyle = sub; ctx.textAlign = 'left'; ctx.fillText('Top formatos', colX[0], 970); ctx.fillText('Top meses', colX[1], 970);
        F(ctx, '700', 46, FB); ctx.fillStyle = ink;
        var ft = D.types.filter(function (x) { return x.count > 0; }).slice(0, 5); for (var i = 0; i < ft.length; i++) ctx.fillText((i + 1) + '  ' + ft[i].label, colX[0], 1036 + i * 62);
        var tm = D.topMonths.slice(0, 5); for (var j = 0; j < tm.length; j++) ctx.fillText((j + 1) + '  ' + MESES[tm[j]], colX[1], 1036 + j * 62);
      });
      fx(ctx, seg(t, 1.2, 1.8), 20, function () {
        F(ctx, '600', 30, FB); ctx.fillStyle = sub; ctx.textAlign = 'left'; ctx.fillText('Conteúdos aprovados', colX[0], 1390); ctx.fillText('Seu perfil', colX[1], 1390);
        ctx.fillStyle = ink; F(ctx, '800', 112, FD); ctx.fillText(fmt(D.approved), colX[0] - 4, 1505);
        F(ctx, '800', 92, FD); var pl = lines(ctx, D.persona.name, 450).slice(0, 2); if (pl.length === 1) F(ctx, '800', 112, FD); for (var q = 0; q < pl.length; q++) { if (ctx.measureText(pl[q]).width > 450) fit(ctx, pl[q], 450, 92, '800'); ctx.fillText(pl[q], colX[1] - 4, (pl.length > 1 ? 1470 : 1505) + q * 92); }
      });
      // rodape
      ctx.save(); drawLogo(ctx, 90, 1770, 56, light); ctx.fillStyle = ink; F(ctx, '800', 34, FB); ctx.textAlign = 'right'; spaced(ctx, CFG.handle.toUpperCase(), 990, 1812, 2, 'right'); ctx.restore();
      grain(ctx, .05);
    } };
  }

  function S_global() {
    return { key: 'global', light: false, share: false, draw: function (ctx, t, T, D) {
      bgAurora(ctx, T, [RGB.violet, RGB.cyan, RGB.pink]);
      // esfera de pontos girando
      var N = 320, Rr = 330 * seg(t, 0, 1.2, eb), cx = 540, cy = 760, a = T * .35, gold = Math.PI * (3 - Math.sqrt(5));
      for (var i = 0; i < N; i++) {
        var y = 1 - (i / (N - 1)) * 2, rad = Math.sqrt(1 - y * y), th = gold * i, x = Math.cos(th) * rad, z = Math.sin(th) * rad;
        var x2 = x * Math.cos(a) + z * Math.sin(a), z2 = -x * Math.sin(a) + z * Math.cos(a), k = (z2 + 1) / 2;
        ctx.fillStyle = 'rgba(' + (y > .2 ? RGB.cyan : y < -.3 ? RGB.pink : RGB.violet) + ',' + (.15 + .85 * k) + ')';
        ctx.beginPath(); ctx.arc(cx + x2 * Rr, cy + y * Rr, 3 + 7 * k, 0, Math.PI * 2); ctx.fill();
      }
      fx(ctx, seg(t, .6, 1.4), 40, function () { var v = fmt(D.allTotal * seg(t, .6, 2.2)); ctx.textAlign = 'center'; ctx.fillStyle = gradText(ctx, 140, 0, 940, 0); fit(ctx, fmt(D.allTotal), 900, 190, '800'); ctx.fillText(v, 540, 1300); });
      fx(ctx, seg(t, 1.1, 1.8), 30, function () { ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; F(ctx, '700', 52, FD); para(ctx, 'conteúdos passaram pelo Aprova Raphia em ' + CFG.year + '.', 540, 1400, 820, 64); });
      fx(ctx, seg(t, 1.8, 2.5), 30, function () { ctx.textAlign = 'center'; ctx.fillStyle = COL.dim; F(ctx, '600', 46, FB); ctx.fillText('Agora é a sua vez.', 540, 1590); });
      grain(ctx); chrome(ctx, false);
    } };
  }

  function S_first() {
    return { key: 'first', light: false, share: false, draw: function (ctx, t, T, D) {
      var im = okImg(D.firstCover) ? D.firstCover : null;
      if (im) {
        ctx.fillStyle = COL.void; ctx.fillRect(0, 0, W, H);
        ctx.save(); ctx.globalAlpha = .75 * seg(t, 0, .8); drawBlurred(ctx, im, -60, -60, W + 120, H + 120); ctx.restore();
        var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(6,7,13,.35)'); g.addColorStop(.6, 'rgba(6,7,13,.55)'); g.addColorStop(1, 'rgba(6,7,13,.92)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        var pz = seg(t, .1, 1.2, eb), zz = (.9 + .1 * pz) * (1 + .03 * seg(t, 1.2, 7, function (q) { return q; }));
        ctx.save(); ctx.translate(540, 760); ctx.scale(zz, zz); ctx.globalAlpha = seg(t, .1, .6); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 80; ctx.shadowOffsetY = 30; ctx.fillStyle = '#000'; ctx.fillRect(-380, -380, 760, 760); ctx.shadowColor = 'transparent'; drawCover(ctx, im, -380, -380, 760, 760); ctx.restore();
      } else {
        bgAurora(ctx, T, [RGB.pink, RGB.cyan, RGB.violet]);
        ctx.save(); ctx.translate(540, 760); var p = seg(t, .1, 1.2, eb); ctx.scale(p, p); ctx.rotate(-.06);
        ctx.fillStyle = '#fff'; rr(ctx, -260, -300, 520, 600, 40); ctx.fill(); ctx.fillStyle = COL.pink; rr(ctx, -260, -300, 520, 150, 40); ctx.fill(); ctx.fillRect(-260, -200, 520, 50);
        ctx.fillStyle = COL.void; F(ctx, '800', 260, FD); ctx.textAlign = 'center'; ctx.fillText(String(D.firstDay), 0, 190);
        ctx.fillStyle = '#fff'; F(ctx, '800', 64, FD); ctx.fillText(MESES[D.firstMonth].toUpperCase().slice(0, 3), 0, -195); ctx.restore();
      }
      fx(ctx, seg(t, .4, 1.1), 30, function () { ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,.85)'; F(ctx, '600', 44, FB); ctx.fillText('Vamos voltar pro começo de tudo', 540, 1340); });
      fx(ctx, seg(t, .8, 1.6), 40, function () { ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; fit(ctx, D.firstLabel, 920, 130, '800'); ctx.fillText(D.firstLabel, 540, 1480); });
      if (D.firstTitle) fx(ctx, seg(t, 1.3, 2.0), 30, function () { ctx.textAlign = 'center'; ctx.fillStyle = COL.dim; F(ctx, '600', 40, FB); var tt = '"' + (D.firstTitle.length > 60 ? D.firstTitle.slice(0, 58) + '...' : D.firstTitle) + '"'; para(ctx, 'Seu primeiro conteúdo do ano foi ' + tt, 540, 1570, 860, 54); });
      grain(ctx); chrome(ctx, false);
    } };
  }

  function S_wall() {
    return { key: 'wall', light: false, share: false, draw: function (ctx, t, T, D) {
      ctx.fillStyle = COL.void; ctx.fillRect(0, 0, W, H);
      var ims = (D.wall || []).filter(okImg), cols = [COL.pink, COL.violet, COL.cyan, COL.vdark], z = 1.9 - .9 * seg(t, 0, 2.6), ts = 190, gp = 14;
      ctx.save(); ctx.translate(540, 900); ctx.scale(z, z); ctx.rotate(-.05);
      var Rn = rnd(5);
      for (var r = -6; r <= 6; r++) for (var c = -4; c <= 4; c++) {
        var x = c * (ts + gp) - ts / 2 + (r % 2 ? (ts + gp) / 2 : 0), y = r * (ts + gp) - ts / 2, idx = Math.abs(r * 9 + c * 5) % 23, d = Math.sqrt(r * r + c * c);
        var a = seg(t, d * .08, .5 + d * .08) * (Rn() * .5 + .5);
        ctx.globalAlpha = a;
        if (ims.length && idx < ims.length * 3 && Rn() < .75) drawCover(ctx, ims[idx % ims.length], x, y, ts, ts);
        else { var g = ctx.createLinearGradient(x, y, x + ts, y + ts); g.addColorStop(0, cols[idx % 4]); g.addColorStop(1, cols[(idx + 1) % 4]); ctx.fillStyle = g; ctx.globalAlpha = a * .55; ctx.fillRect(x, y, ts, ts); }
      }
      ctx.restore();
      var g3 = ctx.createRadialGradient(540, 1250, 50, 540, 1250, 800); g3.addColorStop(0, 'rgba(6,7,13,.92)'); g3.addColorStop(1, 'rgba(6,7,13,.25)'); ctx.fillStyle = g3; ctx.fillRect(0, 0, W, H);
      fx(ctx, seg(t, 1.6, 2.3), 40, function () { ctx.textAlign = 'center'; ctx.fillStyle = gradText(ctx, 160, 0, 920, 0); fit(ctx, fmt(D.total), 800, 230, '800'); ctx.fillText(fmt(D.total), 540, 1260); });
      fx(ctx, seg(t, 2.0, 2.7), 30, function () { ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; F(ctx, '700', 58, FD); para(ctx, 'conteúdos seus ganharam vida em ' + CFG.year + '.', 540, 1360, 820, 70); });
      fx(ctx, seg(t, 2.4, 3.1), 30, function () { ctx.textAlign = 'center'; ctx.fillStyle = COL.dim; F(ctx, '600', 42, FB); ctx.fillText('Cada um aprovado por você.', 540, 1540); });
      grain(ctx); chrome(ctx, false);
    } };
  }

  /* segundo card final (colagem + 4 destaques) */
  function S_card2() {
    return { key: 'card2', light: false, share: true, nudge: 'Mais um card pros stories. Escolhe o seu favorito!', draw: function (ctx, t, T, D) {
      ctx.fillStyle = '#121219'; ctx.fillRect(0, 0, W, H);
      // ondas aurora no topo
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 900); ctx.clip();
      for (var i = 14; i >= 0; i--) { var rr2 = 120 + i * 70, cy = 1050 + Math.sin(T * .6 + i * .4) * 20; ctx.lineWidth = 46; ctx.strokeStyle = i % 3 === 0 ? 'rgba(37,230,200,.55)' : i % 3 === 1 ? 'rgba(124,92,255,.7)' : 'rgba(255,61,138,.5)'; ctx.beginPath(); ctx.ellipse(540 + Math.sin(T * .3 + i) * 30, cy, rr2 * 1.5, rr2, 0, Math.PI, 0); ctx.stroke(); }
      var fade = ctx.createLinearGradient(0, 600, 0, 900); fade.addColorStop(0, 'rgba(18,18,25,0)'); fade.addColorStop(1, '#121219'); ctx.fillStyle = fade; ctx.fillRect(0, 600, W, 300);
      ctx.restore();
      var ims = (D.covers || []).filter(okImg).slice(0, 4), pos = [[300, 300, -.05, 320], [720, 360, .04, 330], [250, 640, .03, 290], [610, 650, -.03, 300]];
      if (!ims.length) {
        var P = D.persona; ctx.save(); ctx.translate(540, 470); var p0 = seg(t, .2, 1.2, eb); ctx.scale(p0, p0); ctx.rotate(T * .15); ctx.fillStyle = P.badge; star(ctx, 0, 0, 14, 300, 262, 0); ctx.fill(); ctx.rotate(-T * .15); icon(ctx, P.icn, 0, 0, 280, P.icon); ctx.restore();
      }
      for (var k = 0; k < ims.length; k++) { var q = pos[k], pk = seg(t, .2 + k * .15, 1 + k * .15, eb); if (!pk) continue; ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(q[2]); ctx.scale(pk, pk); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 40; ctx.fillStyle = '#fff'; ctx.fillRect(-q[3] / 2 - 8, -q[3] / 2 - 8, q[3] + 16, q[3] + 16); ctx.shadowBlur = 0; drawCover(ctx, ims[k], -q[3] / 2, -q[3] / 2, q[3], q[3]); ctx.restore(); }
      var acc = COL.lilac, cells = [
        ['Formato favorito', D.fav.label, 'Top ' + D.engage + ' em engajamento'],
        ['Mês mais intenso', MESES[D.topMonth], fmt(D.months[D.topMonth]) + ' conteúdos'],
        ['Seu perfil', D.persona.name, D.persona.tags[0] + ' e ' + D.persona.tags[1].toLowerCase(), 1],
        ['Aprovados de primeira', Math.round(D.firstTry * 100) + '%', fmt(D.approved) + ' aprovados no ano']
      ];
      for (var c = 0; c < 4; c++) {
        var x = c % 2 ? 560 : 90, y = c < 2 ? 1020 : 1340, pc = seg(t, .9 + c * .15, 1.6 + c * .15);
        fx(ctx, pc, 20, (function (cell, x, y) { return function () {
          ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(255,255,255,.6)'; F(ctx, '600', 32, FB); ctx.fillText(cell[0], x, y);
          ctx.fillStyle = acc; F(ctx, '800', 76, FD); var cl = cell[3] ? lines(ctx, cell[1], 440).slice(0, 2) : [cell[1]]; if (cl.length === 1) fit(ctx, cl[0], 440, 84, '800');
          for (var q = 0; q < cl.length; q++) ctx.fillText(cl[q], x - 2, y + 96 + q * 76);
          ctx.fillStyle = 'rgba(255,255,255,.85)'; F(ctx, '600', 32, FB); ctx.fillText(cell[2], x, y + 156 + (cl.length - 1) * 76);
        }; })(cells[c], x, y));
      }
      ctx.save(); drawLogo(ctx, 90, 1770, 56, false); ctx.fillStyle = acc; F(ctx, '800', 34, FB); ctx.textAlign = 'right'; spaced(ctx, CFG.handle.toUpperCase(), 990, 1812, 2, 'right'); ctx.restore();
      grain(ctx, .05);
    } };
  }

  function S_thanks() {
    return { key: 'thanks', light: false, share: false, final: true, draw: function (ctx, t, T, D) {
      var g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#1a0b2e'); g.addColorStop(1, COL.void); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      glow(ctx, 900, 300, 800, RGB.pink, .35); glow(ctx, 100, 1300, 900, RGB.violet, .4);
      var R = rnd(99), cols = [COL.pink, COL.violet, COL.cyan, '#fff'];
      for (var k = 0; k < 60; k++) { var x = R() * W, sp = 60 + R() * 120, y = ((R() * H + T * sp) % (H + 100)) - 50, rot = T * (R() - .5) * 4; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = cols[k % 4]; ctx.globalAlpha = .7 * seg(t, 0, 1); ctx.fillRect(-9, -4, 18, 8); ctx.restore(); }
      fx(ctx, seg(t, .1, .9), 40, function () { ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; F(ctx, '800', 140, FD); ctx.fillText('Obrigado,', 86, 520); ctx.fillStyle = gradText(ctx, 90, 0, 990, 0); fit(ctx, D.first + '.', 900, 140, '800'); ctx.fillText(D.first + '.', 86, 670); });
      fx(ctx, seg(t, .6, 1.3), 30, function () { ctx.fillStyle = '#fff'; F(ctx, '700', 60, FD); para(ctx, 'por fazer ' + CFG.year + ' acontecer com a gente.', 90, 800, 880, 74); });
      fx(ctx, seg(t, 1.0, 1.7), 30, function () { ctx.fillStyle = COL.dim; F(ctx, '600', 44, FB); para(ctx, (CFG.year + 1) + ' vem aí. Bora fazer ainda maior?', 90, 1010, 880, 60); });
      fx(ctx, seg(t, 1.4, 2.1), 30, function () { ctx.fillStyle = '#fff'; F(ctx, '600', 40, FB); para(ctx, 'Compartilha sua retrospectiva nos stories e marca a ' + CFG.handle + '. A gente adora ver!', 90, 1220, 860, 56); });
      grain(ctx); chrome(ctx, false);
    } };
  }

  /* ============================================================
     CALCULO DOS DADOS
     contents: conteudos do cliente (qualquer periodo)
     all: [{client_id, status, date}] de todos os clientes no ano
     ============================================================ */
  function parseBR(s) { var m = /(\d{2})\/(\d{2})\/(\d{4})\D+(\d{1,2}):(\d{2})/.exec(s || ''); return m ? new Date(+m[3], +m[2] - 1, +m[1], +m[4], +m[5]) : null; }
  var APPROVED = { approved: 1, scheduled: 1, published: 1 };
  function compute(o) {
    var Y = o.year || CFG.year, name = o.name || 'Cliente';
    var cs = (o.contents || []).filter(function (c) { return c.date && String(c.date).slice(0, 4) === String(Y); });
    var D = { name: name, clientId: o.clientId, first: firstName(name), year: Y, total: cs.length, months: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] };
    var byType = { reel: 0, carrossel: 0, post: 0, story: 0 }, approved = 0, published = 0, touches = 0, firstOk = 0, hours = [], resp = [];
    cs.forEach(function (c) {
      var m = parseInt(String(c.date).slice(5, 7), 10) - 1; if (m >= 0 && m < 12) D.months[m]++;
      var ty = byType.hasOwnProperty(c.type) ? c.type : 'post'; byType[ty]++;
      var isOk = !!APPROVED[c.status]; if (isOk) approved++; if (c.status === 'published') published++;
      var h = c.media_history || [], hadAdj = false, prev = c.created_at ? new Date(c.created_at) : null;
      if (c.content_comment === 'Editado pelo cliente') touches++;
      h.forEach(function (e) {
        var act = String(e.action || ''), dt = parseBR(e.date), byMe = !e.by || e.by === name;
        if (/reprovad|altera[cç][aã]o/i.test(act) && !/em edi/i.test(act)) { if (byMe) touches++; hadAdj = true; }
        if (/aprovad/i.test(act) && !/reprovad/i.test(act) && byMe && dt) {
          hours.push(dt.getHours());
          if (prev && dt > prev) { var dh = (dt - prev) / 36e5; if (dh < 24 * 14) resp.push(dh); }
        }
        if (!byMe && dt) prev = dt;
      });
      if (isOk && !hadAdj) firstOk++;
    });
    D.approved = approved; D.published = published; D.touches = touches;
    D.firstTry = approved ? firstOk / approved : 0;
    D.firstTryLine = D.firstTry >= .8 ? 'Sintonia fina entre você e o time.' : D.firstTry >= .5 ? 'Na maioria das vezes, já saiu do jeitinho que você queria.' : 'E cada ajuste deixou o resultado ainda mais a sua cara.';
    var per = 365 / Math.max(1, D.total);
    D.cadence = D.total >= 365 ? 'Mais de um conteúdo por dia. Ritmo de quem não para.' : per <= 1.6 ? 'Praticamente um conteúdo por dia. Ritmo de quem não para.' : per <= 14 ? 'Um conteúdo a cada ' + Math.round(per) + ' dias. Constância que o algoritmo ama.' : 'Cada um pensado com carinho, do roteiro ao post.';
    D.types = Object.keys(byType).map(function (k) { return { key: k, label: TYPES[k].label, many: TYPES[k].many, count: byType[k] }; }).sort(function (a, b) { return b.count - a.count; });
    D.fav = D.types[0];
    D.topMonths = D.months.map(function (v, i) { return [v, i]; }).filter(function (x) { return x[0] > 0; }).sort(function (a, b) { return b[0] - a[0] || a[1] - b[1]; }).map(function (x) { return x[1]; });
    D.topMonth = D.topMonths.length ? D.topMonths[0] : new Date().getMonth();
    D.activeMonths = D.months.filter(function (v) { return v > 0; }).length;
    // tempo de resposta (mediana, mais justa que media)
    resp.sort(function (a, b) { return a - b; }); D.respH = resp.length >= 3 ? resp[Math.floor(resp.length / 2)] : null;
    // horario
    if (hours.length >= 3) {
      var hc = {}; hours.forEach(function (h) { hc[h] = (hc[h] || 0) + 1; }); var best = Object.keys(hc).sort(function (a, b) { return hc[b] - hc[a]; })[0]; D.hour = +best;
      D.hourBucket = D.hour >= 5 && D.hour < 12 ? { key: 'manha', title: 'Time da manhã', line: 'Começa o dia já resolvendo. Energia de quem acorda com tudo.' } : D.hour >= 12 && D.hour < 18 ? { key: 'tarde', title: 'Time da tarde', line: 'Entre uma reunião e outra, você sempre achou um tempinho pra gente.' } : { key: 'noite', title: 'Time da noite', line: 'Quando o mundo desacelera, você aprova. Coruja oficial da Raphia.' };
    }
    // ranking entre clientes
    var all = o.all || [], cnt = {}, ok = {};
    all.forEach(function (r) { if (!r.client_id) return; cnt[r.client_id] = (cnt[r.client_id] || 0) + 1; if (APPROVED[r.status]) ok[r.client_id] = (ok[r.client_id] || 0) + 1; });
    if (o.clientId) { cnt[o.clientId] = D.total; ok[o.clientId] = approved; }
    var ids = Object.keys(cnt).filter(function (k) { return cnt[k] > 0; }), N = Math.max(1, ids.length);
    D.rank = 1 + ids.filter(function (k) { return cnt[k] > D.total; }).length; D.nClients = N;
    var pct = D.rank / N * 100, tiers = [1, 5, 10, 15, 20, 25]; D.topPct = null; for (var i = 0; i < tiers.length; i++) if (pct <= tiers[i]) { D.topPct = tiers[i]; break; }
    if (N < 4 && D.rank > 1) D.topPct = null;
    // engajamento (rotulo sempre elogioso, como combinado)
    var share = function (k) { return cnt[k] ? (ok[k] || 0) / cnt[k] : 0; }, me = D.total ? approved / D.total : 0;
    var eligible = ids.filter(function (k) { return cnt[k] >= 3; }); var er = 1 + eligible.filter(function (k) { return share(k) > me + 1e-9; }).length, ep = er / Math.max(1, eligible.length);
    D.engage = ep <= .05 ? '0,05%' : ep <= .15 ? '0,5%' : ep <= .3 ? '1%' : ep <= .6 ? '2%' : '5%';
    D.engageLine = D.respH != null ? (D.respH < 1 ? 'Em média, você respondeu em menos de uma hora.' : D.respH < 24 ? 'Em média, você respondeu em ' + Math.max(1, Math.round(D.respH)) + 'h. Rapidez que faz diferença.' : 'Sempre de olho, sempre participando de cada entrega.') : 'Sempre de olho, sempre aprovando.';
    // perfil
    var tot = Math.max(1, D.total), reelS = byType.reel / tot, carS = byType.carrossel / tot, adjR = touches / tot, cands = [];
    if (D.respH != null && D.respH <= 12) cands.push(['relampago', 1.2 + (12 - D.respH) / 24]);
    if (reelS >= .35) cands.push(['reels', reelS + .5]);
    if (carS >= .35) cands.push(['carrossel', carS + .5]);
    if (adjR >= .2) cands.push(['curador', 1 + adjR]);
    if (D.firstTry >= .85 && approved >= 5) cands.push(['sintonia', D.firstTry]);
    if (D.activeMonths >= 10) cands.push(['constancia', .6 * D.activeMonths / 12]);
    cands.sort(function (a, b) { return b[1] - a[1]; });
    D.personaKey = o.forcePersona || (cands.length ? cands[0][0] : 'parceria'); D.persona = PERSONAS[D.personaKey];
    // variacao do card final
    var seed = hash(o.clientId || name), pat = { reel: 'rings', carrossel: 'stripes', post: 'checker', story: 'dots' };
    D.card = { light: seed % 2 === 0, pattern: pat[D.fav.key] || 'checker', accent: D.persona.accent === COL.cyan ? '#25E6C8' : D.persona.accent, seed: seed };
    var setg = o.settings || {};
    D.wallUrls = pickCovers(cs, 12);
    D.coverUrls = (setg.covers && setg.covers.length) ? setg.covers : (o.coverUrls || D.wallUrls.slice(0, 4));
    D.library = library(cs);
    D.allTotal = Math.max(all.length, D.total);
    var fc = cs.slice().sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; })[0];
    if (fc) { var dd = String(fc.date); D.firstDay = parseInt(dd.slice(8, 10), 10); D.firstMonth = parseInt(dd.slice(5, 7), 10) - 1; D.firstLabel = D.firstDay + ' de ' + MESES[D.firstMonth].toLowerCase(); D.firstTitle = fc.title || ''; D.firstCoverUrl = setg.first || o.firstCoverUrl || pickCovers([fc], 1)[0] || null; }
    return D;
  }
  function fileImg(f) {
    f = f || {}; var u = null;
    if (f.cover && (/cloudinary/.test(f.cover) || /^data:/.test(f.cover))) u = f.cover;
    else if (f.url && (/cloudinary/.test(f.url) || /^data:/.test(f.url)) && /^image\//.test(f.type || 'image/')) u = f.url;
    else if (f.url && /res\.cloudinary\.com\/.+\/video\/upload\//.test(f.url)) u = f.url.replace('/video/upload/', '/video/upload/so_0/').replace(/\.[^.\/]+$/, '.jpg');
    return u;
  }
  /* todas as imagens do ano do cliente (para o editor do ADM) */
  function library(cs) {
    var out = [], seen = {};
    cs.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).forEach(function (c) { (c.files || []).forEach(function (f) { var u = fileImg(f); if (u && !seen[u]) { seen[u] = 1; out.push({ url: u, title: c.title || '', date: c.date || '' }); } }); });
    return out;
  }
  function pickCovers(cs, max) {
    var out = []; max = max || 4;
    var pri = cs.slice().sort(function (a, b) { return (b.status === 'published') - (a.status === 'published'); });
    for (var i = 0; i < pri.length && out.length < max; i++) {
      var fs = pri[i].files || [], u = null;
      for (var j = 0; j < fs.length && !u; j++) u = fileImg(fs[j]);
      if (u && out.indexOf(u) < 0) out.push(u);
    }
    return out;
  }
  /* transformacao Cloudinary (so se for URL do Cloudinary) */
  function cld(u, tr) { return (u && /res\.cloudinary\.com/.test(u) && u.indexOf('/upload/') > 0) ? u.replace('/upload/', '/upload/' + tr + '/') : u; }
  var IMGC = {};
  function loadImg(u) {
    if (!u) return Promise.resolve(null);
    if (IMGC[u]) return IMGC[u];
    IMGC[u] = new Promise(function (res) {
      var im = new Image(); if (!/^data:/.test(u)) im.crossOrigin = 'anonymous'; var done = false;
      var fin = function (v) { if (!done) { done = true; res(v); } };
      im.onload = function () { try { var c = document.createElement('canvas'); c.width = c.height = 2; var x = c.getContext('2d'); x.drawImage(im, 0, 0, 2, 2); x.getImageData(0, 0, 1, 1); fin(im); } catch (e) { fin(null); } }; // so aceita se nao "sujar" o canvas (CORS ok)
      im.onerror = function () { fin(null); }; setTimeout(function () { fin(null); }, 8000); im.src = u;
    });
    return IMGC[u];
  }
  function toSel(x) { return typeof x === 'string' ? { url: x, fx: .5, fy: .5, z: 1 } : x; }
  function loadCovers(list, tr) {
    return Promise.all((list || []).map(function (x) { var o = toSel(x); return loadImg(cld(o.url, tr || 'c_limit,w_900,q_auto')).then(function (im) { return im ? { img: im, url: o.url, fx: o.fx, fy: o.fy, z: o.z } : null; }); }))
      .then(function (a) { return a.filter(Boolean); });
  }
  function buildSlides(D) {
    var s = [S_intro()];
    if (D.allTotal > D.total) s.push(S_global());
    if (D.firstLabel) s.push(S_first());
    s.push(S_total());
    if (D.total >= 6) s.push(S_wall());
    if (D.topPct || D.rank <= 3) s.push(S_rank());
    s.push(S_format());
    if (D.approved > 0) s.push(S_approved());
    s.push(S_engage());
    if (D.activeMonths >= 2) s.push(S_month());
    if (D.hourBucket) s.push(S_hour());
    s.push(S_touches());
    if (D.published > 0) s.push(S_published());
    s.push(S_persona(), S_card(), S_card2(), S_thanks());
    return s;
  }

  /* ============================================================
     PLAYER (estilo stories)
     ============================================================ */
  var st = { slides: [], i: 0, t0: 0, paused: false, pausedT: 0, raf: 0, D: null, files: {}, built: false };
  var el = {};
  var SVG_SHARE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>';
  var SVG_DL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';
  function build() {
    if (st.built) return; st.built = true;
    var ov = document.createElement('div'); ov.className = 'rt-ov'; ov.id = 'rt-ov';
    ov.innerHTML = '<div class="rt-stage" id="rt-stage"><canvas id="rt-cv"></canvas><div class="rt-bars" id="rt-bars"></div>' +
      '<div class="rt-tap rt-tap-l" id="rt-tl"></div><div class="rt-tap rt-tap-r" id="rt-tr"></div>' +
      '<button class="rt-x" id="rt-x" aria-label="Fechar">&times;</button><div class="rt-hint" id="rt-hint">Pausado</div>' +
      '<div class="rt-cta" id="rt-cta"><div class="rt-nudge" id="rt-nudge"></div><div class="rt-row"><button class="rt-btn rt-share" id="rt-share">' + SVG_SHARE + '<span>Compartilhar nos Stories</span></button><button class="rt-btn rt-save" id="rt-save" aria-label="Salvar imagem">' + SVG_DL + '</button></div></div>' +
      '<div class="rt-loading" id="rt-load"><div class="rt-spin"></div><div>Preparando sua retrospectiva...</div></div></div>';
    document.body.appendChild(ov);
    var sh = document.createElement('div'); sh.className = 'rt-sheet'; sh.id = 'rt-sheet';
    sh.innerHTML = '<h4>Sua imagem está pronta</h4><img id="rt-sheet-img" alt="Retrospectiva"/><p>No celular, <b>toque e segure na imagem</b> e escolha <b>Salvar</b>. Depois é só postar nos stories e marcar a <b>' + CFG.handle + '</b>.</p><div class="rt-row"><a class="rt-btn rt-dl" id="rt-dl" download="retrospectiva-raphia.png">' + SVG_DL + '<span>Baixar imagem</span></a><button class="rt-btn rt-close2" id="rt-close2">Voltar</button></div>';
    document.body.appendChild(sh);
    ['stage', 'cv', 'bars', 'tl', 'tr', 'x', 'hint', 'cta', 'nudge', 'share', 'save', 'load', 'sheet', 'sheet-img', 'dl', 'close2'].forEach(function (k) { el[k] = document.getElementById('rt-' + k); });
    el.ov = ov; el.ctx = el.cv.getContext('2d');
    el.x.onclick = close;
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    el.close2.onclick = function () { el.sheet.classList.remove('open'); resume(); };
    el.share.onclick = function (e) { e.stopPropagation(); shareCurrent(); };
    el.save.onclick = function (e) { e.stopPropagation(); saveCurrent(); };
    tapZone(el.tl, -1); tapZone(el.tr, 1);
    window.addEventListener('resize', layout);
    document.addEventListener('keydown', function (e) { if (!el.ov.classList.contains('open')) return; if (e.key === 'ArrowRight' || e.key === ' ') go(st.i + 1); else if (e.key === 'ArrowLeft') go(st.i - 1); else if (e.key === 'Escape') close(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); else if (!el.sheet.classList.contains('open')) resume(); });
  }
  function tapZone(z, dir) {
    var down = 0, held = false, tm = null;
    z.addEventListener('pointerdown', function (e) { e.preventDefault(); down = Date.now(); held = false; tm = setTimeout(function () { held = true; pause(true); }, 220); });
    var up = function () { clearTimeout(tm); if (!down) return; down = 0; if (held) { resume(); } else go(st.i + dir); };
    z.addEventListener('pointerup', up); z.addEventListener('pointerleave', function () { clearTimeout(tm); if (held) { held = false; down = 0; resume(); } });
    z.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }
  function layout() {
    if (!el.stage) return;
    var vv = window.visualViewport, vw = vv ? vv.width : innerWidth, vh = vv ? vv.height : innerHeight;
    var mobile = vw < 600, s = mobile ? Math.min(vw / W, vh / H) : Math.min(420 / W, (vh - 48) / H);
    if (mobile && vw / vh < W / H + .02) s = vw / W;
    var cw = Math.round(W * s), ch = Math.round(H * s), dpr = Math.min(window.devicePixelRatio || 1, 2);
    el.stage.style.width = cw + 'px'; el.stage.style.height = ch + 'px';
    el.cv.width = Math.round(cw * dpr); el.cv.height = Math.round(ch * dpr);
    el.scale = cw * dpr / W; el.ctx._rtPat = null;
  }
  function bars() { el.bars.innerHTML = st.slides.map(function () { return '<div class="rt-bar"><i></i></div>'; }).join(''); }
  function now() { return performance.now(); }
  function go(i) {
    if (i < 0) i = 0; if (i >= st.slides.length) { return; }
    st.i = i; st.t0 = now(); st.paused = false; el.hint.classList.remove('on');
    var sl = st.slides[i];
    el.cta.classList.toggle('on', !!sl.share || !!sl.final);
    if (sl.final) { el.nudge.textContent = 'Seu card do ano está esperando por você'; el.share.querySelector('span').textContent = 'Compartilhar meu card'; }
    else if (sl.share) { el.nudge.textContent = sl.nudge || 'Esse merece ir pros seus stories'; el.share.querySelector('span').textContent = 'Compartilhar nos Stories'; }
    if (sl.share) prepFile(sl); if (sl.final) prepFile(cardSlide());
  }
  function cardSlide() { for (var i = 0; i < st.slides.length; i++) if (st.slides[i].key === 'card') return st.slides[i]; return st.slides[st.slides.length - 1]; }
  function pause(hint) { if (st.paused) return; st.paused = true; st.pausedT = now(); if (hint) el.hint.classList.add('on'); }
  function resume() { if (!st.paused) return; st.t0 += now() - st.pausedT; st.paused = false; el.hint.classList.remove('on'); }
  function frame() {
    st.raf = requestAnimationFrame(frame);
    var sl = st.slides[st.i]; if (!sl) return;
    var tn = st.paused ? st.pausedT : now(), t = (tn - st.t0) / 1000, T = tn / 1000;
    var ctx = el.ctx; ctx.setTransform(el.scale, 0, 0, el.scale, 0, 0); ctx.globalAlpha = 1; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.shadowBlur = 0;
    sl.draw(ctx, t, T, st.D);
    el.stage.classList.toggle('light', !!sl.light);
    var bs = el.bars.children;
    for (var i = 0; i < bs.length; i++) bs[i].firstChild.style.width = (i < st.i ? 100 : i > st.i ? 0 : clamp(t * 1000 / CFG.slideMs, 0, 1) * 100) + '%';
    if (!st.paused && t * 1000 >= CFG.slideMs && st.i < st.slides.length - 1) go(st.i + 1);
  }
  function renderPNG(sl) {
    var c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d'); x.textAlign = 'left';
    sl.draw(x, 30, 4.2, st.D);
    return new Promise(function (res) { c.toBlob(function (b) { res(b); }, 'image/png'); });
  }
  function prepFile(sl) {
    if (st.files[sl.key]) return;
    st.files[sl.key] = 'pending';
    setTimeout(function () { renderPNG(sl).then(function (b) { try { st.files[sl.key] = { blob: b, file: new File([b], 'retrospectiva-raphia-' + CFG.year + '-' + sl.key + '.png', { type: 'image/png' }) }; } catch (e) { st.files[sl.key] = { blob: b }; } }).catch(function () { delete st.files[sl.key]; }); }, 350);
  }
  function targetSlide() { var sl = st.slides[st.i]; return sl.final ? cardSlide() : sl; }
  function shareCurrent() {
    var sl = targetSlide(), f = st.files[sl.key];
    pause();
    var text = 'Minha Retrospectiva ' + CFG.year + ' com a ' + CFG.brand + ' ' + CFG.handle;
    var doShare = function (obj) {
      if (obj && obj.file && navigator.canShare && navigator.canShare({ files: [obj.file] })) {
        navigator.share({ files: [obj.file], title: 'Retrospectiva ' + CFG.year, text: text }).then(function () { resume(); }).catch(function (e) { if (e && e.name === 'AbortError') resume(); else showSheet(obj.blob); });
      } else showSheet(obj && obj.blob);
    };
    if (f && f !== 'pending') doShare(f);
    else renderPNG(sl).then(function (b) { var o = { blob: b }; try { o.file = new File([b], 'retrospectiva-raphia-' + sl.key + '.png', { type: 'image/png' }); } catch (e) { } st.files[sl.key] = o; doShare(o); });
  }
  function saveCurrent() { var sl = targetSlide(), f = st.files[sl.key]; pause(); if (f && f !== 'pending') showSheet(f.blob); else renderPNG(sl).then(showSheet); }
  function showSheet(blob) {
    if (!blob) { resume(); return; }
    var url = URL.createObjectURL(blob); el['sheet-img'].src = url; el.dl.href = url; el.dl.download = 'retrospectiva-raphia-' + CFG.year + '.png';
    el.sheet.classList.add('open');
  }
  function open(D) {
    try { localStorage.setItem('rt_seen_' + CFG.year + '_' + (D.clientId || D.name), '1'); } catch (e) { }
    build(); loadLogos(); st.D = D; st.slides = buildSlides(D); st.files = {};
    el.ov.classList.add('open'); document.body.style.overflow = 'hidden'; layout(); bars();
    el.load.style.display = 'flex';
    Promise.all([fonts(), prepImages(D)]).then(function () {
      el.load.style.display = 'none'; go(0); cancelAnimationFrame(st.raf); frame();
    });
  }
  function prepImages(D) {
    return Promise.all([
      loadCovers(D.coverUrls).then(function (a) { D.covers = a; }),
      loadCovers(D.wallUrls, 'c_fill,w_400,h_400,q_auto').then(function (a) { D.wall = a; }),
      loadCovers(D.firstCoverUrl ? [D.firstCoverUrl] : [], 'c_limit,w_1080,q_auto').then(function (a) { D.firstCover = a[0] || null; })
    ]);
  }
  function close() { el.ov.classList.remove('open'); el.sheet.classList.remove('open'); cancelAnimationFrame(st.raf); document.body.style.overflow = ''; }
  function fonts() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var list = ['800 100px "Bricolage Grotesque"', '700 100px "Bricolage Grotesque"', '600 40px "Hanken Grotesk"', '700 40px "Hanken Grotesk"', '800 40px "Hanken Grotesk"', '700 30px "JetBrains Mono"'];
    return Promise.race([Promise.all(list.map(function (f) { return document.fonts.load(f).catch(function () { }); })), new Promise(function (r) { setTimeout(r, 3000); })]);
  }

  /* ============================================================
     INTEGRACAO COM O APROVA (Supabase)
     ============================================================ */
  function fetchAll(qs) {
    var out = [], page = 1000;
    function next(off) { return sbGet('contents', qs + '&limit=' + page + '&offset=' + off).then(function (r) { r = r || []; out = out.concat(r); return r.length === page ? next(off + page) : out; }); }
    return next(0);
  }
  function range() { return 'date=gte.' + CFG.year + '-01-01&date=lte.' + CFG.year + '-12-31'; }
  CFG.loader = function (cid) {
    return Promise.all([
      fetchAll('client_id=eq.' + cid + '&' + range() + '&select=id,title,type,date,status,content_status,content_comment,media_history,created_at,files'),
      fetchAll(range() + '&select=client_id,status')
    ]).then(function (r) { return { contents: r[0], all: r[1] }; });
  };
  /* ---- escolhas do ADM (tabela retro_settings, com reserva no navegador) ---- */
  function lsKey(cid) { return 'rt_set_' + CFG.year + '_' + cid; }
  function localGet(cid) { try { return JSON.parse(localStorage.getItem(lsKey(cid)) || 'null'); } catch (e) { return null; } }
  function localSet(cid, v) { try { if (v) localStorage.setItem(lsKey(cid), JSON.stringify(v)); else localStorage.removeItem(lsKey(cid)); } catch (e) { } }
  function hasSB() { return typeof sbGet === 'function' && typeof sbFetch === 'function'; }
  function getSettings(cid) {
    if (!hasSB()) return Promise.resolve(localGet(cid));
    return sbGet('retro_settings', 'client_id=eq.' + cid + '&year=eq.' + CFG.year).then(function (r) { return r && r[0] ? { covers: r[0].covers || [], first: r[0].first_cover || null } : localGet(cid); }).catch(function () { return localGet(cid); });
  }
  function saveSettings(cid, v) {
    localSet(cid, v);
    if (!hasSB()) return Promise.resolve('local');
    var body = { client_id: String(cid), year: CFG.year, covers: v ? v.covers : [], first_cover: v ? v.first : null, updated_at: new Date().toISOString() };
    return sbFetch('/retro_settings?on_conflict=client_id,year', { method: 'POST', prefer: 'resolution=merge-duplicates,return=representation', body: JSON.stringify(body) }).then(function () { return 'db'; }).catch(function (e) { console.warn('retro_settings', e); return 'local'; });
  }
  function listSettings() {
    var loc = {}; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k.indexOf('rt_set_' + CFG.year + '_') === 0) loc[k.slice(('rt_set_' + CFG.year + '_').length)] = 1; } } catch (e) { }
    if (!hasSB()) return Promise.resolve(loc);
    return sbGet('retro_settings', 'year=eq.' + CFG.year + '&select=client_id').then(function (r) { (r || []).forEach(function (x) { loc[x.client_id] = 1; }); return loc; }).catch(function () { return loc; });
  }
  function loadClientData(cid, name) {
    return Promise.all([CFG.loader(cid), getSettings(cid)]).then(function (r) { return compute({ name: name, clientId: cid, contents: r[0].contents, all: r[0].all, settings: r[1] || null }); });
  }
  function openForClient(clientId, name) {
    build(); el.ov.classList.add('open'); layout(); el.load.style.display = 'flex'; document.body.style.overflow = 'hidden';
    loadClientData(clientId, name).then(function (D) {
      if (!D.total) { close(); if (typeof showToast === 'function') showToast('Ainda não há conteúdos de ' + CFG.year + ' para gerar a retrospectiva.', 'info'); return; }
      open(D);
    }).catch(function (e) { console.error(e); close(); if (typeof showToast === 'function') showToast('Não foi possível carregar a retrospectiva.', 'error'); });
  }

  /* ============================================================
     ADM: lista de retrospectivas + editor de fotos
     ============================================================ */
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function toast(msg, kind) { if (typeof showToast === 'function') showToast(msg, kind || 'success'); else { var d = document.createElement('div'); d.className = 'rt-toast'; d.textContent = msg; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2600); } }
  CFG.listClients = function () {
    var cl = (typeof ST !== 'undefined' && ST.clients && ST.clients.length) ? Promise.resolve(ST.clients) : sbGet('clients', 'order=name.asc&select=id,name');
    return Promise.all([cl, fetchAll(range() + '&select=client_id')]).then(function (r) {
      var cnt = {}; r[1].forEach(function (x) { cnt[x.client_id] = (cnt[x.client_id] || 0) + 1; });
      return r[0].map(function (c) { return { id: c.id, name: c.name, count: cnt[c.id] || 0 }; });
    });
  };
  var AD = { list: [], q: '' };
  function adminInit(rootId) {
    var root = document.getElementById(rootId || 'rt-admin'); if (!root) return;
    AD.root = root;
    root.innerHTML = '<div class="rt-ad-top"><input class="rt-ad-q" id="rt-ad-q" placeholder="Buscar cliente..."/><div class="rt-ad-info">Os clientes veem o banner da retrospectiva entre ' + CFG.showFrom.split('-').reverse().join('/') + ' e ' + CFG.showUntil.split('-').reverse().join('/') + '.</div></div><div class="rt-ad-grid" id="rt-ad-grid"><div class="rt-ad-empty">Carregando clientes...</div></div>';
    document.getElementById('rt-ad-q').oninput = function () { AD.q = this.value.toLowerCase(); adminRender(); };
    Promise.all([CFG.listClients(), listSettings()]).then(function (r) {
      AD.list = r[0].map(function (c) { c.custom = !!r[1][c.id]; return c; }).sort(function (a, b) { return b.count - a.count || String(a.name).localeCompare(b.name); });
      adminRender();
    }).catch(function (e) { console.error(e); document.getElementById('rt-ad-grid').innerHTML = '<div class="rt-ad-empty">Não foi possível carregar os clientes.</div>'; });
  }
  function adminRender() {
    var g = document.getElementById('rt-ad-grid'); if (!g) return;
    var l = AD.list.filter(function (c) { return !AD.q || String(c.name).toLowerCase().indexOf(AD.q) >= 0; });
    if (!l.length) { g.innerHTML = '<div class="rt-ad-empty">Nenhum cliente encontrado.</div>'; return; }
    g.innerHTML = l.map(function (c, i) {
      var off = !c.count;
      return '<div class="rt-ad-card' + (off ? ' off' : '') + '"><div class="rt-ad-rank">' + (off ? '-' : (i + 1)) + '</div><div class="rt-ad-main"><b>' + esc(c.name) + '</b><span>' + (off ? 'Sem conteúdos em ' + CFG.year : c.count + ' conteúdos em ' + CFG.year) + '</span>' +
        (off ? '' : '<em class="' + (c.custom ? 'on' : '') + '">' + (c.custom ? 'Fotos escolhidas' : 'Fotos automáticas') + '</em>') + '</div>' +
        (off ? '' : '<div class="rt-ad-acts"><button class="rt-ad-btn" data-act="photos" data-id="' + esc(c.id) + '">Fotos</button><button class="rt-ad-btn pri" data-act="view" data-id="' + esc(c.id) + '">Ver</button></div>') + '</div>';
    }).join('');
    g.querySelectorAll('.rt-ad-btn').forEach(function (b) {
      b.onclick = function () { var c = AD.list.filter(function (x) { return String(x.id) === b.getAttribute('data-id'); })[0]; if (!c) return; if (b.getAttribute('data-act') === 'view') openForClient(c.id, c.name); else openEditor(c.id, c.name); };
    });
  }

  /* ---------- editor de fotos ---------- */
  var ED = null, edEl = {};
  var SLOTS = [{ k: 'c0', l: 'Foto 1' }, { k: 'c1', l: 'Foto 2' }, { k: 'c2', l: 'Foto 3' }, { k: 'c3', l: 'Foto 4' }, { k: 'first', l: 'Capa do começo' }];
  function buildEditor() {
    if (edEl.ov) return;
    var ov = document.createElement('div'); ov.className = 'rt-ed'; ov.id = 'rt-ed';
    ov.innerHTML = '<div class="rt-ed-box"><div class="rt-ed-hd"><div><div class="rt-ed-eb">Retrospectiva ' + CFG.year + ' · fotos e enquadramento</div><h3 id="rt-ed-name"></h3></div><button class="rt-ed-x" id="rt-ed-x">&times;</button></div>' +
      '<div class="rt-ed-body"><div class="rt-ed-left">' +
      '<div class="rt-ed-label">1. Escolha o espaço <small>As fotos 1 a 4 vão nos cards finais. A capa aparece no slide "Vamos voltar pro começo de tudo".</small></div><div class="rt-slots" id="rt-slots"></div>' +
      '<div class="rt-ed-frame"><div class="rt-ed-fwrap"><canvas id="rt-ed-cv" width="640" height="640"></canvas><div class="rt-ed-empty" id="rt-ed-fempty">Escolha uma foto da galeria abaixo</div></div>' +
      '<div class="rt-ed-tools"><div class="rt-ed-hint">Arraste a foto para ajustar a posição</div><label>Zoom <input type="range" id="rt-ed-zoom" min="1" max="3" step="0.01" value="1"></label><div class="rt-ed-tb"><button class="rt-ad-btn" id="rt-ed-center">Centralizar</button><button class="rt-ad-btn" id="rt-ed-rm">Remover foto</button></div></div></div>' +
      '<div class="rt-ed-label">2. Escolha a foto <small id="rt-ed-libn"></small></div><div class="rt-lib" id="rt-lib"></div>' +
      '</div><div class="rt-ed-right"><div class="rt-ed-label">Prévia</div><div class="rt-prev"><canvas id="rt-pv1"></canvas><canvas id="rt-pv2"></canvas><canvas id="rt-pv3"></canvas></div></div></div>' +
      '<div class="rt-ed-ft"><button class="rt-ad-btn" id="rt-ed-reset">Voltar ao automático</button><span style="flex:1"></span><button class="rt-ad-btn" id="rt-ed-view">Ver retrospectiva</button><button class="rt-ad-btn pri" id="rt-ed-save">Salvar escolhas</button></div></div>';
    document.body.appendChild(ov);
    ['name', 'x', 'cv', 'fempty', 'zoom', 'center', 'rm', 'libn', 'reset', 'view', 'save'].forEach(function (k) { edEl[k] = document.getElementById('rt-ed-' + k); });
    edEl.ov = ov; edEl.slots = document.getElementById('rt-slots'); edEl.lib = document.getElementById('rt-lib'); edEl.pv = [document.getElementById('rt-pv1'), document.getElementById('rt-pv2'), document.getElementById('rt-pv3')];
    edEl.pv.forEach(function (c) { c.width = 432; c.height = 768; });
    edEl.x.onclick = function () { ov.classList.remove('open'); };
    edEl.zoom.oninput = function () { var o = cur(); if (!o) return; o.z = +this.value; fixFocus(o); drawFrame(); schedulePreview(); };
    edEl.center.onclick = function () { var o = cur(); if (!o) return; o.fx = .5; o.fy = .5; o.z = 1; edEl.zoom.value = 1; drawFrame(); schedulePreview(); };
    edEl.rm.onclick = function () { setCur(null); };
    edEl.reset.onclick = function () { if (!ED) return; autoSel(); ED.dirty = true; renderSlots(); drawFrame(); schedulePreview(); toast('Fotos automáticas restauradas. Clique em Salvar para confirmar.', 'info'); };
    edEl.view.onclick = function () { if (!ED) return; var D = ED.D; applySel(D); ov.classList.remove('open'); open(D); };
    edEl.save.onclick = saveEditor;
    // arrastar para posicionar
    var drag = null;
    edEl.cv.addEventListener('pointerdown', function (e) { var o = cur(); if (!o || !o.img) return; drag = { x: e.clientX, y: e.clientY }; edEl.cv.setPointerCapture(e.pointerId); });
    edEl.cv.addEventListener('pointermove', function (e) {
      if (!drag) return; var o = cur(); var cw = edEl.cv.getBoundingClientRect().width, c = cropRect(o.img, 1, 1, o.fx, o.fy, o.z);
      o.fx = (c.sx + c.sw / 2 - (e.clientX - drag.x) / cw * c.sw) / c.iw; o.fy = (c.sy + c.sh / 2 - (e.clientY - drag.y) / cw * c.sh) / c.ih;
      fixFocus(o); drag = { x: e.clientX, y: e.clientY }; drawFrame(); schedulePreview();
    });
    var end = function () { drag = null; }; edEl.cv.addEventListener('pointerup', end); edEl.cv.addEventListener('pointercancel', end);
    edEl.cv.addEventListener('wheel', function (e) { var o = cur(); if (!o) return; e.preventDefault(); o.z = clamp((o.z || 1) * (e.deltaY < 0 ? 1.06 : 1 / 1.06), 1, 3); edEl.zoom.value = o.z; fixFocus(o); drawFrame(); schedulePreview(); }, { passive: false });
  }
  function fixFocus(o) { if (!o || !o.img) return; var c = cropRect(o.img, 1, 1, o.fx, o.fy, o.z); o.fx = (c.sx + c.sw / 2) / c.iw; o.fy = (c.sy + c.sh / 2) / c.ih; }
  function cur() { return ED ? ED.sel[ED.active] : null; }
  function setCur(o) { ED.sel[ED.active] = o; ED.dirty = true; renderSlots(); drawFrame(); schedulePreview(); }
  function autoSel() { var D = ED.D; ['c0', 'c1', 'c2', 'c3'].forEach(function (k, i) { ED.sel[k] = D.wallUrls[i] ? toSel(D.wallUrls[i]) : null; }); var f = D._autoFirst; ED.sel.first = f ? toSel(f) : null; ED.custom = false; hydrate(); }
  function hydrate() { Object.keys(ED.sel).forEach(function (k) { var o = ED.sel[k]; if (o && !o.img) loadImg(cld(o.url, 'c_limit,w_900,q_auto')).then(function (im) { if (ED && ED.sel[k] === o) { o.img = im; if (!im) ED.sel[k] = null; renderSlots(); if (ED.active === k) drawFrame(); schedulePreview(); } }); }); }
  function openEditor(cid, name) {
    buildEditor(); loadLogos(); edEl.ov.classList.add('open'); edEl.name.textContent = name;
    edEl.lib.innerHTML = '<div class="rt-ad-empty">Carregando fotos...</div>'; edEl.slots.innerHTML = '';
    ED = { cid: cid, name: name, sel: {}, active: 'c0', dirty: false };
    Promise.all([CFG.loader(cid), getSettings(cid), fonts()]).then(function (r) {
      var D = compute({ name: name, clientId: cid, contents: r[0].contents, all: r[0].all, settings: null });
      D._autoFirst = D.firstCoverUrl; ED.D = D;
      var sv = r[1];
      if (sv && ((sv.covers && sv.covers.length) || sv.first)) { ['c0', 'c1', 'c2', 'c3'].forEach(function (k, i) { ED.sel[k] = sv.covers && sv.covers[i] ? toSel(JSON.parse(JSON.stringify(sv.covers[i]))) : null; }); ED.sel.first = sv.first ? toSel(JSON.parse(JSON.stringify(sv.first))) : (D._autoFirst ? toSel(D._autoFirst) : null); ED.custom = true; hydrate(); }
      else autoSel();
      // carrega as imagens dos slides de preview
      return prepImages(D).then(function () { renderLib(); renderSlots(); drawFrame(); schedulePreview(); });
    }).catch(function (e) { console.error(e); edEl.lib.innerHTML = '<div class="rt-ad-empty">Não foi possível carregar as fotos.</div>'; });
  }
  function renderSlots() {
    if (!ED) return;
    edEl.slots.innerHTML = SLOTS.map(function (s) { var o = ED.sel[s.k]; var th = o ? cld(o.url, 'c_fill,w_160,h_160,q_auto') : ''; return '<button class="rt-slot' + (ED.active === s.k ? ' on' : '') + (s.k === 'first' ? ' first' : '') + '" data-k="' + s.k + '">' + (th ? '<img src="' + esc(th) + '" alt=""/>' : '<span>+</span>') + '<i>' + s.l + '</i></button>'; }).join('');
    edEl.slots.querySelectorAll('.rt-slot').forEach(function (b) { b.onclick = function () { ED.active = b.getAttribute('data-k'); renderSlots(); drawFrame(); markLib(); }; });
    markLib();
  }
  function renderLib() {
    var L = ED.D.library || [];
    edEl.libn.textContent = L.length ? L.length + ' fotos do cliente em ' + CFG.year : '';
    if (!L.length) { edEl.lib.innerHTML = '<div class="rt-ad-empty">Esse cliente ainda não tem fotos ou capas no Cloudinary em ' + CFG.year + '.</div>'; return; }
    edEl.lib.innerHTML = L.map(function (x, i) { return '<button class="rt-li" data-i="' + i + '" title="' + esc(x.title) + '"><img loading="lazy" src="' + esc(cld(x.url, 'c_fill,w_240,h_240,q_auto')) + '" alt=""/><b></b></button>'; }).join('');
    edEl.lib.querySelectorAll('.rt-li').forEach(function (b) { b.onclick = function () { var x = L[+b.getAttribute('data-i')]; var o = { url: x.url, fx: .5, fy: .5, z: 1 }; edEl.zoom.value = 1; setCur(o); hydrate(); }; });
  }
  function markLib() {
    if (!ED || !ED.D) return; var L = ED.D.library || [], o = cur();
    edEl.lib.querySelectorAll('.rt-li').forEach(function (b) {
      var u = L[+b.getAttribute('data-i')].url, used = []; SLOTS.forEach(function (s, i) { if (ED.sel[s.k] && ED.sel[s.k].url === u) used.push(s.k === 'first' ? 'C' : String(i + 1)); });
      b.classList.toggle('on', !!(o && o.url === u)); b.querySelector('b').textContent = used.join(' ');
    });
  }
  function drawFrame() {
    if (!ED) return; var o = cur(), c = edEl.cv, x = c.getContext('2d');
    x.fillStyle = '#0B0D16'; x.fillRect(0, 0, c.width, c.height);
    edEl.fempty.style.display = o ? 'none' : 'flex';
    if (o) edEl.zoom.value = o.z || 1;
    if (o && o.img) { drawCover(x, o, 0, 0, c.width, c.height); x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 1; for (var i = 1; i < 3; i++) { x.beginPath(); x.moveTo(c.width * i / 3, 0); x.lineTo(c.width * i / 3, c.height); x.stroke(); x.beginPath(); x.moveTo(0, c.height * i / 3); x.lineTo(c.width, c.height * i / 3); x.stroke(); } }
    else if (o) { x.fillStyle = '#9A9DBE'; x.font = '600 22px "Hanken Grotesk"'; x.textAlign = 'center'; x.fillText('Carregando...', c.width / 2, c.height / 2); }
  }
  function applySel(D) {
    var cov = ['c0', 'c1', 'c2', 'c3'].map(function (k) { return ED.sel[k]; }).filter(function (o) { return o && o.img; });
    D.covers = cov; D.coverUrls = cov.map(function (o) { return { url: o.url, fx: o.fx, fy: o.fy, z: o.z }; });
    var f = ED.sel.first; D.firstCover = f && f.img ? f : null; D.firstCoverUrl = f ? { url: f.url, fx: f.fx, fy: f.fy, z: f.z } : null;
  }
  var pvRaf = 0;
  function schedulePreview() { if (pvRaf) return; pvRaf = requestAnimationFrame(function () { pvRaf = 0; drawPreview(); }); }
  function drawPreview() {
    if (!ED || !ED.D) return; var D = ED.D; applySel(D);
    [S_card(), S_card2(), S_first()].forEach(function (sl, i) { var c = edEl.pv[i], x = c.getContext('2d'); x.setTransform(c.width / W, 0, 0, c.width / W, 0, 0); x.textAlign = 'left'; x.globalAlpha = 1; x._rtPat = null; try { sl.draw(x, 30, 4.2, D); } catch (e) { console.error(e); } });
  }
  function saveEditor() {
    if (!ED) return;
    var pack = function (o) { return o ? { url: o.url, fx: +(o.fx == null ? .5 : o.fx).toFixed(4), fy: +(o.fy == null ? .5 : o.fy).toFixed(4), z: +(o.z || 1).toFixed(3) } : null; };
    var v = { covers: ['c0', 'c1', 'c2', 'c3'].map(function (k) { return pack(ED.sel[k]); }).filter(Boolean), first: pack(ED.sel.first) };
    edEl.save.disabled = true;
    saveSettings(ED.cid, v).then(function (where) {
      edEl.save.disabled = false; ED.dirty = false;
      if (where === 'db') toast('Fotos da retrospectiva salvas!', 'success');
      else toast(hasSB() ? 'Salvo só neste navegador. Crie a tabela retro_settings no Supabase para valer para o cliente.' : 'Fotos salvas (demonstração).', hasSB() ? 'error' : 'success');
      var c = AD.list.filter(function (x) { return x.id === ED.cid; })[0]; if (c) { c.custom = true; adminRender(); }
    });
  }

  function inWindow() { var d = new Date().toISOString().slice(0, 10); return d >= CFG.showFrom && d <= CFG.showUntil; }
  function initBanner() {
    var b = document.getElementById('rt-banner'); if (!b) return;
    b.classList.remove('show');
    if (!inWindow() || typeof ST === 'undefined' || !ST.user || !ST.user.id) return;
    var uid = ST.user.id;
    sbGet('contents', 'client_id=eq.' + uid + '&' + range() + '&select=id&limit=1').then(function (r) { if (r && r.length && ST.user && ST.user.id === uid) { var seen = false; try { seen = !!localStorage.getItem('rt_seen_' + CFG.year + '_' + uid); } catch (e) { } if (seen) { b.querySelector('.rt-banner-sub').textContent = 'Reveja seus stories e compartilhe seus cards.'; b.querySelector('.rt-banner-go').textContent = 'Ver de novo'; } b.classList.add('show'); } }).catch(function () { });
  }
  function openMine() { if (typeof ST !== 'undefined' && ST.user) openForClient(ST.user.id, ST.user.name); }

  return { CFG: CFG, compute: compute, open: open, openForClient: openForClient, openMine: openMine, initBanner: initBanner, adminInit: adminInit, openEditor: openEditor, loadClientData: loadClientData, PERSONAS: PERSONAS, _render: function (D, key, t, T) { st.D = D; var sl = buildSlides(D).filter(function (s) { return s.key === key; })[0]; return sl; } };
})();
