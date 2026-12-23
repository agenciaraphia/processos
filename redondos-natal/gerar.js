const {chromium}=require('playwright');const N=['1-classico-verde','2-guirlanda','3-vermelho-com-neve','4-xadrez-com-laco','5-bengala-doce','6-personagens'];(async()=>{const b=await chromium.launch(),d=__dirname;
const J=[['grande','redondos-19cm-um-por-folha'],['folha9','redondos-9cm-seis-modelos-na-folha'],['folha5','redondos-4,5cm-vinte-por-folha']].map(async([h,o])=>{const p=await b.newPage();await p.goto(`file://${d}/${h}.html`);await p.pdf({path:`${d}/${o}.pdf`,preferCSSPageSize:true,printBackground:true})});
J.push((async()=>{const p=await b.newPage({viewport:{width:1000,height:1000},deviceScaleFactor:2});await p.goto(`file://${d}/png.html`);for(let i=0;i<6;i++)await p.locator('#p'+i).screenshot({path:`${d}/${N[i]}.png`,omitBackground:true})})());
J.push((async()=>{const p=await b.newPage({viewport:{width:1800,height:1210}});await p.goto(`file://${d}/previa.html`);await p.screenshot({path:`${d}/previa.png`})})());
await Promise.all(J);await b.close()})()
