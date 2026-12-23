const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),d=__dirname,o=d+'/painel-8x6/';
const J=[['8_margem','PAINEL-8x6-margem-de-recorte'],['8_cheia','PAINEL-8x6-folha-cheia'],['8_mapa','PAINEL-8x6-mapa-de-montagem']].map(async([h,n])=>{const p=await b.newPage();await p.goto(`file://${d}/${h}.html`);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500);await p.pdf({path:o+n+'.pdf',preferCSSPageSize:true,printBackground:true})});
J.push((async()=>{const p=await b.newPage({viewport:{width:1680,height:1782}});await p.goto(`file://${d}/8_painel.html`);await p.waitForTimeout(500);await p.locator('#a').screenshot({path:o+'previa-8x6.png'})})());
await Promise.all(J);await b.close()})()
