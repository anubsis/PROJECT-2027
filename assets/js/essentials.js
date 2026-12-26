/* Essentials design entry point. Reuses the existing snapshots and map utility. */
(()=>{
  'use strict';
  const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
  const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const paths={map:'M9 18l-6 3V6l6-3 6 3 6-3v15l-6 3-6-3zm0 0V3m6 3v15',moon:'M20.9 13A9 9 0 0111 3.1 9 9 0 1020.9 13z',save:'M6 3h12v18l-6-4-6 4V3z',money:'M3 8l9-5 9 5H3zm2 3v7m5-7v7m4-7v7m5-7v7M3 21h18',pharmacy:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3z',health:'M4 21V5h16v16M9 21v-5h6v5M9 9h6m-3-3v6',market:'M4 9h16l-1-6H5L4 9zm1 0v12h14V9M9 21v-7h6v7',fuel:'M4 21V3h9v18M4 10h9m0 4h3v4a2 2 0 004 0V9l-3-4M2 21h13',drive:'M4 16H2v-6l3-5h14l3 5v6h-2M4 10h16M5 16h14M6 16v3H3v-3m18 0v3h-3v-3',search:'M21 21l-5-5M18 10a8 8 0 11-16 0 8 8 0 0116 0',arrow:'M4 12h16m-6-6 6 6-6 6',locate:'M12 2v4m0 12v4M2 12h4m12 0h4M19 12a7 7 0 11-14 0 7 7 0 0114 0',close:'M6 6l12 12M18 6 6 18',check:'M5 12l4 4L19 6',pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1116 0zm-5 0a3 3 0 11-6 0 3 3 0 016 0',terminal:'M6 3h12v18H6V3zm3 3h6v6H9V6zm0 10h6',atm:'M3 5h18v14H3V5zm4 4h6m-6 4h4m5-4h2m-2 4h2'};
  const icon=name=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]||paths.pin}"/></svg>`;
  function read(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}}
  let lang=read('wemo-essentials-language','en');if(!['ka','en'].includes(lang))lang='en';
  let saved=read('wemo-essentials-saved',[]);if(!Array.isArray(saved))saved=[];saved=saved.filter(x=>typeof x==='string');
  const state={category:'money',provider:'bog',service:'atms',query:'',night:false,view:'map',selected:null};
  const categories=[['money','Money','ფინანსები'],['pharmacy','Pharmacies','აფთიაქები'],['health','Healthcare','ჯანდაცვა'],['market','Markets','მარკეტები'],['fuel','Fuel','საწვავი'],['drive','Drive-throughs','დრაივები']];
  const services={atms:['ATMs','ბანკომატები','atm'],bogpay:['Terminals','ტერმინალები','terminal'],cashin:['Cash-in','ჩარიცხვა','terminal'],branches:['Branches','ფილიალები','money']};
  const providers={bog:{en:'Bank of Georgia',ka:'საქართველოს ბანკი',short:'BOG',mark:'B',services:['atms','bogpay','branches'],url:'https://bankofgeorgia.ge'},tbc:{en:'TBC Bank',ka:'თიბისი ბანკი',short:'TBC',mark:'T',services:['atms','cashin','branches'],url:'https://tbcbank.ge/en/atms&branches'}};
  const sources={},failures=new Set();let locations=[],map,markers,visible=[],filtered=[],loaded=false,timer,dialogReturn,toastTimer;
  const t=(en,ka)=>lang==='ka'?ka:en;
  const serviceName=type=>services[type][lang==='ka'?1:0];
  const providerName=(id=state.provider)=>providers[id][lang];
  const sourceKey=(provider=state.provider,type=state.service)=>`${provider}:${type}`;
  const serviceButtons=()=>providers[state.provider].services.map(id=>`<button data-service="${id}" aria-pressed="${state.service===id}">${serviceName(id)}</button>`).join('');
  function bindServices(){$$('[data-service]').forEach(button=>button.onclick=()=>{state.service=button.dataset.service;update();});}
  function changeProvider(id){
    const cash=state.service==='bogpay'||state.service==='cashin';state.provider=id;
    if(cash)state.service=providers[id].services[1];
    $('.e-provider strong').textContent=providerName();$('.e-provider-mark').textContent=providers[id].mark;$('.e-provider-mark').dataset.provider=id;
    $('.e-services').innerHTML=serviceButtons();bindServices();update();
  }
  const address=r=>(lang==='ka'?r.addressKa:r.addressEn)||r.addressEn||r.addressKa||t('Address not supplied','მისამართი არ არის მითითებული');
  function persist(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{toast(t('Your browser could not save this change.','ბრაუზერმა ცვლილება ვერ შეინახა.'));return false;}}
  function toast(message){clearTimeout(toastTimer);const el=$('.e-toast');el.textContent=message;el.hidden=false;toastTimer=setTimeout(()=>{el.hidden=true;},4500);}
  function shell(){
    document.documentElement.lang=lang;document.body.className=lang==='ka'?'lang-ka':'lang-en';document.body.classList.toggle('is-night',state.night);
    $('#essentials-app').innerHTML=`<div class="e-app"><header class="e-header"><div class="e-brand"><a class="e-wordmark" href="essentials.html" aria-label="Wemo">wemo<i>.</i></a><span class="e-edition">${t('EVERYDAY<br>ESSENTIALS','ყოველდღე<br>შენთან')}</span></div><div class="e-header-right"><span class="e-preview">${t('Essentials · design preview','Essentials · დიზაინის პრევიუ')}</span><button class="e-language" aria-label="${t('Switch to Georgian','Switch to English')}">${lang==='en'?'ქარ':'EN'}</button></div></header>
      <main class="e-workspace"><aside class="e-sidebar" aria-label="${t('Map filters','რუკის ფილტრები')}"><div class="e-welcome"><p class="e-eyebrow">${t('A little closer. A lot easier.','შენთან ახლოს')}</p><h1 class="e-heading">${t('What you need.<br>Right around you.','რაც გჭირდება.<br>შენ გარშემო.')}</h1><p class="e-intro">${t('Find your everyday essentials across Georgia.<br>Less searching. More getting there.','იპოვე ყოველდღიური სერვისები საქართველოში.<br>მარტივად და შენთან ახლოს.')}</p></div>
      <form class="e-search" role="search">${icon('search')}<input aria-label="${t('Search address or city','მოძებნე მისამართი ან ქალაქი')}" placeholder="${t('Search an address or city','მოძებნე მისამართი ან ქალაქი')}" value="${escape(state.query)}" type="search"><button aria-label="${t('Search','ძებნა')}">${icon('arrow')}</button></form>
      <div><span class="e-label">${t('What are you looking for?','რას ეძებ?')}</span><div class="e-categories">${categories.map(([id,en,ka])=>`<button class="e-category" data-category="${id}" aria-pressed="${state.category===id}">${icon(id)}<span>${t(en,ka)}</span></button>`).join('')}</div></div>
      <div class="e-money"><span class="e-label">${t('Provider & service','ბანკი და სერვისი')}</span><div class="e-provider"><span class="e-provider-mark" data-provider="${state.provider}">${providers[state.provider].mark}</span><div><strong>${providerName()}</strong><small>${t('Official location directory','ლოკაციები ბანკის წყაროდან')}</small></div><span class="e-check">${icon('check')}</span></div><div class="e-service-toolbar"><select class="e-provider-select" aria-label="${t('Choose bank','აირჩიე ბანკი')}">${Object.entries(providers).map(([id,p])=>`<option value="${id}" ${state.provider===id?'selected':''}>${p.short}</option>`).join('')}</select><div class="e-services">${serviceButtons()}</div></div><p class="e-planned">${t('BOG & TBC connected. PayBox is next.','BOG და TBC დამატებულია. შემდეგ: PayBox.')}</p></div>
      <button class="e-night-card" data-night-shortcut>${icon('moon')}<span><strong>${t('Georgia Night','ღამის საქართველო')}</strong><small>${t('Only verified 24/7 locations.<br>For when the day doesn’t end.','მხოლოდ გადამოწმებული 24/7 ლოკაციები.<br>როცა დღე არ მთავრდება.')}</small></span>${icon('arrow')}</button></aside>
      <section class="e-map-region" aria-label="${t('Essentials map','სერვისების რუკა')}"><div id="essentials-map" class="e-map"></div><div class="e-map-top"><select class="e-city" aria-label="${t('Choose map area','აირჩიე ტერიტორია')}"><option value="batumi">${t('Batumi, Georgia','ბათუმი, საქართველო')}</option><option value="tbilisi">${t('Tbilisi, Georgia','თბილისი, საქართველო')}</option><option value="kutaisi">${t('Kutaisi, Georgia','ქუთაისი, საქართველო')}</option><option value="georgia">${t('All Georgia','მთელი საქართველო')}</option><option value="custom" hidden>${t('Exploring the map','რუკის დათვალიერება')}</option></select><button class="e-locate" aria-label="${t('Find my location','ჩემი მდებარეობა')}">${icon('locate')}</button></div><div class="e-map-badge"></div><div class="e-summary" aria-live="polite"></div></section></main>
      <nav class="e-nav" aria-label="${t('Main navigation','მთავარი ნავიგაცია')}"><button data-view="map">${icon('map')}${t('Essentials map','რუკა')}</button><button data-view="night">${icon('moon')}${t('Georgia Night','ღამის საქართველო')}</button><button data-view="saved">${icon('save')}${t('Saved','შენახული')}</button></nav></div><dialog class="e-dialog" aria-labelledby="e-dialog-title"></dialog><div class="e-toast" role="status" hidden></div>`;
    $('.e-language').onclick=()=>{const center=map.getCenter(),zoom=map.getZoom();map.remove();lang=lang==='en'?'ka':'en';persist('wemo-essentials-language',lang);shell();initMap(center,zoom);update();};
    $('.e-search').onsubmit=e=>{e.preventDefault();state.query=$('.e-search input').value.trim();if(state.view==='saved')state.view='map';update();if(filtered.length){$('.e-city').value='custom';const bounds=L.latLngBounds(filtered.map(r=>[r.lat,r.lng]));map.fitBounds(bounds,{padding:[48,65],maxZoom:16,animate:false});}};
    $$('.e-category').forEach(button=>button.onclick=()=>{state.category=button.dataset.category;update();});
    bindServices();$('.e-provider-select').onchange=e=>changeProvider(e.target.value);
    $$('[data-view]').forEach(button=>button.onclick=()=>setView(button.dataset.view));
    $('[data-night-shortcut]').onclick=()=>setView('night');
    $('.e-city').onchange=e=>{const coords={batumi:[41.646,41.635,14],tbilisi:[41.7151,44.8271,13],kutaisi:[42.2679,42.6946,13],georgia:[42.05,43.5,7]}[e.target.value];if(coords)map.setView(coords.slice(0,2),coords[2],{animate:false});};
    $('.e-locate').onclick=()=>{if(!navigator.geolocation){toast(t('Location is unavailable. Choose a city instead.','მდებარეობა მიუწვდომელია. აირჩიე ქალაქი.'));return;}const button=$('.e-locate');button.disabled=true;navigator.geolocation.getCurrentPosition(pos=>{button.disabled=false;const {latitude:lat,longitude:lng}=pos.coords;if(lat<40||lat>44||lng<39||lng>48){toast(t('You are outside our Georgia coverage. Choose a city.','საქართველოს დაფარვის ზონის გარეთ ხარ. აირჩიე ქალაქი.'));return;}map.setView([lat,lng],15,{animate:false});$('.e-city').value='custom';if(state.userMarker)state.userMarker.remove();state.userMarker=L.circleMarker([lat,lng],{radius:7,color:'#fff',weight:3,fillColor:'#4385f5',fillOpacity:1}).addTo(map);},()=>{button.disabled=false;toast(t('Location unavailable. Search an address or choose a city.','მდებარეობა მიუწვდომელია. მოძებნე მისამართი ან აირჩიე ქალაქი.'));},{timeout:10000,maximumAge:60000});};
    $('.e-dialog').addEventListener('click',e=>{if(e.target===$('.e-dialog'))closeDialog();});
    $('.e-dialog').addEventListener('close',()=>{if(dialogReturn?.isConnected)dialogReturn.focus();});
  }
  function initMap(center=[41.646,41.635],zoom=14){
    map=L.map('essentials-map',{zoomControl:false,minZoom:6,maxZoom:18}).setView(center,zoom);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
    markers=L.layerGroup().addTo(map);map.on('moveend',()=>{clearTimeout(timer);timer=setTimeout(update,60);});
    map.on('dragstart',()=>{$('.e-city').value='custom';});
    const observer=new ResizeObserver(()=>map.invalidateSize({animate:false}));observer.observe($('#essentials-map'));map.on('unload',()=>observer.disconnect());
  }
  function setView(view){state.view=view;state.night=view==='night';document.body.classList.toggle('is-night',state.night);update();if(view==='saved')openList(locations.filter(r=>saved.includes(r.key)),t('Saved places','შენახული ადგილები'),true);}
  function dateLabel(value){const d=new Date(value);return Number.isFinite(d.getTime())?d.toLocaleDateString(lang==='ka'?'ka-GE':'en-GB'):t('Date unknown','თარიღი უცნობია');}
  function update(){
    if(!map)return;
    $$('.e-category').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category===state.category)));$$('[data-service]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.service===state.service)));$$('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===state.view)));
    $('.e-money').hidden=state.category!=='money';
    filtered=locations.filter(r=>WemoEssentialsPolicy.matches(r,{...state,saved:state.view==='saved'?saved:null}));
    visible=filtered.filter(r=>map.getBounds().contains([r.lat,r.lng]));
    markers.clearLayers();
    const clusters=WemoBankMap.clusterLocations(filtered,r=>map.project([r.lat,r.lng],map.getZoom()),52);
    for(const group of clusters){if(!map.getBounds().pad(.15).contains([group.lat,group.lng]))continue;const many=group.locations.length>1;const marker=L.marker([group.lat,group.lng],{keyboard:true,title:many?t(`${group.locations.length} locations` ,`${group.locations.length} ლოკაცია`):address(group.locations[0]),icon:L.divIcon({className:'e-pin-wrapper',html:many?`<span class="e-cluster">${group.locations.length}</span>`:`<span class="e-pin">${icon(services[group.locations[0].type][2])}</span>`,iconSize:many?[43,43]:[36,43],iconAnchor:many?[21.5,21.5]:[18,43]})}).addTo(markers);marker.on('click',()=>{if(!many)openDetail(group.locations[0]);else if(map.getZoom()>=18)openList(group.locations,t('Locations here','ლოკაციები აქ'));else map.setView([group.lat,group.lng],Math.min(18,map.getZoom()+2),{animate:false});});}
    const category=categories.find(c=>c[0]===state.category);$('.e-map-badge').textContent=state.night?t('GEORGIA NIGHT · VERIFIED 24/7 ONLY','ღამის საქართველო · მხოლოდ გადამოწმებული 24/7'):t('YOUR EVERYDAY, MAPPED','ყოველდღიური სერვისები რუკაზე');
    let title,description;
    if(!loaded){title=t('Finding your essentials…','ლოკაციების ჩატვირთვა…');description=t('Loading the bank directories.','ბანკების ლოკაციები იტვირთება.');}
    else if(state.category!=='money'){title=t(`${category[1]} are coming`,`${category[2]} მალე დაემატება`);description=t('We’re building reliable coverage. No locations are connected in this category yet.','ამ კატეგორიაში ლოკაციები ჯერ არ არის დამატებული.');}
    else if(failures.has(sourceKey())){title=t('Locations couldn’t load','ლოკაციები ვერ ჩაიტვირთა');description=t('Check your connection and try again.','შეამოწმე კავშირი და სცადე ხელახლა.');}
    else if(state.night&&!filtered.length){title=t('Night essentials, verified first.','ღამის სერვისები — გადამოწმებით.');description=t('No locations meet our 24/7 verification standard yet. Browse the daytime directory below.','24/7 წვდომა ჯერ არ არის გადამოწმებული. ნახე ყველა ლოკაცია.');}
    else if(!filtered.length){title=t('No matching places','ლოკაცია ვერ მოიძებნა');description=t('Try another address, service or category.','სცადე სხვა მისამართი, სერვისი ან კატეგორია.');}
    else{title=visible.length?t(`${visible.length} ${serviceName(state.service)} in this area`,`${visible.length} ${serviceName(state.service)} ამ არეალში`):t('No locations in this view','ამ არეალში ლოკაცია არ არის');description=providerName()+t(' · choose a pin or browse the list.',' · აირჩიე პინი ან ნახე სია.');}
    $('.e-summary').innerHTML=`<div class="e-summary-top"><span class="e-summary-icon">${icon(state.night?'moon':state.category)}</span><div><h2>${escape(title)}</h2><p>${escape(description)}</p></div></div><div class="e-summary-actions">${failures.has(sourceKey())&&state.category==='money'?`<button class="e-primary" data-retry>${t('Try again','ხელახლა ცდა')}</button>`:state.night||state.category!=='money'?`<button class="e-primary" data-day>${t('Browse money services','ფინანსური სერვისები')}${icon('arrow')}</button>`:`<button class="e-primary" data-list ${!visible.length?'disabled':''}>${icon('map')}${t('View list','სიის ნახვა')}</button><button class="e-secondary" data-show ${!filtered.length?'disabled':''}>${t('Show all','ყველას ნახვა')}${icon('arrow')}</button>`}</div><p class="e-source">${state.night?t('Verified hours + public access. Unknown hours stay out.','გადამოწმებული საათები და წვდომა. უცნობი საათები არ შედის.'):state.category==='money'?`${providers[state.provider].short} ${t('snapshot','მონაცემები')} · ${escape(dateLabel(sources[sourceKey()]?.updatedAt))} · ${t('Not live availability','ხელმისაწვდომობა არ ახლდება პირდაპირ')}`:t('Coverage preview · no sample businesses','დაფარვის პრევიუ · გამოგონილი ლოკაციების გარეშე')}</p>`;
    $('[data-list]')?.addEventListener('click',()=>openList(visible,t('In this map area','რუკის ამ არეალში')));
    $('[data-show]')?.addEventListener('click',()=>{if(filtered.length){$('.e-city').value='custom';map.fitBounds(L.latLngBounds(filtered.map(r=>[r.lat,r.lng])),{padding:[50,70],maxZoom:16,animate:false});}});
    $('[data-day]')?.addEventListener('click',()=>{state.category='money';state.query='';$('.e-search input').value='';setView('map');});
    $('[data-retry]')?.addEventListener('click',load);
  }
  function openDialog(title,body){const dialog=$('.e-dialog');if(!dialog.open)dialogReturn=document.activeElement;dialog.innerHTML=`<div class="e-dialog-header"><h2 id="e-dialog-title">${escape(title)}</h2><button class="e-close" aria-label="${t('Close','დახურვა')}">${icon('close')}</button></div>${body}`;$('.e-close').onclick=closeDialog;if(!dialog.open)dialog.showModal();}
  function closeDialog(){$('.e-dialog').close();}
  function openList(rows,title,isSaved=false){
    let count=40;
    const render=()=>{
      const introduction=isSaved?`<p>${t('Saved on this device. No sign-in needed.','ინახება ამ მოწყობილობაზე. შესვლა საჭირო არ არის.')}</p>`:'';
      const items=rows.slice(0,count).map(r=>`<button class="e-result" data-location="${escape(r.key)}">${icon(services[r.type][2])}<span><strong>${providerName(r.provider)} · ${serviceName(r.type)}</strong><small>${escape(address(r))}</small></span></button>`).join('');
      const more=rows.length>count?`<button class="e-secondary e-more" data-more>${t('Show more','მეტის ნახვა')} (${rows.length-count})</button>`:'';
      const empty=`<p>${t('Nothing here yet. Open a map pin and save a place for later.','ჯერ არაფერია. გახსენი პინი და შეინახე ლოკაცია.')}</p>`;
      openDialog(title,introduction+(rows.length?`<div class="e-location-list">${items}</div>${more}`:empty));
      $$('[data-location]').forEach(b=>b.onclick=()=>openDetail(rows.find(r=>r.key===b.dataset.location)));
      $('[data-more]')?.addEventListener('click',()=>{count+=40;render();});
    };render();
  }
  function openDetail(r){
    const isSaved=saved.includes(r.key),verified=WemoEssentialsPolicy.nightEligible(r);
    const sourceHours=(lang==='ka'?r.hoursKa:r.hoursEn)||[];
    const nearby=(lang==='ka'?r.nearbyKa:r.nearbyEn)||r.nearbyEn||r.nearbyKa;
    openDialog(`${providerName(r.provider)} · ${serviceName(r.type)}`,`<span class="e-detail-badge">${verified?t('Verified 24/7','გადამოწმებული 24/7'):t('24/7 access not verified','24/7 წვდომა არ არის გადამოწმებული')}</span><p>${escape(address(r))}</p>${nearby?`<p>${escape(nearby)}</p>`:''}<div class="e-detail-facts">${sourceHours.length?`<p>${t('Provider-listed hours','ბანკის მიერ მითითებული საათები')}:<br>${sourceHours.map(h=>escape(`${h.day}: ${h.start}–${h.end}`)).join('<br>')}</p>`:''}<p>${t('Provider','პროვაიდერი')}: ${providerName(r.provider)}</p><p>${t('Directory updated','მონაცემები განახლდა')}: ${escape(dateLabel(sources[sourceKey(r.provider,r.type)]?.updatedAt))}</p><p>${r.fullTime?t('Provider reports 24/7. Overnight public access still needs verification.','ბანკის მიხედვით — 24/7. ღამის წვდომას გადამოწმება სჭირდება.'):t('Opening hours are not verified. Check access before travelling.','სამუშაო საათები არ არის გადამოწმებული.')}</p>${r.currencies?.length?`<p>${t('Listed currencies','მითითებული ვალუტები')}: ${escape(r.currencies.join(', '))}</p>`:''}<p>${t('This directory does not confirm cash levels or machine uptime.','მონაცემები არ ადასტურებს ნაღდი ფულის მარაგს ან აპარატის მუშაობას.')}</p></div><div class="e-summary-actions"><a class="e-primary" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(r.lat+','+r.lng)}" target="_blank" rel="noopener">${icon('arrow')}${t('Directions','მარშრუტი')}</a><button class="e-secondary" data-save aria-pressed="${isSaved}">${icon('save')}${isSaved?t('Saved','შენახულია'):t('Save','შენახვა')}</button></div><p><a href="${escape(providers[r.provider].url)}" target="_blank" rel="noopener">${providerName(r.provider)} · ${t('Official website','ოფიციალური ვებსაიტი')}</a></p>`);
    $('[data-save]').onclick=()=>{const next=saved.includes(r.key)?saved.filter(key=>key!==r.key):[...saved,r.key];if(persist('wemo-essentials-saved',next)){saved=next;openDetail(r);update();}};
  }
  async function load(){
    loaded=false;failures.clear();update();
    await Promise.all(Object.entries(providers).flatMap(([provider,config])=>config.services.map(async type=>{
      const key=sourceKey(provider,type);
      try{
        const response=await fetch(`assets/data/${provider}-${type}.json`,{signal:AbortSignal.timeout(10000)});
        if(!response.ok)throw Error('Unavailable');const data=await response.json();
        if(data.type!==type||!Array.isArray(data.locations)||!data.locations.length||(provider==='tbc'&&data.provider!=='tbc'))throw Error('Invalid source');
        const rows=WemoBankMap.cleanLocations(data.locations);
        if(!rows.length)throw Error('No valid locations');
        sources[key]={...data,locations:rows.map(r=>({...r,provider,type,key:`${provider}:${type}:${r.id}`}))};
      }catch{failures.add(key);delete sources[key];}
    })));
    locations=Object.values(sources).flatMap(s=>s.locations);loaded=true;update();
  }
  window.addEventListener('storage',event=>{if(event.key==='wemo-essentials-saved'){const data=read(event.key,[]);saved=Array.isArray(data)?data.filter(x=>typeof x==='string'):[];update();}});
  shell();initMap();update();load();
})();
