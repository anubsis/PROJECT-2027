/* Server-backed state is kept in memory, never mixed with browser-only demo data. */
(() => {
  const enabled=window.WEMO_SERVER===true;
  const B=window.WemoBackend={enabled,user:null,saved:[],ownerState:null,bookings:[],businesses:[],syncing:false,epoch:0};
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  B.uid=()=>typeof crypto.randomUUID==='function'?crypto.randomUUID():Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
  B.api=async(path,method='GET',data)=>{
    let response;try{response=await fetch('/api'+path,{method,credentials:'same-origin',headers:data?{'Content-Type':'application/json'}:{},body:data?JSON.stringify(data):undefined,signal:AbortSignal.timeout(10000)});}catch{throw Object.assign(new Error('offline'),{code:'offline'});}
    let result;try{result=await response.json();}catch{throw Object.assign(new Error('server_error'),{code:'server_error'});}
    if(!response.ok){
      if(response.status===401&&result.error==='sign_in'&&B.user){
        B.epoch++;
        B.accept({user:null,saved:[],ownerState:null,bookings:[]});
      }
      throw Object.assign(new Error(result.error||'server_error'),{code:result.error,status:response.status});
    }
    if(method!=='GET'&&path!=='/recommendations')B.epoch++;
    return result;
  };
  B.catalog=()=>{
    if(!enabled)return;const places=window.WEMO_PLACES;if(!places)return;
    for(let i=places.length-1;i>=0;i--)if(places[i].ownerManaged)places.splice(i,1);
    for(const {business:b} of B.businesses){
      const coordinates=b.lat && b.lng && [b.lat,b.lng].every(value=>Number.isFinite(Number(value)))
        ? [Number(b.lat),Number(b.lng)] : null;
      places.push({id:b.id,name:{en:b.name,ka:b.name},category:b.category,location:{en:b.address,ka:b.address},
        description:b.description,amenities:b.amenities,coordinates,price:b.prices||(b.pricePerPerson?`₾${b.pricePerPerson}`:''),image:b.cover,
        detailPage:'business.html?business='+encodeURIComponent(b.id)+'#public',ownerManaged:true});
    }
  };
  B.accept=data=>{
    const accountChanged=B.user?.id!==data.user?.id;
    const savedChanged=JSON.stringify(B.saved)!==JSON.stringify(data.saved);
    const catalogChanged=Boolean(data.businesses && JSON.stringify(B.businesses)!==JSON.stringify(data.businesses));
    Object.assign(B,data);
    if(catalogChanged)B.catalog();
    window.dispatchEvent(new CustomEvent('wemo:sync',{detail:{accountChanged,savedChanged,catalogChanged}}));
  };
  B.refresh=async(full=true)=>{
    if(!enabled||B.syncing)return;
    B.syncing=true;
    const epoch=B.epoch;
    try{
      const data=await B.api(full?'/bootstrap':'/account-state');
      if(B.epoch===epoch)B.accept(data);
      window.dispatchEvent(new CustomEvent('wemo:connection',{detail:{ok:true}}));
    }catch(error){
      window.dispatchEvent(new CustomEvent('wemo:connection',{detail:{ok:false}}));
      throw error;
    }finally{B.syncing=false;}
  };
  B.ready=enabled?B.refresh():Promise.resolve();B.ready.catch(()=>{});
  B.publicId=()=>new URLSearchParams(location.search).get('business');
  B.businessState=()=>B.publicId()?B.businesses.find(s=>s.business.id===B.publicId()):B.ownerState;
  B.saveBusiness=async (state,publication)=>{const result=await B.api('/business','PUT',{...state,publication});B.ownerState=result.ownerState;return structuredClone(result.ownerState);};
  B.availability=(businessId,listingId,date,time)=>B.api('/availability?'+new URLSearchParams({businessId,listingId,date,time}));
  B.updateBooking=async(id,changes,previous)=>{
    const result=await B.api('/bookings/'+encodeURIComponent(id),'PATCH',{...(typeof changes==='string'?{status:changes}:changes),previous});
    if(result.ownerState)B.ownerState=result.ownerState;if(result.bookings)B.bookings=result.bookings;
    return structuredClone(result.ownerState||result.bookings);
  };
  B.requireAccount=()=>{if(B.user)return true;location.href='account.html?next='+encodeURIComponent(location.pathname+location.search+location.hash);return false;};
  let saveQueue=Promise.resolve();
  B.toggleSaved=id=>{
    const account=B.user?.id;
    const operation=saveQueue.then(async()=>{
      if(!account||account!==B.user?.id)throw Object.assign(new Error('sign_in'),{code:'sign_in'});
      const result=await B.api('/saved','PUT',{id,saved:!B.saved.includes(id)});
      if(account!==B.user?.id)throw Object.assign(new Error('sign_in'),{code:'sign_in'});
      B.saved=result.saved;
      return B.saved.includes(id);
    });
    saveQueue=operation.catch(()=>{});
    return operation;
  };
  B.ownerCards=page=>{
    const ka=window.WemoI18n?.lang==='ka';const today=new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Tbilisi'});
    return B.businesses.flatMap(s=>s.listings.filter(l=>l.active&&l.end>=today&&(page==='events'?l.type==='Event':l.type!=='Event')).map(l=>`<article class="place-card"><a class="place-card__image" href="business.html?business=${encodeURIComponent(s.business.id)}#public"><img src="${esc(l.image)}" alt="${esc(l.title)}"><span class="place-tier">${esc(ka?({Offer:'შეთავაზება',Event:'ღონისძიება',Experience:'გამოცდილება'}[l.type]):l.type)}</span></a><div class="place-card__body"><span class="tag">${esc(s.business.name)}</span><a href="business.html?business=${encodeURIComponent(s.business.id)}#public"><h3>${esc(l.title)}</h3></a><p class="meta">${esc(l.start)} – ${esc(l.end)}</p><p class="rating">₾${Number(l.price)} / ${ka?'სტუმარი':'guest'}</p></div></article>`)).join('');
  };
  if(enabled){
    window.WemoOwnerContent={cards:B.ownerCards};
    const fast = document.body.dataset.page==='atlas' || document.body.dataset.page==='business';
    setInterval(()=>{if(!document.hidden&&B.user)B.refresh(false).catch(()=>{});},fast?3000:30000);
    window.addEventListener('focus',()=>B.refresh().catch(()=>{}));
    window.addEventListener('pageshow',event=>{if(event.persisted)B.refresh().catch(()=>{});});
  }
})();
