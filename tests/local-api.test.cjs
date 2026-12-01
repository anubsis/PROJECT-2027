const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const os=require('node:os');const path=require('node:path');const {createServer}=require('../server/index.cjs');
test('Local accounts, authorization, durable saved places and shared bookings',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'wemo-api-'));const database=path.join(dir,'test.sqlite');let server,base;
 const start=async()=>{server=createServer({database});await new Promise(r=>server.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+server.address().port;};
 const close=async()=>{server.closeAllConnections();await new Promise(r=>server.close(r));};await start();
 const client=()=>({cookie:'',async call(route,method='GET',data,headers={}){const r=await fetch(base+route,{method,headers:{Cookie:this.cookie,...(data?{'Content-Type':'application/json'}:{}),...headers},body:data?JSON.stringify(data):undefined});const cookie=r.headers.get('set-cookie');if(cookie)this.cookie=cookie.split(';')[0];const result=await r.json();return {status:r.status,body:result};}});
 const owner=client(),customer=client(),stranger=client(),guest=client();const password='Wemo-test-password-24';
 const register=async(c,email,name)=>{const r=await c.call('/api/auth/register','POST',{email,name,password});assert.equal(r.status,200);assert.ok(r.body.user.id);assert.equal('password' in r.body.user,false);};
 try{
  await register(owner,'owner@example.test','Owner');await register(customer,'guest@example.test','Guest');await register(stranger,'other@example.test','Other');
  assert.equal((await guest.call('/api/auth/login','POST',{email:'owner@example.test',password:'wrong-password-24'})).status,401);
  assert.equal((await guest.call('/api/auth/register','POST',{email:'OWNER@example.test',password,name:'Duplicate'})).status,409);
  assert.equal((await guest.call('/api/saved','PUT',{id:'old-town-wine-house',saved:true})).status,401);
  assert.equal((await customer.call('/api/saved','PUT',{id:'old-town-wine-house',saved:true},{Origin:'https://evil.example'})).status,403);
  assert.equal((await customer.call('/api/saved','PUT',{id:'old-town-wine-house',saved:true})).status,200);
  assert.deepEqual((await owner.call('/api/bootstrap')).body.saved,[]);
  const date=new Date(Date.now()+3*86400000).toISOString().slice(0,10);
  const state={version:1,business:{id:'wemo-owner-business',name:'Local Kitchen',category:'restaurants',address:'Tbilisi',lat:'41.72',lng:'44.79',phone:'555000000',description:'A local table',hours:'12–22',cover:'https://example.test/photo.jpg',published:true},listings:[{id:'tasting',type:'Experience',title:'Tasting',description:'A meal',image:'https://example.test/photo.jpg',start:date,end:date,price:'40',availability:'4',active:true}],settings:{accepting:'yes',notice:'2',maxGuests:'6',policy:'Please cancel ahead'},ai:{special:'Seasonal',customer:'private segment'},billing:{email:'billing@example.test'},messages:[{role:'user',text:'Private chat'}],plan:'Free'};
  let result=await owner.call('/api/business','PUT',state);assert.equal(result.status,200);const saved=result.body.ownerState;const businessId=saved.business.id;assert.notEqual(businessId,'wemo-owner-business');
  const publicData=(await guest.call('/api/bootstrap')).body;assert.equal(publicData.businesses.length,1);assert.deepEqual(publicData.businesses[0].billing,{});assert.deepEqual(publicData.businesses[0].messages,[]);assert.equal(publicData.businesses[0].ai.customer,undefined);assert.equal(publicData.ownerState,null);
  assert.equal((await stranger.call('/api/business','PUT',saved)).status,403);
   const request={requestKey:'request-123456789',businessId,listingId:'tasting',customer:'Guest',date,time:'19:00',guests:2,note:'Window table if possible',price:1,status:'Completed'};
  assert.equal((await owner.call('/api/bookings','POST',request)).body.error,'own_booking');
  assert.equal((await customer.call('/api/bookings','POST',{...request,guests:5})).body.error,'guests');
  assert.equal((await customer.call('/api/bookings','POST',{...request,date:'2020-01-01'})).body.error,'booking_date');
   result=await customer.call('/api/bookings','POST',request);assert.equal(result.status,201);const booking=result.body.booking;assert.equal(booking.price,80);assert.equal(booking.status,'New');assert.equal(booking.note,'Window table if possible');
   let availability=await guest.call('/api/availability?'+new URLSearchParams({businessId,listingId:'tasting',date,time:'19:00'}));assert.equal(availability.status,200);assert.equal(availability.body.remaining,2);
   const secondRequest={...request,requestKey:'request-987654321',customer:'Other'};assert.equal((await stranger.call('/api/bookings','POST',{...secondRequest,guests:3})).body.error,'capacity');
   const secondBooking=(await stranger.call('/api/bookings','POST',secondRequest)).body.booking;assert.ok(secondBooking.id);
   assert.equal((await stranger.call('/api/bookings/'+secondBooking.id,'PATCH',{previous:'New',status:'Cancelled'})).status,200);
  assert.equal((await customer.call('/api/bookings','POST',request)).body.booking.id,booking.id);
   assert.equal((await customer.call('/api/bookings/'+booking.id,'PATCH',{previous:'New',status:'Upcoming'})).status,400);
  assert.equal((await stranger.call('/api/bookings/'+booking.id,'PATCH',{previous:'New',status:'Upcoming'})).status,404);
  assert.equal((await owner.call('/api/bookings/'+booking.id,'PATCH',{previous:'New',status:'Completed'})).status,400);
   result=await owner.call('/api/bookings/'+booking.id,'PATCH',{previous:'New',date,time:'19:30',guests:2,note:'Anniversary table'});assert.equal(result.status,200);assert.equal(result.body.ownerState.bookings.find(item=>item.id===booking.id).ownerNote,'Anniversary table');assert.equal((await customer.call('/api/bootstrap')).body.bookings.find(item=>item.id===booking.id).ownerNote,undefined);
   result=await customer.call('/api/bookings/'+booking.id,'PATCH',{previous:'New',date,time:'20:00',guests:3});assert.equal(result.status,200);assert.equal(result.body.bookings.find(item=>item.id===booking.id).status,'New');
  assert.equal((await owner.call('/api/bookings/'+booking.id,'PATCH',{previous:'New',status:'Upcoming'})).status,200);
   assert.equal((await customer.call('/api/bootstrap')).body.bookings[0].status,'Upcoming');assert.equal((await stranger.call('/api/bootstrap')).body.bookings[0].status,'Cancelled');
  assert.equal((await customer.call('/api/bookings','POST',request)).body.booking.ownerNote,undefined);
  // A stale profile save cannot overwrite an independently received booking.
   result=await owner.call('/api/business','PUT',{...saved,bookings:[]});assert.equal(result.status,200);assert.equal(result.body.ownerState.bookings.find(item=>item.id===booking.id).status,'Upcoming');
  assert.equal((await owner.call('/api/business','PUT',saved)).status,409);
  assert.equal((await owner.call('/api/bookings/'+booking.id,'PATCH',{previous:'New',status:'Cancelled'})).status,409);
  assert.equal((await owner.call('/api/bookings/'+booking.id,'PATCH',{previous:'Upcoming',status:'Completed'})).status,200);
  for(const route of ['/.local/wemo.sqlite','/server/index.cjs','/tests/local-api.test.cjs','/assets/../.local/wemo.sqlite'])assert.equal((await fetch(base+route)).status,404);
  const html=await(await fetch(base+'/index.html')).text();assert.ok(html.includes('window.WEMO_SERVER=true'));
  await close();await start();assert.deepEqual((await customer.call('/api/bootstrap')).body.saved,['old-town-wine-house']);assert.equal((await customer.call('/api/bootstrap')).body.bookings[0].status,'Completed');
  const secondDevice=client();await secondDevice.call('/api/auth/login','POST',{email:'guest@example.test',password});assert.deepEqual((await secondDevice.call('/api/bootstrap')).body.saved,['old-town-wine-house']);
  const oldCookie=customer.cookie;await customer.call('/api/auth/logout','POST',{});customer.cookie=oldCookie;assert.equal((await customer.call('/api/bootstrap')).body.user,null);
  const { DatabaseSync } = require('node:sqlite');
  const { createHash } = require('node:crypto');
  const stored = new DatabaseSync(database);
  const token = createHash('sha256').update(secondDevice.cookie.split('=')[1]).digest('hex');
  stored.prepare('UPDATE sessions SET expires=? WHERE token=?').run(Date.now()-1000,token);
  stored.close();
  const expired = await secondDevice.call('/api/account-state');
  assert.deepEqual(expired.body,{user:null,saved:[],ownerState:null,bookings:[]});
  assert.equal((await secondDevice.call('/api/saved','PUT',{id:'old-town-wine-house',saved:false})).status,401);
 }finally{await close();fs.rmSync(dir,{recursive:true,force:true});}
});

test('HTTPS proxy mode validates its origin and sets secure cookies', async () => {
  const server = createServer({database:':memory:',publicOrigin:'https://wemo.example.test'});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const { request } = require('node:http');
  function call(host, origin, route='/api/auth/register') {
    const data = JSON.stringify({name:'Owner',email:'owner@example.test',password:'Wemo-test-password-24'});
    return new Promise((resolve,reject)=>{
      const req=request({
        host:'127.0.0.1',port:server.address().port,path:route,method:'POST',
        headers:{Host:host,Origin:origin,'Content-Type':'application/json','Content-Length':Buffer.byteLength(data)}
      },res=>{res.resume();res.on('end',()=>resolve(res));});
      req.on('error',reject);
      req.end(data);
    });
  }
  try {
    assert.equal((await call('unexpected.example.test','https://wemo.example.test')).statusCode,403);
    assert.equal((await call('wemo.example.test','http://wemo.example.test')).statusCode,403);
    assert.equal((await call('wemo.example.test','https://another.example.test')).statusCode,403);
    const registered = await call('wemo.example.test','https://wemo.example.test');
    assert.equal(registered.statusCode,200);
    assert.match(registered.headers['set-cookie'][0],/HttpOnly; SameSite=Strict; Path=\/; Max-Age=604800; Secure$/);
    const signedOut = await call('wemo.example.test','https://wemo.example.test','/api/auth/logout');
    assert.match(signedOut.headers['set-cookie'][0],/Max-Age=0; Secure$/);
  } finally {
    server.closeAllConnections();
    await new Promise(resolve=>server.close(resolve));
  }
});

test('A draft and published place keep separate values across saves and restarts', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),'wemo-publish-'));
  const database = path.join(dir,'test.sqlite');
  let server, base;
  async function start() {
    server = createServer({database});
    await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
    base = 'http://127.0.0.1:' + server.address().port;
  }
  async function stop() {
    if (!server?.listening) return;
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
  }
  async function call(route, data, cookie = '', method = data ? 'PUT' : 'GET') {
    const response = await fetch(base + '/api/' + route,{
      method,headers:{Cookie:cookie,'Content-Type':'application/json'},body:JSON.stringify(data)
    });
    return {status:response.status,data:await response.json(),cookie:response.headers.get('set-cookie')?.split(';')[0]};
  }
  const publicBusiness = async () => (await call('bootstrap')).data.businesses[0]?.business;
  try {
    await start();
    const register = email => call('auth/register',{name:'Wemo Owner',email,password:'Wemo-test-password-24'},'','POST');
    const owner = await register('owner@example.test'), other = await register('other@example.test');
    const draft = {business:{name:'Draft Cafe',category:'restaurants'},settings:{accepting:'no',notice:'0',maxGuests:'4'}};
    const save = (state,publication='save') => call('business',{...state,publication},owner.cookie);
    let result = await save(draft);
    assert.equal(result.status,200);
    assert.equal(await publicBusiness(),undefined);
    let owned = result.data.ownerState;
    assert.equal((await save(owned,'publish')).data.error,'publish_details');
    Object.assign(owned.business,{
      description:'A courtyard cafe',address:'Batumi',lat:'91',lng:'41.64',
      pricePerPerson:'35',amenities:'Wi-Fi, vegetarian options, no parking'
    });
    assert.equal((await save(owned,'publish')).data.error,'coordinates');
    owned.business.lat = '41.65';
    result = await save(owned,'publish');
    assert.equal(result.status,200);
    assert.equal((await publicBusiness()).name,'Draft Cafe');
    const ask = filters => call('recommendations',filters,'','POST').then(result=>result.data);
    assert.deepEqual(await ask({category:'restaurants'}),{status:'clarify',field:'location'});
    const filters = {location:'ბათუმში',category:'restaurants',budget:'35',preferences:'wifi, vegetarian options'};
    const recommendation = (await ask(filters)).places[0];
    assert.equal(recommendation.name,'Draft Cafe');
    assert.equal(recommendation.pricePerPerson,35);
    assert.equal(recommendation.href,'business.html?business='+result.data.ownerState.business.id+'#public');
    for (const criteria of [{budget:'34.99'},{preferences:'parking'},{location:'Tbilisi'},{category:'hotels'}]) {
      assert.deepEqual(await ask({...filters,...criteria}),{status:'empty',places:[]});
    }
    owned = result.data.ownerState;
    owned.business.name = 'Updated Cafe';
    owned.business.lat = '41.66';
    assert.equal((await call('business',{...owned,publication:'publish'},other.cookie)).status,403);
    result = await save(owned);
    assert.equal(result.data.ownerState.profileHasDraft,true);
    assert.equal((await publicBusiness()).lat,'41.65');
    assert.equal((await ask(filters)).places[0].name,'Draft Cafe');
    await stop();
    await start();
    assert.equal((await publicBusiness()).name,'Draft Cafe');
    owned = (await call('bootstrap',undefined,owner.cookie)).data.ownerState;
    assert.equal(owned.business.name,'Updated Cafe');
    assert.equal(owned.profileHasDraft,true);
    result = await save(owned,'publish');
    assert.equal(result.data.ownerState.profileHasDraft,false);
    assert.equal((await publicBusiness()).name,'Updated Cafe');
    assert.equal((await publicBusiness()).lat,'41.66');
    assert.equal((await save(result.data.ownerState,'unpublish')).status,200);
    assert.equal(await publicBusiness(),undefined);
    assert.equal((await ask(filters)).status,'empty');
  } finally {
    await stop();
    fs.rmSync(dir,{recursive:true,force:true});
  }
});
