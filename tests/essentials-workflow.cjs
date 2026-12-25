const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {createServer}=require('../server/index.cjs');
const path=require('node:path'),os=require('node:os');
(async()=>{
  const server=createServer({database:':memory:'});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await chromium.launch({headless:true,channel:'msedge'});
  try{
    const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
    await context.addInitScript(()=>{
      let leaflet;Object.defineProperty(window,'L',{configurable:true,get:()=>leaflet,set:value=>{leaflet=value;if(value?.Map)value.Map.addInitHook(function(){window.testMap=this;});}});
    });
    if(!process.env.WEMO_SCREENSHOT_TILES)await context.route('https://**/*',route=>route.abort());
    const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto('http://127.0.0.1:'+server.address().port+'/essentials.html');
    await page.locator('[data-list]:enabled').waitFor();
    const initial=await page.evaluate(()=>({center:testMap.getCenter(),zoom:testMap.getZoom()}));
    await page.locator('[data-service="bogpay"]').click();
    assert.deepEqual(await page.evaluate(()=>({center:testMap.getCenter(),zoom:testMap.getZoom()})),initial);
    await page.locator('[data-service="branches"]').click();
    await page.locator('[data-list]').click();
    await page.locator('[data-location]').first().click();
    assert.match(await page.locator('.e-dialog .e-primary').getAttribute('href'),/https:\/\/www.google.com\/maps\/dir\/\?api=1&destination=/);
    await page.locator('[data-save]').click();
    assert.equal(await page.locator('[data-save]').getAttribute('aria-pressed'),'true');
    await page.reload();await page.locator('[data-list]:enabled').waitFor();
    await page.locator('[data-view="saved"]').click();
    assert.equal(await page.locator('[data-location]').count(),1);
    await page.locator('.e-close').click();
    await page.locator('[data-view="night"]').click();
    await page.getByText('Night essentials, verified first.').waitFor();
    assert.equal(await page.locator('.e-pin,.e-cluster').count(),0);
    await page.locator('[data-day]').click();
    await page.locator('.e-search input').fill('no-such-address-essentials-test');
    await page.locator('.e-search').evaluate(form=>form.requestSubmit());
    await page.getByText('No matching places',{exact:true}).waitFor();
    assert.equal(await page.locator('.e-pin,.e-cluster').count(),0);
    await page.locator('.e-search input').fill('');
    await page.locator('.e-search').evaluate(form=>form.requestSubmit());
    await page.locator('.e-city').selectOption('batumi');
    await page.locator('[data-category="pharmacy"]').click();
    await page.getByText('Pharmacies are coming').waitFor();
    assert.equal(await page.locator('.e-pin,.e-cluster').count(),0);
    await page.locator('[data-day]').click();
    for(const lang of ['en','ka']){
      if(lang==='ka')await page.locator('.e-language').click();
      for(const size of [{width:320,height:568},{width:390,height:844},{width:1440,height:1000}]){
        await page.setViewportSize(size);await page.waitForTimeout(200);
        const geometry=await page.evaluate(()=>{const rect=s=>document.querySelector(s).getBoundingClientRect();return {overflow:document.documentElement.scrollWidth>innerWidth,controlsBottom:rect('.e-map-top').bottom,sheetTop:rect('.e-summary').top,sheetBottom:rect('.e-summary').bottom,navTop:rect('.e-nav').top};});
        assert.equal(geometry.overflow,false,JSON.stringify({lang,size,geometry}));
        assert.ok(geometry.controlsBottom<geometry.sheetTop,JSON.stringify({lang,size,geometry}));
        assert.ok(geometry.sheetBottom<geometry.navTop,JSON.stringify({lang,size,geometry}));
        if(size.width===390||size.width===1440){
          if(process.env.WEMO_SCREENSHOT_TILES)await page.waitForFunction(()=>[...document.querySelectorAll('.leaflet-tile')].every(image=>image.complete),{},{timeout:10000}).catch(()=>{});
          await page.screenshot({path:path.join(os.tmpdir(),`wemo-essentials-${lang}-${size.width}.png`)});
        }
        await page.locator('[data-view="night"]').click();
        assert.equal(await page.locator('.e-summary h2').evaluate(el=>getComputedStyle(el).color),'rgb(242, 239, 255)');
        assert.ok(await page.evaluate(()=>document.querySelector('.e-map-top').getBoundingClientRect().bottom<document.querySelector('.e-summary').getBoundingClientRect().top),'Night controls must not overlap');
        if(size.width===390)await page.screenshot({path:path.join(os.tmpdir(),`wemo-essentials-night-${lang}.png`)});
        await page.locator('[data-view="map"]').click();
      }
    }
    assert.deepEqual(errors,[]);
    const offline=await context.newPage();
    await offline.route('**/assets/data/bog-*.json',route=>route.fulfill({status:503,body:'Unavailable'}));
    await offline.goto('http://127.0.0.1:'+server.address().port+'/essentials.html');
    await offline.locator('[data-retry]').waitFor();
    assert.equal(await offline.locator('.e-pin,.e-cluster').count(),0);
    await offline.close();
    console.log('PASS essentials: real snapshots, service/viewport preservation, directions, saved refresh, strict Night, empty categories, EN/KA mobile and desktop layouts.');
  }finally{await browser.close();server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exitCode=1;});
