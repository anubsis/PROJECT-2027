const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {createServer}=require('../server/index.cjs');
const path=require('node:path'),os=require('node:os');
(async()=>{
  const server=createServer({database:':memory:'});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await chromium.launch({headless:true,channel:'msedge'}),errors=[];
  try{
    for(const lang of ['en','ka']){
      const context=await browser.newContext({viewport:{width:320,height:568},reducedMotion:'reduce'});
      await context.addInitScript(lang=>{localStorage.setItem('wemo-essentials-language',JSON.stringify(lang));let leaflet;Object.defineProperty(window,'L',{configurable:true,get:()=>leaflet,set:value=>{leaflet=value;if(value?.Map)value.Map.addInitHook(function(){window.testMap=this;});}});},lang);
      if(!process.env.WEMO_SCREENSHOT_TILES)await context.route('https://**/*',route=>route.abort());
      const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
      await page.goto('http://127.0.0.1:'+server.address().port+'/essentials.html');await page.locator('[data-list]:enabled').waitFor();
      const camera=await page.evaluate(()=>({center:testMap.getCenter(),zoom:testMap.getZoom()}));
      await page.locator('.e-provider-select').selectOption('tbc');
      assert.deepEqual(await page.evaluate(()=>({center:testMap.getCenter(),zoom:testMap.getZoom()})),camera);
      for(const service of ['atms','cashin','branches']){
        await page.locator('[data-service="'+service+'"]').click();
        assert.deepEqual(await page.evaluate(()=>({center:testMap.getCenter(),zoom:testMap.getZoom()})),camera);
        await page.locator('[data-list]:enabled').click();
        const first=page.locator('[data-location]').first(),key=await first.getAttribute('data-location');
        assert.ok(key.startsWith('tbc:'+service+':'));
        const row=require('../assets/data/tbc-'+service+'.json').locations.find(r=>key===`tbc:${service}:${r.id}`);
        assert.ok(row);await first.click();
        assert.equal(await page.locator('.e-dialog .e-primary').getAttribute('href'),'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(row.lat+','+row.lng));
        assert.match(await page.locator('#e-dialog-title').innerText(),lang==='en'?/TBC Bank/:/თიბისი ბანკი/);
        if(service==='atms')await page.locator('[data-save]').click();
        await page.locator('.e-close').click();
      }
      await page.locator('[data-service="cashin"]').click();
      await page.locator('.e-provider-select').selectOption('bog');
      assert.equal(await page.locator('[data-service="bogpay"]').getAttribute('aria-pressed'),'true');
      await page.locator('.e-provider-select').selectOption('tbc');
      assert.equal(await page.locator('[data-service="cashin"]').getAttribute('aria-pressed'),'true');
      await page.evaluate(()=>testMap.setView([41.63294,41.61186],18,{animate:false}));
      await page.locator('.e-pin').first().waitFor();
      const exact=await page.evaluate(()=>Object.values(testMap._layers).filter(l=>l.options?.icon?.options?.html?.includes('class="e-pin"')).map(l=>l.getLatLng()));
      const source=require('../assets/data/tbc-cashin.json').locations;
      assert.ok(exact.length>0);for(const p of exact)assert.ok(source.some(r=>r.lat===p.lat&&r.lng===p.lng));
      await page.locator('.e-city').selectOption('batumi');
      for(const width of [320,390,1024]){
        await page.setViewportSize({width,height:width===320?568:844});await page.waitForTimeout(200);
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
        assert.ok(await page.evaluate(()=>document.querySelector('.e-map-top').getBoundingClientRect().bottom<document.querySelector('.e-summary').getBoundingClientRect().top));
        for(const button of await page.locator('[data-service]').all())assert.ok((await button.boundingBox()).width>=44);
      }
      await page.setViewportSize({width:390,height:844});
      if(process.env.WEMO_SCREENSHOT_TILES)await page.waitForFunction(()=>[...document.querySelectorAll('.leaflet-tile')].every(i=>i.complete),{},{timeout:10000}).catch(()=>{});
      await page.screenshot({path:path.join(os.tmpdir(),`wemo-tbc-${lang}.png`)});
      await page.reload();await page.locator('[data-list]:enabled').waitFor();
      await page.locator('[data-view="saved"]').click();await page.locator('[data-location^="tbc:atms:"]').click();
      assert.match(await page.locator('#e-dialog-title').innerText(),lang==='en'?/TBC Bank/:/თიბისი ბანკი/);
      await page.locator('.e-close').click();await page.locator('[data-view="night"]').click();await page.locator('.e-provider-select').selectOption('tbc');
      assert.equal(await page.locator('.e-pin,.e-cluster').count(),0);
      await context.close();console.log('PASS '+lang+': TBC services, coordinates/directions, provider camera preservation, saved refresh, Night exclusion, mobile/tablet.');
    }
    const context=await browser.newContext();await context.route('**/assets/data/tbc-*.json',r=>r.fulfill({status:503,body:'Unavailable'}));await context.route('https://**/*',r=>r.abort());
    const page=await context.newPage();await page.goto('http://127.0.0.1:'+server.address().port+'/essentials.html');await page.locator('[data-list]:enabled').waitFor();
    await page.locator('.e-provider-select').selectOption('tbc');await page.locator('[data-retry]').waitFor();assert.equal(await page.locator('.e-pin,.e-cluster').count(),0);
    await page.locator('.e-provider-select').selectOption('bog');await page.locator('[data-list]:enabled').waitFor();
    await context.close();assert.deepEqual(errors,[]);console.log('PASS TBC failure stays isolated from BOG.');
  }finally{await browser.close();server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exitCode=1;});
