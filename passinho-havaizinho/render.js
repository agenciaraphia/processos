// Exporta a animação quadro a quadro e gera o MP4 (1920x970).
// Uso: node render.js [fps] [saida.mp4]      ou   node render.js preview t1 t2 ...
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), { spawn } = require('child_process');
(async () => {
  const args = process.argv.slice(2);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 970 }, deviceScaleFactor: 1 });
  await page.addStyleTag({ content: '' }).catch(() => {});
  await page.goto('file://' + path.resolve(__dirname, 'animacao.html') + '?render=1');
  await page.evaluate(() => window.ready);
  await page.addStyleTag({ content: 'canvas{width:1920px!important;height:970px!important}' });
  const canvas = await page.$('#c');
  if (args[0] === 'preview') {
    const out = args[1];
    for (const t of args.slice(2)) {
      await page.evaluate(t => render(t), parseFloat(t));
      await canvas.screenshot({ path: path.join(out, `p_${t}.png`) });
    }
    await browser.close(); return;
  }
  const fps = parseInt(args[0] || '30'), outFile = args[1] || 'passinho-havaizinho-led.mp4';
  const dur = await page.evaluate(() => window.DUR);
  const n = Math.round(dur * fps);
  const ff = spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'png', '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-movflags', '+faststart', outFile], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < n; i++) {
    await page.evaluate(t => render(t), i / fps);
    const buf = await canvas.screenshot({ type: 'png' });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 60 === 0) console.error(`frame ${i}/${n}`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await browser.close();
})();
