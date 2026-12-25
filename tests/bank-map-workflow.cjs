const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {createServer}=require('../server/index.cjs');

(async()=>{
  const server=createServer({database:':memory:'});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch({headless:true,channel:'msedge'});
  const errors=[];
  const location=(id,lat,lng,address)=>({
    id,lat,lng,nameEn:'MMS_MERCH_DEVICES',nameKa:'MMS_MERCH_DEVICES',
    addressEn:address,addressKa:address,cityEn:'Batumi',cityKa:'ბათუმი',
    nearbyEn:'',nearbyKa:'',currencies:['GEL'],fullTime:false
  });
  const rows=[
    location('a',41.65,41.64,'First street'),
    location('b',41.65,41.64,'Second street'),
    location('c',41.72,44.79,'Tbilisi Test'),
    location('ATM10180',41.698861,41.543421,'Bad source coordinate')
  ];
  try {
    for(const lang of ['en','ka']){
      const context=await browser.newContext({viewport:{width:320,height:568},reducedMotion:'reduce',geolocation:{latitude:41.65,longitude:41.64},permissions:['geolocation']});
      await context.addInitScript(lang=>{
        localStorage.setItem('wemo-language',lang);
        let leaflet;
        Object.defineProperty(window,'L',{configurable:true,get:()=>leaflet,set:value=>{
          leaflet=value;
          if(value?.Map)value.Map.addInitHook(function(){window.testMap=this;});
        }});
      },lang);
      await context.route('https://**/*',route=>route.abort());
      await context.route('**/api/bog/locations?*',route=>{
        const type=new URL(route.request().url()).searchParams.get('type');
        return route.fulfill({json:{type,total:rows.length,updatedAt:new Date().toISOString(),locations:rows.map(row=>({...row,type}))}});
      });
      const page=await context.newPage();
      page.on('pageerror',error=>errors.push(error.message));
      await page.goto(base+'/map.html?service=bank');
      await page.locator('[data-bank-show]:enabled').waitFor();
      // Reproduce the notice used by the HTTPS static deployment.
      await page.evaluate(()=>{const notice=document.createElement('p');notice.className='static-preview-notice';notice.textContent='Static preview';document.body.prepend(notice);});
      await page.locator('.static-preview-notice').waitFor({state:'hidden'});
      assert.equal(await page.getByText('MMS_MERCH_DEVICES').count(),0);
      await page.waitForFunction(()=>testMap.getSize().y>300);
      await page.evaluate(()=>{testMap.setView([41.65,41.64],18,{animate:false});testMap.panBy([0,110],{animate:false});});
      await page.waitForTimeout(250);
      await page.locator('.bank-map-cluster').click({timeout:5000});
      await page.locator('[data-bank-location="b"]').click();
      await page.getByText('Second street',{exact:true}).waitFor();
      assert.match(await page.locator('.bank-directions').getAttribute('href'),/destination=41.65%2C41.64/);
      await page.locator('[data-bank-back]').click();
      const before=await page.evaluate(()=>({center:testMap.getCenter(),zoom:testMap.getZoom()}));
      await page.locator('[data-bank-service="atms"]').click();
      await page.locator('[data-bank-service="atms"][aria-pressed="true"]').waitFor();
      assert.deepEqual(await page.evaluate(()=>({center:testMap.getCenter(),zoom:testMap.getZoom()})),before);
      assert.equal(await page.evaluate(()=>Object.values(testMap._layers).filter(layer=>layer.getLatLng&&layer.getLatLng().lng===41.543421).length),0);
      await page.locator('[data-map-search] input').fill('Tbilisi Test');
      await page.locator('[data-map-search]').evaluate(form=>form.requestSubmit());
      await page.waitForFunction(()=>testMap.getBounds().contains([41.72,44.79]));
      await page.locator('.bank-map-pin').click();
      await page.getByText('Tbilisi Test',{exact:true}).waitFor();
      const anchor=await page.evaluate(()=>{
        const map=document.querySelector('#wemo-leaflet-map').getBoundingClientRect();
        const pin=document.querySelector('.bank-map-pin').getBoundingClientRect();
        const point=testMap.latLngToContainerPoint([41.72,44.79]);
        return {dx:pin.left+22-map.left-point.x,dy:pin.top+52-map.top-point.y};
      });
      assert.ok(Math.abs(anchor.dx)<2&&Math.abs(anchor.dy)<2,JSON.stringify(anchor));
      assert.match(await page.locator('.bank-directions').getAttribute('href'),/destination=41.72%2C44.79/);
      await page.locator('[data-bank-back]').click();
      await page.locator('[data-bank-service="bogpay"]').click();
      assert.equal(await page.locator('[data-map-search] input').inputValue(),'Tbilisi Test');
      await page.locator('[data-map-search] input').fill('no-such-street');
      await page.locator('[data-map-search]').evaluate(form=>form.requestSubmit());
      await page.locator('[data-bank-clear]').click();
      await page.locator('[data-bank-near]').click();
      await page.waitForFunction(()=>testMap.getZoom()===15&&Math.abs(testMap.getCenter().lat-41.65)<0.02);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
      assert.ok(await page.evaluate(()=>document.querySelector('.map-sheet').getBoundingClientRect().bottom<document.querySelector('.bottom-nav').getBoundingClientRect().top));
      assert.ok(await page.evaluate(()=>{const layers=document.querySelector('.map-layer-control');return !layers||layers.getBoundingClientRect().bottom<document.querySelector('.map-sheet').getBoundingClientRect().top;}));
      await page.screenshot({path:require('node:path').join(require('node:os').tmpdir(),'wemo-bank-'+lang+'.png')});
      const camera=await page.evaluate(()=>testMap.getCenter());
      await page.setViewportSize({width:390,height:844});
      await page.waitForFunction(()=>testMap.getSize().x===390);
      const resized=await page.evaluate(()=>testMap.getCenter());
      assert.ok(Math.abs(camera.lat-resized.lat)<0.0001&&Math.abs(camera.lng-resized.lng)<0.0001);
      await page.locator('[data-bank-exit]').click();
      await page.locator('.map-categories').waitFor({state:'visible'});
      await page.locator('.static-preview-notice').waitFor({state:'visible'});
      await page.locator('[data-priority-toggle]').click();
      await page.locator('[data-bank-service="branches"]').waitFor();
      await context.close();
      console.log('PASS '+lang+': coincident locations, accurate directions, zoom preservation, search reframing, no results, geolocation, 320px.');
    }
    const fallback=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
    await fallback.route('https://**/*',route=>route.abort());
    await fallback.route('**/api/bog/locations?*',route=>route.fulfill({status:503,json:{error:'offline'}}));
    const page=await fallback.newPage();
    page.on('pageerror',error=>errors.push(error.message));
    await page.goto(base+'/map.html?service=bank');
    await page.getByText(/Saved BOG data/).waitFor();
    await page.locator('[data-bank-service="bogpay"]').click();
    await page.locator('[data-bank-service="atms"]').click();
    await page.getByText(/Saved BOG data/).waitFor();
    assert.equal(await page.locator('[data-bank-service="atms"]').getAttribute('aria-pressed'),'true');
    await page.locator('[data-bank-show]').click();
    await page.locator('.bank-map-cluster').first().waitFor();
    await fallback.close();
    console.log('PASS actual bundled data fallback, stale-data label, rapid service switching.');
    assert.deepEqual(errors,[]);
  } finally {
    await browser.close();server.closeAllConnections();await new Promise(resolve=>server.close(resolve));
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
