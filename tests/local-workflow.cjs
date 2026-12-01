const {chromium}=require('playwright');const assert=require('node:assert/strict');const {createServer}=require('../server/index.cjs');const fs=require('node:fs');
(async()=>{
 const server=createServer({database:':memory:'});await new Promise(r=>server.listen(4180,'127.0.0.1',r));const browser=await chromium.launch({headless:true,channel:'msedge'});const errors=[];fs.mkdirSync('tests/visual-polish',{recursive:true});
 const base='http://127.0.0.1:4180';const password='Local-test-password-24';
 const ownerContext=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'}),customerContext=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'}),secondContext=await browser.newContext({viewport:{width:320,height:844},reducedMotion:'reduce'});
 const owner=await ownerContext.newPage(),customer=await customerContext.newPage(),second=await secondContext.newPage();for(const p of [owner,customer,second])p.on('pageerror',e=>errors.push(e.message));
 async function register(p,name,email){await p.goto(base+'/account.html');await p.locator('[data-account-mode="register"]').click();await p.getByLabel('Your name',{exact:true}).fill(name);await p.getByLabel('Email',{exact:true}).fill(email);await p.getByLabel('Password',{exact:true}).fill(password);await p.locator('form').getByRole('button',{name:'Create account',exact:true}).click();await p.waitForURL('**/profile.html');await p.getByRole('heading',{name,exact:true}).waitFor();}
 async function saveCard(label){const f=owner.getByLabel(label,{exact:true}).locator('xpath=ancestor::form');await f.getByRole('button',{name:'Save changes',exact:true}).click();await owner.getByText('Your changes are saved.',{exact:true}).waitFor();}
 try{
  await register(owner,'Owner','owner@example.test');await owner.getByRole('link',{name:/Wemo Business/}).click();await owner.getByRole('link',{name:'Add your business',exact:true}).click();
  await owner.getByLabel('Business name',{exact:true}).fill('Garden Kitchen');await owner.getByLabel('Address',{exact:true}).fill('10 Garden Street, Tbilisi');await owner.getByLabel('Phone number',{exact:true}).fill('+995555123123');await owner.getByRole('button',{name:'Create business profile',exact:true}).click();await owner.getByRole('heading',{name:'Your place, beautifully told'}).waitFor();
  await owner.getByLabel('What is your business about?',{exact:true}).fill('A welcoming garden table.');await saveCard('Business name');
  await owner.getByLabel('Latitude',{exact:true}).fill('41.72');await owner.getByLabel('Longitude',{exact:true}).fill('44.79');await saveCard('Latitude');
  await owner.getByLabel('Website or social link',{exact:true}).fill('https://example.test/garden');await saveCard('Latitude');
  await owner.getByLabel('Opening hours',{exact:true}).fill('Every day, 12:00–22:00');await owner.getByLabel('Prices / menu highlights',{exact:true}).fill('Tasting ₾40');await owner.getByLabel('Typical price per person (GEL)',{exact:true}).fill('40');await saveCard('Opening hours');
  await owner.getByLabel('Amenities & features',{exact:true}).fill('Wi-Fi, vegetarian options');await saveCard('Amenities & features');
  await owner.getByLabel('Cover image URL',{exact:true}).fill(base+'/missing-photo.png');await saveCard('Cover image URL');
  await owner.getByRole('link',{name:'Preview on Wemo',exact:true}).click();await owner.getByRole('heading',{name:'Garden Kitchen',exact:true}).waitFor();
  await customer.goto(base+'/search-results.html?q=Garden');await customer.getByRole('heading',{name:'No results found',exact:true}).waitFor();
  await owner.getByRole('link',{name:'Edit',exact:true}).click();
  await owner.getByRole('button',{name:'Publish on Wemo',exact:true}).click();await owner.getByRole('button',{name:'Unpublish profile',exact:true}).waitFor();
  await owner.goto(base+'/business.html#create');const listing=owner.locator('[data-wb-form="listing"]');await listing.locator('[name=type]').selectOption('Experience');await listing.locator('[name=title]').fill('Garden tasting');await listing.locator('[name=description]').fill('Seasonal lunch for two.');await listing.locator('[name=image]').fill('https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600');await listing.locator('[name=price]').fill('40');await listing.locator('[name=availability]').fill('6');await listing.locator('[type=submit]').click();await owner.getByRole('heading',{name:'Garden tasting',exact:true}).waitFor();
  console.log('PASS owner: register, create business, edit profile, publish and create listing through UI.');
  await customer.goto(base+'/search-results.html?q=Garden&category=restaurants&city=Tbilisi');
  const filtersUrl=customer.url();
  const saveButton=customer.locator('[data-save]');await saveButton.click();
  await customer.reload();assert.equal(await saveButton.getAttribute('aria-pressed'),'true');
  await customer.goto(base+'/atlas.html#places');await customer.locator('.atlas-idea').getByRole('link',{name:'Garden Kitchen'}).waitFor();
  await register(customer,'Customer','customer@example.test');await customer.goto(filtersUrl);assert.equal(await saveButton.getAttribute('aria-pressed'),'false');await customer.getByRole('heading',{name:'Garden Kitchen',exact:true}).click();await customer.getByRole('heading',{name:'Garden Kitchen',exact:true}).waitFor();assert.equal(await customer.locator('.wb-nav').count(),0);
  await customer.waitForURL('**/business.html?business=*#public');
  const publicUrl=customer.url();
  await owner.getByRole('link',{name:'Business profile',exact:true}).click();await owner.getByLabel('What is your business about?',{exact:true}).fill('A seasonal garden table.');await saveCard('Business name');
  await customer.reload();await customer.getByText('A welcoming garden table.',{exact:true}).waitFor();
  await owner.getByRole('button',{name:'Publish changes',exact:true}).click();
  await owner.getByRole('button',{name:'Publish changes',exact:true}).waitFor({state:'detached'});
  await customer.reload();await customer.getByText('A seasonal garden table.',{exact:true}).waitFor();
  await customer.locator('.wb-public-cover.wb-image-placeholder').waitFor();
  assert.match(await customer.getByRole('link',{name:'Directions'}).getAttribute('href'),/destination=41.72%2C44.79/);
  assert.equal(await customer.getByRole('link',{name:'Call',exact:true}).getAttribute('href'),'tel:+995555123123');
  assert.equal(await customer.getByRole('link',{name:'Website / social',exact:true}).getAttribute('href'),'https://example.test/garden');
  await customer.goto(filtersUrl);await customer.getByRole('link',{name:'Map view',exact:true}).click();
  const marker=customer.getByRole('button',{name:'Garden Kitchen',exact:true});await marker.waitFor({timeout:15000});await marker.click();
  await customer.setViewportSize({width:320,height:568});
  await customer.waitForFunction(()=>document.documentElement.scrollWidth<=innerWidth&&document.querySelector('.map-sheet').getBoundingClientRect().bottom<document.querySelector('.bottom-nav').getBoundingClientRect().top,{},{timeout:4000});
  await customer.setViewportSize({width:390,height:844});
  await customer.getByRole('link',{name:'List view',exact:false}).click();await customer.waitForURL(filtersUrl);
  await customer.goto(base+'/wemo.html');await customer.getByRole('button',{name:'Find matches'}).click();await customer.getByText('Which city or area should I search?').waitFor();
  await customer.getByLabel('City or area').fill('Tbilisi');await customer.getByLabel('Category').selectOption('restaurants');
  await customer.getByLabel('Required amenities').fill('Wi-Fi');await customer.getByLabel('Max per person (GEL)').fill('39');
  await customer.getByRole('button',{name:'Find matches'}).click();await customer.getByText('No published places match all of those requirements.').waitFor();
  await customer.getByLabel('Max per person (GEL)').fill('40');await customer.getByRole('button',{name:'Find matches'}).click();
  await customer.getByRole('link',{name:'Garden Kitchen',exact:true}).click();await customer.waitForURL(publicUrl);
  console.log('PASS discovery filters, map marker/list round-trip, directions, contact links, recommendations and guest save isolation.');
  const bookingDate=new Date(Date.now()+3*86400000).toISOString().slice(0,10);await customer.getByRole('link',{name:'Request a booking',exact:true}).click();await customer.getByLabel('Date',{exact:true}).fill(bookingDate);await customer.getByLabel('Time',{exact:true}).fill('19:00');await customer.getByLabel('Time',{exact:true}).press('Tab');await customer.getByText('6 spaces left at this time.',{exact:true}).waitFor();await customer.getByLabel('Anything we should know?',{exact:true}).fill('Window table if possible');await customer.getByRole('button',{name:'Send booking request',exact:true}).click();await customer.getByRole('link',{name:'View in Atlas',exact:true}).click();await customer.locator('.atlas-booking').getByText('Pending',{exact:true}).waitFor();
  await owner.goto(base+'/business.html#bookings');await owner.getByRole('heading',{name:'Customer',exact:true}).waitFor();await owner.getByRole('button',{name:'Confirm',exact:true}).click();await customer.locator('.atlas-booking').getByText('Confirmed',{exact:true}).waitFor({timeout:12000});
  await customer.getByRole('button',{name:'Change time',exact:true}).click();const reschedule=customer.locator('[data-atlas-booking-form]');await reschedule.locator('[name=time]').fill('20:00');await reschedule.locator('[name=guests]').fill('3');await reschedule.getByRole('button',{name:'Request new time',exact:true}).click();await customer.locator('.atlas-booking').getByText('Pending',{exact:true}).waitFor();
  await owner.getByRole('heading',{name:'Customer',exact:true}).waitFor({timeout:12000});await owner.getByRole('link',{name:'Edit visit',exact:true}).click();await owner.getByLabel('Visit note',{exact:true}).fill('Prepare the window table');await owner.getByRole('button',{name:'Save booking',exact:true}).click();await owner.getByText('Prepare the window table').waitFor();await owner.getByRole('button',{name:'Confirm',exact:true}).click();await customer.locator('.atlas-booking').getByText('Confirmed',{exact:true}).waitFor({timeout:12000});
  customer.once('dialog',dialog=>dialog.accept());await customer.getByRole('button',{name:'Cancel',exact:true}).click();await customer.locator('.atlas-booking').getByText('Cancelled',{exact:true}).waitFor();
  console.log('PASS two-browser booking: customer request reaches owner; confirmation appears automatically in customer Atlas.');
  await customer.goto(base+'/search-results.html?q=Garden');await Promise.all([customer.waitForResponse(r=>r.url().endsWith('/api/saved')&&r.request().method()==='PUT'),customer.locator('[data-save]').click()]);
  await second.goto(base+'/account.html');await second.getByLabel('Email',{exact:true}).fill('customer@example.test');await second.getByLabel('Password',{exact:true}).fill(password);await second.locator('form').getByRole('button',{name:'Sign in',exact:true}).click();await second.waitForURL('**/profile.html');await second.goto(base+'/atlas.html');await second.locator('.atlas-title').waitFor();await second.locator('.atlas-idea').getByRole('heading',{name:'Garden Kitchen',exact:true}).waitFor();
  const pageOverflows=await second.evaluate(()=>document.documentElement.scrollWidth>innerWidth);assert.equal(pageOverflows,false);
  await second.goto(base+'/business.html');await second.getByRole('link',{name:'Add your business',exact:true}).waitFor();assert.equal(await second.getByRole('heading',{name:'Garden Kitchen',exact:true}).count(),0);
  await second.goto(base+'/profile.html');await second.getByRole('button',{name:'Sign out',exact:true}).click();await second.getByRole('link',{name:'Sign in or create an account',exact:true}).waitFor();await second.goto(base+'/atlas.html');assert.equal(await second.locator('.atlas-booking').count(),0);assert.equal(await second.locator('.atlas-idea').getByRole('heading',{name:'Garden Kitchen',exact:true}).count(),0);
  await second.goto(publicUrl);await second.getByRole('link',{name:'Request a booking',exact:true}).click();await second.getByRole('link',{name:'Sign in',exact:true}).waitFor();
  for(const theme of ['light','dark']){await second.goto(base+'/account.html');await second.evaluate(theme=>{WemoI18n.lang='ka';WemoTheme.set(theme);},theme);await second.reload();await second.locator('form').getByRole('button',{name:'შესვლა',exact:true}).waitFor();assert.equal(await second.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.match(await second.locator('h1').evaluate(el=>getComputedStyle(el).fontFamily),/BPG Nino Mtavruli/);await second.screenshot({path:'tests/visual-polish/account-ka-'+theme+'.png'});}
  assert.deepEqual(errors,[]);console.log('PASS cross-device saved places, private business isolation, logout, guest booking gate, Georgian, light/dark and 320px.');
 }catch(error){console.error('Owner URL:',owner.url(),'Customer URL:',customer.url(),'Page errors:',errors);console.error('Customer:',(await customer.locator('body').innerText()).slice(0,1800));throw error;}finally{await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
