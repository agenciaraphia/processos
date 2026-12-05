/* Dados ficticios so para a pagina de demonstracao */
var DEMO = (function () {
  function R(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function br(d) { return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function gen(o) {
    var r = R(o.seed), out = [], types = [];
    Object.keys(o.mix).forEach(function (k) { for (var i = 0; i < o.mix[k]; i++) types.push(k); });
    for (var i = 0; i < o.total; i++) {
      var m; do { m = Math.floor(r() * 12); } while (r() > o.monthW[m]);
      var day = 1 + Math.floor(r() * 27), created = new Date(2026, m, day, 9 + Math.floor(r() * 8), Math.floor(r() * 60));
      var hist = [{ date: br(created), action: 'Mídia enviada', by: 'Equipe Raphia' }], t = new Date(created);
      if (r() < o.adj) { t = new Date(t.getTime() + 36e5 * (2 + r() * 20)); hist.push({ date: br(t), action: 'Mídia reprovada', note: 'Ajustar cor', by: o.name }); t = new Date(t.getTime() + 36e5 * 6); hist.push({ date: br(t), action: 'Mídia atualizada', by: 'Equipe Raphia' }); }
      var h = Math.max(0.2, o.resp * (0.4 + r() * 1.2)); t = new Date(t.getTime() + h * 36e5); var hh = Math.round(o.hour + (r() - .5) * 3); if (hh > t.getHours()) t.setHours(hh); else { t.setDate(t.getDate() + 1); t.setHours(hh); }  hist.push({ date: br(t), action: 'Mídia aprovada', by: o.name });
      var st = r() < o.pub ? 'published' : r() < .8 ? 'approved' : 'pending';
      out.push({ id: 'c' + i, title: ['Post de boas-vindas ao ano novo', 'Carrossel: 5 dicas de cuidado', 'Reel bastidores da equipe'][i % 3], type: types[Math.floor(r() * types.length)], date: '2026-' + pad(m + 1) + '-' + pad(day), status: st, created_at: created.toISOString(), media_history: st === 'pending' ? hist.slice(0, 1) : hist, files: [] });
    }
    return out;
  }
  function others(n, seed, maxC) { var r = R(seed), a = []; for (var c = 0; c < n; c++) { var k = 10 + Math.floor(r() * maxC); for (var i = 0; i < k; i++) a.push({ client_id: 'o' + c, status: r() < .75 ? 'approved' : 'pending' }); } return a; }
  var flat = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
  var PROFILES = [
    { id: 'a', label: 'Clínica Bem Viver', sub: 'muitos Reels, 1º lugar', o: { name: 'Clínica Bem Viver', seed: 11, total: 214, mix: { reel: 6, carrossel: 2, post: 1, story: 1 }, monthW: [.5, .6, .7, .7, .8, .8, .7, .9, .9, 1, .9, .8], adj: .08, resp: 30, hour: 9, pub: .7 }, others: [24, 5, 150] },
    { id: 'b', label: 'Dra. Ana Lima', sub: 'aprova super rápido', o: { name: 'Dra. Ana Lima', seed: 23, total: 96, mix: { reel: 2, carrossel: 3, post: 3, story: 2 }, monthW: [.3, .5, .6, .6, .9, 1, .7, .6, .8, .9, .7, .4], adj: .05, resp: 2.5, hour: 21, pub: .6 }, others: [24, 9, 140] },
    { id: 'c', label: 'Studio Norte', sub: 'detalhista, muitos ajustes', o: { name: 'Studio Norte', seed: 37, total: 58, mix: { reel: 1, carrossel: 5, post: 2, story: 1 }, monthW: [.2, .3, .9, .8, .6, .4, .3, .5, .7, .9, 1, .6], adj: .45, resp: 40, hour: 15, pub: .5 }, others: [24, 4, 70] }
  ];
  var HEAD = ['5 dicas pra começar bem', 'Bastidores', 'Novidade no ar', 'Você sabia?', 'Antes e depois', 'Agenda aberta', 'Dia de cuidar de você', 'Nosso time', 'Mitos e verdades', 'Promo de verão', 'Depoimento', 'Feliz Natal'];
  var PAL = [['#FFD9EC', '#FF3D8A', '#06070D'], ['#0B0D16', '#25E6C8', '#fff'], ['#7C5CFF', '#FFD9EC', '#fff'], ['#F1EEF5', '#7C5CFF', '#06070D'], ['#FF3D8A', '#06070D', '#fff'], ['#25E6C8', '#5C38E0', '#06070D']];
  function fakeCovers(seed) {
    var r = R(seed), out = [];
    for (var i = 0; i < 12; i++) {
      var c = document.createElement('canvas'); c.width = c.height = 600; var x = c.getContext('2d'), pl = PAL[(i + seed) % PAL.length];
      x.fillStyle = pl[0]; x.fillRect(0, 0, 600, 600);
      x.fillStyle = pl[1]; var k = Math.floor(r() * 3);
      if (k === 0) { x.beginPath(); x.arc(420 + r() * 80, 380, 230, 0, Math.PI * 2); x.fill(); }
      else if (k === 1) { for (var j = 0; j < 6; j++) x.fillRect(0, 330 + j * 46, 600, 22); }
      else { x.save(); x.translate(430, 420); x.rotate(.3); x.fillRect(-170, -170, 340, 340); x.restore(); }
      x.fillStyle = pl[2]; x.font = '800 64px "Bricolage Grotesque", sans-serif';
      var words = HEAD[(i + seed) % HEAD.length].split(' '), line = '', y = 120;
      words.forEach(function (w) { if (x.measureText(line + w).width > 460) { x.fillText(line, 50, y); line = ''; y += 70; } line += w + ' '; }); x.fillText(line, 50, y);
      x.font = '700 24px "JetBrains Mono", monospace'; x.fillText('@cliente', 50, 560);
      out.push(c.toDataURL('image/jpeg', .85));
    }
    return out;
  }
  var CACHE = {};
  function raw(id) {
    if (CACHE[id]) return CACHE[id];
    var p = PROFILES.filter(function (x) { return x.id === id; })[0] || PROFILES[0];
    var cs = gen(p.o);
    if (id !== 'c') { var cov = fakeCovers(p.o.seed); cs.forEach(function (c, i) { c.files = [{ url: cov[i % cov.length], type: 'image/jpeg' }]; }); }
    return (CACHE[id] = { contents: cs, all: others(p.others[0], p.others[1], p.others[2]) });
  }
  function install() {
    RETRO.CFG.loader = function (id) { return Promise.resolve(raw(id)); };
    RETRO.CFG.listClients = function () { return Promise.resolve(PROFILES.map(function (p) { return { id: p.id, name: p.o.name, count: p.o.total }; }).concat([{ id: 'z', name: 'Cliente Novo', count: 0 }])); };
  }
  function data(id) {
    var p = PROFILES.filter(function (x) { return x.id === id; })[0] || PROFILES[0];
    return RETRO.compute({ name: p.o.name, clientId: id, contents: raw(id).contents, all: raw(id).all });
  }
  return { PROFILES: PROFILES, data: data, install: install, _raw: raw };
})();
