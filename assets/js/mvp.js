(() => {
  const KEY = 'wemo-atlas-mvp-v1';

  const copy = {
    en: {
      country: 'Georgia', eyebrow: 'WEMO AI', title: 'What should we plan?', guide: 'Your local guide',
      intro: 'Ask for a day, a route, a meal or a complete trip. This preview plans with trusted local knowledge.',
      placeholder: 'Ask Wemo anything.', send: 'Send message', save: 'Save to Atlas', saved: 'Saved in Atlas',
      thinking: 'Wemo prepared a simple starting point',
      prompts: { day: 'Plan one day in Batumi', food: 'Where should I eat in Tbilisi?', nature: 'Find nature near me', tonight: 'What is happening tonight?' },
      atlasEyebrow: 'YOUR TRAVEL MEMORY', atlasTitle: 'Atlas', atlasSub: 'Trips, bookings and every idea Wemo keeps with you.',
      featured: 'NEXT TRIP', openTrip: 'Open trip', days: 'days', budget: 'Budget', ready: 'ready',
      filters: { all: 'All', trips: 'Trips', bookings: 'Bookings', places: 'Places', history: 'History' },
      trips: 'Trips', tripsSub: 'Multi-day plans built with Wemo', bookings: 'AI bookings', bookingsSub: 'Your reservations in one calm view',
      places: 'Saved ideas', placesSub: 'Places and suggestions worth keeping', history: 'Wemo history', historySub: 'Ideas stay here even when you do not save them',
      resume: 'Continue chat', confirmed: 'Confirmed', pending: 'Pending', planned: 'Planned', savedPlace: 'Saved place',
      emptyPlaces: 'Save a Wemo suggestion or tap a heart anywhere to see it here.'
    },
    ka: {}
  };

  Object.assign(copy.en,{atlasAdded:'Saved to Atlas',atlasRemoved:'Removed from Atlas'});
  Object.assign(copy.ka,{"country":"საქართველო","eyebrow":"WEMO AI","title":"რას დავგეგმავთ?","guide":"შენი ადგილობრივი მეგზური","intro":"მკითხე დღის, მარშრუტის, კვების ან სრული მოგზაურობის შესახებ. ეს დემო სანდო ადგილობრივი ცოდნით გეგმავს.","placeholder":"ჰკითხე Wemo-ს ყველაფერი…","send":"შეტყობინების გაგზავნა","save":"ატლასში შენახვა","saved":"ატლასშია","thinking":"Wemo-მ მარტივი საწყისი გეგმა მოამზადა","prompts":{"day":"დამიგეგმე ერთი დღე ბათუმში","food":"სად ვჭამო დღეს თბილისში?","nature":"მირჩიე ბუნება ჩემთან ახლოს","tonight":"რა ხდება ამ საღამოს?"},"atlasEyebrow":"შენი მოგზაურობის მეხსიერება","atlasTitle":"ატლასი","atlasSub":"მოგზაურობები, ჯავშნები და ყველა იდეა, რომელსაც Wemo შენთან ინახავს.","featured":"შემდეგი მოგზაურობა","openTrip":"გეგმის გახსნა","days":"დღე","budget":"ბიუჯეტი","ready":"მზადაა","filters":{"all":"ყველა","trips":"გეგმები","bookings":"ჯავშნები","places":"ადგილები","history":"ისტორია"},"trips":"მოგზაურობები","tripsSub":"Wemo-სთან ერთად შექმნილი მრავალდღიანი გეგმები","bookings":"AI ჯავშნები","bookingsSub":"ყველა დაჯავშნა ერთ მშვიდ ხედში","places":"შენახული იდეები","placesSub":"ადგილები და რჩევები, რომელთა დამახსოვრებაც ღირს","history":"Wemo-ს ისტორია","historySub":"იდეები აქ რჩება, მაშინაც კი თუ არ შეგინახავს","resume":"ჩატის გაგრძელება","confirmed":"დადასტურებული","pending":"მოლოდინში","planned":"დაგეგმილი","savedPlace":"შენახული ადგილი","emptyPlaces":"შეინახე Wemo-ს რჩევა ან დააჭირე გულს ნებისმიერ ადგილას.","disclaimer":"ინტერაქტიული frontend MVP · გეგმები და ჯავშნები სიმულირებულია","atlasAdded":"ატლასში შენახულია","atlasRemoved":"ატლასიდან წაიშალა"});
  const kaByEn={"One easy day in Batumi":"ერთი მარტივი დღე ბათუმში","Start by the old city, slow down at the sea and finish with sunset food.":"დაიწყე ძველ ქალაქში, შეანელე ზღვის პირას და დღე მზის ჩასვლის ვახშმით დაასრულე.","Old Batumi coffee":"ყავა ძველ ბათუმში","Boulevard bicycle loop":"ველოსეირნობა ბულვარზე","Kvariati sunset table":"ვახშამი კვარიათში","From ₾145 per person":"₾145-დან ერთ ადამიანზე","A thoughtful Tbilisi table":"კარგად შერჩეული თბილისური სუფრა","A neighbourhood-first food route: bakery, modern Georgian lunch and a small wine bar.":"უბნებზე აწყობილი კვების გზა: საცხობი, თანამედროვე ქართული სადილი და პატარა ღვინის ბარი.","Morning bakery in Chugureti":"დილის საცხობი ჩუღურეთში","Lunch near Dry Bridge":"სადილი მშრალ ხიდთან","Sololaki wine bar":"სოლოლაკის ღვინის ბარი","Around ₾110 per person":"დაახლოებით ₾110 ერთ ადამიანზე","A quiet nature reset":"მშვიდი დღე ბუნებაში","A low-stress route with an easy trail, a local lunch and time for the view.":"მარტივი მარშრუტი მსუბუქი ბილიკით, ადგილობრივი სადილით და ხედისთვის საკმარისი დროით.","Easy forest trail":"მსუბუქი ტყის ბილიკი","Village lunch stop":"სადილი სოფელში","Golden-hour viewpoint":"ხედი ოქროს საათზე","From ₾90 plus transport":"₾90-დან, ტრანსპორტის გარეშე","Tonight, without rushing":"ეს საღამო, აუჩქარებლად","A warm dinner, live music and one late stop selected by distance.":"თბილი ვახშამი, ცოცხალი მუსიკა და ერთი გვიანი გაჩერება მანძილის მიხედვით.","Early local dinner":"ადრეული ადგილობრივი ვახშამი","Courtyard live set":"ცოცხალი მუსიკა ეზოში","Late dessert nearby":"გვიანი დესერტი ახლოს","Around ₾85 per person":"დაახლოებით ₾85 ერთ ადამიანზე","A first plan for your request":"შენი მოთხოვნის პირველი გეგმა","This MVP prepared a balanced starting point. Refine dates, people and budget in your next message.":"MVP-მ დაბალანსებული საწყისი გეგმა მოამზადა. შემდეგ შეტყობინებაში დააზუსტე თარიღები, ადამიანების რაოდენობა და ბიუჯეტი.","Confirm location and timing":"ლოკაციისა და დროის დაზუსტება","Build a simple route":"მარტივი მარშრუტის აწყობა","Save the best options":"საუკეთესო ვარიანტების შენახვა","Budget split available in the next step":"შემდეგ ეტაპზე ბიუჯეტის გაყოფაც შეიძლება","A relaxed first evening in Tbilisi":"მშვიდი პირველი საღამო თბილისში","Nature close to Kutaisi":"ბუნება ქუთაისთან ახლოს","Old Tbilisi slow afternoon":"ძველი თბილისის მშვიდი შუადღე","Sulphur baths · Sololaki · dinner":"გოგირდის აბანოები · სოლოლაკი · ვახშამი","Small cellar near Telavi":"პატარა მარანი თელავთან","Family tasting · advance call advised":"საოჯახო დეგუსტაცია · წინასწარი ზარი სასურველია","Kakheti harvest route":"კახეთის რთველის მარშრუტი","Tbilisi → Telavi → Sighnaghi":"თბილისი → თელავი → სიღნაღი","12–15 September":"12–15 სექტემბერი","Batumi coast weekend":"ბათუმის სანაპირო — უიქენდი","Old town · coast · botanical garden":"ძველი ქალაქი · სანაპირო · ბოტანიკური ბაღი","4–5 October":"4–5 ოქტომბერი","Telavi design stay":"დიზაინ-სასტუმრო თელავში","13 Sep · 2 guests":"13 სექტ · 2 სტუმარი","Vineyard dinner":"ვახშამი ვენახში","14 Sep · 19:30":"14 სექტ · 19:30","Private route transfer":"პირადი ტრანსფერი მარშრუტზე","12 Sep · Tbilisi pickup":"12 სექტ · თბილისიდან"};

  const localized = (value, lang) => value && typeof value === 'object' && !Array.isArray(value) ? (value[lang] || value.en || '') : value;

  function responseFor(key, custom) {
    const responses = {
      day: {
        title: { en: 'One easy day in Batumi' },
        summary: { en: 'Start by the old city, slow down at the sea and finish with sunset food.' },
        stops: [{ en: 'Old Batumi coffee' }, { en: 'Boulevard bicycle loop' }, { en: 'Kvariati sunset table' }],
        budget: { en: 'From ?145 per person' }
      },
      food: {
        title: { en: 'A thoughtful Tbilisi table' },
        summary: { en: 'A neighbourhood-first food route: bakery, modern Georgian lunch and a small wine bar.' },
        stops: [{ en: 'Morning bakery in Chugureti' }, { en: 'Lunch near Dry Bridge' }, { en: 'Sololaki wine bar' }],
        budget: { en: 'Around ?110 per person' }
      },
      nature: {
        title: { en: 'A quiet nature reset' },
        summary: { en: 'A low-stress route with an easy trail, a local lunch and time for the view.' },
        stops: [{ en: 'Easy forest trail' }, { en: 'Village lunch stop' }, { en: 'Golden-hour viewpoint' }],
        budget: { en: 'From ?90 plus transport' }
      },
      tonight: {
        title: { en: 'Tonight, without rushing' },
        summary: { en: 'A warm dinner, live music and one late stop selected by distance.' },
        stops: [{ en: 'Early local dinner' }, { en: 'Courtyard live set' }, { en: 'Late dessert nearby' }],
        budget: { en: 'Around ?85 per person' }
      }
    };
    if (key !== 'custom') return responses[key] || responses.day;
    return {
      title: { en: 'A first plan for your request' },
      summary: { en: 'This MVP prepared a balanced starting point. Refine dates, people and budget in your next message.' },
      stops: [{ en: 'Confirm location and timing' }, { en: 'Build a simple route' }, { en: 'Save the best options' }],
      budget: { en: 'Budget split available in the next step' },
      request: custom || ''
    };
  }

  function seed() {
    return {
      conversations: [
        { id: 'history-tbilisi', demo: true, createdAt: 1723305600000, prompt: { en: 'A relaxed first evening in Tbilisi' }, response: responseFor('tonight'), saved: false },
        { id: 'history-nature', demo: true, createdAt: 1723219200000, prompt: { en: 'Nature close to Kutaisi' }, response: responseFor('nature'), saved: false }
      ],
      suggestions: [
        { id: 'suggestion-sulphur', title: { en: 'Old Tbilisi slow afternoon' }, sub: { en: 'Sulphur baths · Sololaki · dinner' }, icon: 'pin' },
        { id: 'suggestion-wine', title: { en: 'Small cellar near Telavi' }, sub: { en: 'Family tasting · advance call advised' }, icon: 'utensils' }
      ],
      trips: [
        {
          id: 'trip-kakheti', title: { en: 'Kakheti harvest route' },
          sub: { en: 'Tbilisi  Telavi  Sighnaghi' }, days: 4, budget: '?1,240', progress: 72,
          dates: { en: '12-15 September' },
          image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1000&q=82'
        },
        {
          id: 'trip-batumi', title: { en: 'Batumi coast weekend' },
          sub: { en: 'Old town · coast · botanical garden' }, days: 2, budget: '?620', progress: 46,
          dates: { en: '4-5 October' },
          image: 'https://images.unsplash.com/photo-1565008576549-57569a49371d?auto=format&fit=crop&w=900&q=82'
        }
      ],
      bookings: [
        { id: 'booking-stay', icon: 'bed', title: { en: 'Telavi design stay' }, meta: { en: '13 Sep · 2 guests' }, status: 'confirmed' },
        { id: 'booking-table', icon: 'utensils', title: { en: 'Vineyard dinner' }, meta: { en: '14 Sep · 19:30' }, status: 'pending' },
        { id: 'booking-driver', icon: 'map', title: { en: 'Private route transfer' }, meta: { en: '12 Sep · Tbilisi pickup' }, status: 'planned' }
      ]
    };
  }

  const stateKey=()=>window.WemoBackend?.enabled?KEY+'-account-'+(WemoBackend.user?.id||'guest'):KEY;
  function getState() {
    try {
      const stored = JSON.parse(localStorage.getItem(stateKey()));
      if (stored && Array.isArray(stored.conversations) && Array.isArray(stored.trips)) return stored;
    } catch {}
    const fresh = seed();
    localStorage.setItem(stateKey(), JSON.stringify(fresh));
    return fresh;
  }

  function setState(state) {
    localStorage.setItem(stateKey(), JSON.stringify(state));
  }

  function toggleConversation(id) {
    const state = getState();
    const item = state.conversations.find((entry) => entry.id === id);
    if (item) item.saved = !item.saved;
    setState(state);
    return Boolean(item && item.saved);
  }

  function wemoPage(ctx) {
    const ka = ctx.i18n.lang==='ka', t = (en,ge) => ka ? ge : en;
    document.title = t('Wemo recommendations','Wemo რეკომენდაციები');
    const form = window.WemoBackend?.enabled
      ? `<form class="discovery-form" data-ai-recommend>
          <label>${t('City or area','ქალაქი ან უბანი')}<input name="location" maxlength="100" placeholder="${t('e.g. Batumi','მაგ. ბათუმი')}"></label>
          <label>${t('Category','კატეგორია')}<select name="category">${window.WEMO_CATEGORIES.map(key=>`<option value="${key}">${ctx.i18n.s(key)}</option>`).join('')}</select></label>
          <label>${t('Max per person (GEL)','მაქსიმუმი ერთ ადამიანზე (₾)')}<input name="budget" type="number" inputmode="decimal" min="0" max="100000" step="0.01"></label>
          <label>${t('Required amenities','აუცილებელი სერვისები')}<input name="preferences" maxlength="250" placeholder="${t('e.g. Wi-Fi, parking','მაგ. Wi-Fi, პარკინგი')}"></label>
          <button class="primary" type="submit">${t('Find matches','შედეგების ნახვა')}</button>
        </form><div data-ai-results aria-live="polite"></div>`
      : `<p>${t('Recommendations are available in the connected Wemo app.','რეკომენდაციები ხელმისაწვდომია Wemo-ს სერვერთან კავშირისას.')}</p><a class="primary" href="search-results.html">${t('Browse places','ადგილების ნახვა')}</a>`;
    return `${ctx.topBar()}<main class="page utility-page"><h1 class="page-title">${document.title}</h1>
      <p>${t('Find published places that fit your plans. Add any budget or amenities you need.','იპოვეთ თქვენი გეგმებისთვის შესაფერისი გამოქვეყნებული ადგილები. მიუთითეთ ბიუჯეტი ან საჭირო სერვისები.')}</p>${form}</main>${ctx.renderNav()}`;
  }

  async function requestRecommendations(event) {
    event.preventDefault();
    const form = event.currentTarget, button = form.querySelector('button');
    const results = document.querySelector('[data-ai-results]');
    const t = (en,ge) => window.WemoI18n.lang==='ka' ? ge : en;
    const esc = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    button.disabled = true;
    results.textContent = t('Finding matching places…','შესაფერისი ადგილები იძებნება…');
    try {
      const criteria = Object.fromEntries(new FormData(form));
      const data = await WemoBackend.api('/recommendations','POST',criteria);
      if (data.status==='clarify') {
        const field = form.elements[data.field];
        field?.focus();
        results.textContent = {
          location:t('Which city or area should I search?','რომელ ქალაქში ან უბანში მოვძებნო?'),
          budget:t('What is your maximum budget per person in GEL?','რამდენი ლარია თქვენი მაქსიმალური ბიუჯეტი ერთ ადამიანზე?'),
          category:t('What kind of place are you looking for?','რა ტიპის ადგილს ეძებთ?')
        }[data.field];
      } else if (data.status==='empty') {
        results.textContent = t('No published places match all of those requirements.','ამ მოთხოვნებს არც ერთი გამოქვეყნებული ადგილი არ შეესაბამება.');
      } else {
        const money = new Intl.NumberFormat(t('en-GE','ka-GE'),{style:'currency',currency:'GEL'});
        results.innerHTML = `<div class="atlas-ideas">${data.places.map(place=>{
          const reasons = [place.address,window.WemoI18n.s(place.category)];
          if (criteria.budget && place.pricePerPerson!==null) reasons.push(t('Listed typical price: ','მითითებული საშუალო ფასი: ')+money.format(place.pricePerPerson));
          if (place.preferences.length) reasons.push(t('Listed amenities: ','მითითებული სერვისები: ')+place.preferences.join(', '));
          return `<article class="atlas-idea"><div><h3><a href="${esc(place.href)}">${esc(place.name)}</a></h3><p>${esc(reasons.join(' · '))}</p></div></article>`;
        }).join('')}</div>`;
      }
    } catch {
      results.textContent = t('Recommendations could not load. Try again.','რეკომენდაციები ვერ ჩაიტვირთა. სცადეთ ხელახლა.');
    } finally { button.disabled=false; }
  }

  function sectionTitle(title, sub) {
    return '<div class="atlas-section__head"><div><h2>' + title + '</h2><p>' + sub + '</p></div></div>';
  }

  // Read the same booking records the owner manages; never copy their status into Atlas.
  function atlasBookingCards(ctx, state = getState()) {
    const ka = ctx.i18n.lang === 'ka';
    const statuses = { New: 'pending', Upcoming: 'confirmed', Completed: 'completed', Cancelled: 'cancelled' };
    const labels = ka
      ? {pending:'მოლოდინში',confirmed:'დადასტურებული',completed:'დასრულებული',cancelled:'გაუქმებული',planned:'დაგეგმილი'}
      : {pending:'Pending',confirmed:'Confirmed',completed:'Completed',cancelled:'Cancelled',planned:'Planned'};
    const controls=ka?{change:'დროის შეცვლა',cancel:'გაუქმება',save:'ახალი დროის მოთხოვნა',close:'დახურვა',guests:'სტუმრები'}:{change:'Change time',cancel:'Cancel',save:'Request new time',close:'Close',guests:'Guests'};
    let actual = [];
    try {
      const business = window.WemoBackend?.enabled ? {version:1,bookings:WemoBackend.bookings} : JSON.parse(localStorage.getItem('wemo-business-v1'));
      if (business?.version === 1 && Array.isArray(business.bookings)) {
        actual = business.bookings.filter(b => b && statuses[b.status] && (b.source === 'consumer' || (b.listingId && b.createdAt && typeof b.id === 'string' && !b.id.startsWith('sample-')))).map(b => ({
          id:b.id, icon:'calendar', title:b.item, status:statuses[b.status], live:true,
          meta:[b.businessName || business.business?.name, b.date, b.time, b.guests + (ka?' სტუმარი':' guests')].filter(Boolean).join(' · ')
        }));
      }
    } catch { /* Missing local business data does not affect saved Atlas plans. */ }
    const examples = (window.WemoBackend?.enabled ? [] : (state.bookings || [])).map(b => ({...b, meta:localized(b.meta, ctx.i18n.lang) + (ka?' · დემო':' · Demo')}));
    return actual.concat(examples).map(b => {
      const status = Object.hasOwn(labels,b.status) ? b.status : 'pending';
      const source=window.WemoBackend?.enabled?WemoBackend.bookings.find(item=>item.id===b.id):null,manageable=source&&['New','Upcoming'].includes(source.status);
      return '<article class="atlas-booking" data-booking-id="' + ctx.escapeHtml(b.id) + '"><span>' + ctx.icon(b.icon) + '</span><div><h3>' + ctx.escapeHtml(localized(b.title,ctx.i18n.lang)) + '</h3><p>' + ctx.escapeHtml(localized(b.meta,ctx.i18n.lang)) + '</p></div><b class="status-' + status + '">' + labels[status] + '</b>' + (manageable?'<div class="atlas-booking__actions"><button type="button" data-atlas-reschedule="'+ctx.escapeHtml(b.id)+'">'+controls.change+'</button><button type="button" data-atlas-cancel="'+ctx.escapeHtml(b.id)+'">'+controls.cancel+'</button></div><form class="atlas-booking__form" data-atlas-booking-form="'+ctx.escapeHtml(b.id)+'" hidden><label>'+controls.change+'<span><input name="date" type="date" value="'+ctx.escapeHtml(source.date)+'" required><input name="time" type="time" value="'+ctx.escapeHtml(source.time)+'" required></span></label><label>'+controls.guests+'<input name="guests" type="number" min="1" max="1000" value="'+Number(source.guests)+'" required></label><p role="alert"></p><div><button type="submit">'+controls.save+'</button><button type="button" data-atlas-reschedule="'+ctx.escapeHtml(b.id)+'">'+controls.close+'</button></div></form>':'')+'</article>';
    }).join('');
  }

  function accountAtlas(ctx) {
    const ka=ctx.i18n.lang==='ka', t=(en,ge)=>ka?ge:en;
    const places = new Map(window.WEMO_PLACES.map(place=>[place.id,place]));
    const cards = WemoStorage.get().map(id=>{
      const place = places.get(id);
      const title = place?.name[ctx.i18n.lang] || t('Unavailable place','ადგილი მიუწვდომელია');
      const href = place?.ownerManaged ? place.detailPage : place ? place.detailPage+'?place='+encodeURIComponent(id) : '';
      return `<article class="atlas-idea"><span>${ctx.icon('heart')}</span><div><h3>${href?`<a href="${ctx.escapeHtml(href)}">${ctx.escapeHtml(title)}</a>`:ctx.escapeHtml(title)}</h3>
        <p>${ctx.escapeHtml(place?.location[ctx.i18n.lang] || t('This place is no longer visible.','ეს ადგილი აღარ ჩანს.'))}</p></div>
        <button class="ai-save saved" type="button" data-save="${ctx.escapeHtml(id)}" aria-pressed="true" aria-label="${t('Remove saved place','შენახული ადგილის წაშლა')} ${ctx.escapeHtml(title)}">${ctx.icon('heart')}</button></article>`;
    }).join('');
    document.title='Atlas — Wemo';
    return `${ctx.topBar()}<main class="page atlas-page">
      <header class="atlas-title"><h1>Atlas</h1><p>${t('Your saved places and bookings.','თქვენი შენახული ადგილები და ჯავშნები.')}</p></header>
      <div class="atlas-filters" role="group" aria-label="Atlas">
        <button type="button" data-atlas-filter="all">${t('All','ყველა')}</button>
        <button type="button" data-atlas-filter="places">${t('Saved places','შენახული ადგილები')}</button>
        <button type="button" data-atlas-filter="bookings">${t('Bookings','ჯავშნები')}</button>
      </div>
      <section class="atlas-section" data-atlas-kind="places"><h2>${t('Saved places','შენახული ადგილები')}</h2>
        ${WemoBackend.user?'':`<p>${t('Guest saves stay in this browser.','სტუმრის მიერ შენახული ადგილები ამ ბრაუზერში რჩება.')}</p><a class="secondary" href="account.html?next=atlas.html">${t('Sign in','შესვლა')}</a>`}
        ${cards?`<div class="atlas-ideas">${cards}</div>`:`<div class="empty"><p>${t('No saved places yet.','ჯერ არაფერი შეგინახავთ.')}</p><a href="search-results.html">${t('Browse places','ადგილების ნახვა')}</a></div>`}
      </section>
      <section class="atlas-section" data-atlas-kind="bookings"><h2>${t('Bookings','ჯავშნები')}</h2><div class="atlas-bookings" aria-live="polite">${atlasBookingCards(ctx,{})}</div></section>
      </main>${ctx.renderNav()}`;
  }

  function atlasPage(ctx) {
    if(window.WemoBackend?.enabled)return accountAtlas(ctx);
    const lang = ctx.i18n.lang;
    const c = copy[lang];
    const state = getState();
    const featured = state.trips[0];
    const savedChats = state.conversations.filter((item) => item.saved);
    const savedIds = window.WemoStorage ? window.WemoStorage.get() : [];
    const catalog = window.WEMO_PLACES || [];
    const savedPlaces = savedIds.map((id) => {
      const place = catalog.find((entry) => entry.id === id);
      return place ? { id, title: place.name, sub: place.location, icon: 'heart' } : { id, title: { en: id.split('-').join(' '), ka: id.split('-').join(' ') }, sub: { en: c.savedPlace, ka: c.savedPlace }, icon: 'heart' };
    });
    const ideaCards = state.suggestions.concat(savedChats.map((item) => ({ id: item.id, conversation: true, title: item.response.title, sub: item.response.summary, icon: 'spark' }))).concat(savedPlaces);
    document.title = c.atlasTitle + ' - Wemo';

    return [
      ctx.topBar(c.country),
      '<main class="page atlas-page">',
        '<header class="atlas-title"><p class="eyebrow">', c.atlasEyebrow, '</p><h1>', c.atlasTitle, '</h1><p>', c.atlasSub, '</p></header>',
        '<section class="atlas-hero" style="--atlas-image:url(', featured.image, ')">',
          '<div class="atlas-hero__content"><span>', c.featured, '</span><h2>', ctx.escapeHtml(localized(featured.title, lang)), '</h2><p>', ctx.escapeHtml(localized(featured.sub, lang)), '</p>',
          '<div class="atlas-hero__meta"><b>', featured.days, ' ', c.days, '</b><b>', c.budget, ' ', featured.budget, '</b></div>',
          '<div class="atlas-progress"><i style="width:', featured.progress, '%"></i></div><small>', featured.progress, '% ', c.ready, '</small>',
          '<a href="wemo.html?conversation=history-tbilisi">', c.openTrip, ctx.icon('arrow'), '</a></div>',
        '</section>',
        '<div class="atlas-filters" role="group" aria-label="', c.atlasTitle, '">',
          Object.entries(c.filters).map(([key, label]) => '<button type="button" class="' + (key === 'all' ? 'active' : '') + '" data-atlas-filter="' + key + '">' + label + '</button>').join(''),
        '</div>',
        '<section class="atlas-section" data-atlas-kind="trips">', sectionTitle(c.trips, c.tripsSub),
          '<div class="atlas-trip-grid">', state.trips.map((trip) => [
            '<article class="atlas-trip"><img src="', trip.image, '" alt=""><div><span>', trip.days, ' ', c.days, '</span><h3>', ctx.escapeHtml(localized(trip.title, lang)), '</h3><p>', ctx.escapeHtml(localized(trip.sub, lang)), '</p><small>', ctx.icon('calendar'), ctx.escapeHtml(localized(trip.dates, lang)), ' · ', trip.budget, '</small></div></article>'
          ].join('')).join(''), '</div>',
        '</section>',
        '<section class="atlas-section" data-atlas-kind="bookings">', sectionTitle(lang === 'ka' ? 'ჯავშნები' : 'Bookings', c.bookingsSub),
          '<div class="atlas-bookings" aria-live="polite">', atlasBookingCards(ctx,state), '</div>',
        '</section>',
        '<section class="atlas-section" data-atlas-kind="places">', sectionTitle(c.places, c.placesSub),
          ideaCards.length ? '<div class="atlas-ideas">' + ideaCards.map((idea) => [
            '<article class="atlas-idea"><span>', ctx.icon(idea.icon || 'pin'), '</span><div><h3>', ctx.escapeHtml(localized(idea.title, lang)), '</h3><p>', ctx.escapeHtml(localized(idea.sub, lang)), '</p></div>',
            idea.conversation ? '<button type="button" class="ai-save saved" data-atlas-save="' + idea.id + '" aria-label="' + c.saved + '">' + ctx.icon('check') + '</button>' : '',
            '</article>'
          ].join('')).join('') + '</div>' : '<div class="empty"><p>' + c.emptyPlaces + '</p></div>',
        '</section>',
        '<section class="atlas-section" data-atlas-kind="history">', sectionTitle(c.history, c.historySub),
          '<div class="atlas-history">', state.conversations.slice().reverse().map((item) => [
            '<a href="wemo.html?conversation=', item.id, '"><span>', ctx.icon('message'), '</span><div><h3>', ctx.escapeHtml(localized(item.prompt, lang)), '</h3><p>', ctx.escapeHtml(localized(item.response.title, lang)), '</p></div><b>', c.resume, ctx.icon('chevron'), '</b></a>'
          ].join('')).join(''), '</div>',
        '</section>',
      '</main>',
      ctx.renderNav()
    ].join('');
  }

  function bind(page, actions) {
    document.querySelector('[data-ai-recommend]')?.addEventListener('submit',requestRecommendations);

    document.querySelectorAll('[data-atlas-save]').forEach((button) => button.addEventListener('click', () => {
      const saved = toggleConversation(button.dataset.atlasSave);
      actions.toast(saved ? copy[window.WemoI18n.lang].atlasAdded : copy[window.WemoI18n.lang].atlasRemoved);
      actions.render();
    }));

    if (page === 'atlas') {
      if (!bind.atlasUpdatesBound) {
        bind.atlasUpdatesBound = true;
        const refresh = () => {
          const list = document.querySelector('.atlas-bookings');
          if (!list) return;
          const html = atlasBookingCards({i18n:window.WemoI18n,icon:window.icon,escapeHtml:value=>String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))});
          if (list.innerHTML !== html) list.innerHTML = html;
        };
        bind.atlasRefresh=refresh;
        window.addEventListener('storage', e => { if (e.key === 'wemo-business-v1' || e.key === null) refresh(); });
        window.addEventListener('pageshow', refresh);
        window.addEventListener('wemo:sync', refresh);
        window.addEventListener('focus', refresh);
        document.addEventListener('click',async event=>{
          const toggle=event.target.closest('[data-atlas-reschedule]');if(toggle){const form=document.querySelector('[data-atlas-booking-form="'+CSS.escape(toggle.dataset.atlasReschedule)+'"]');if(form)form.hidden=!form.hidden;return;}
          const cancel=event.target.closest('[data-atlas-cancel]');if(!cancel)return;
          const booking=WemoBackend.bookings.find(item=>item.id===cancel.dataset.atlasCancel);if(!booking||!confirm(window.WemoI18n.lang==='ka'?'გსურთ ჯავშნის გაუქმება?':'Cancel this booking?'))return;
          cancel.disabled=true;try{await WemoBackend.updateBooking(booking.id,'Cancelled',booking.status);refresh();actions.toast(window.WemoI18n.lang==='ka'?'ჯავშანი გაუქმდა':'Booking cancelled');}catch(error){actions.toast(WemoAccount.message(error));cancel.disabled=false;}
        });
        document.addEventListener('submit',async event=>{
          const form=event.target.closest('[data-atlas-booking-form]');if(!form)return;event.preventDefault();const booking=WemoBackend.bookings.find(item=>item.id===form.dataset.atlasBookingForm),error=form.querySelector('[role="alert"]');if(!booking)return;
          const data=Object.fromEntries(new FormData(form));form.querySelector('[type="submit"]').disabled=true;error.textContent='';
          try{await WemoBackend.updateBooking(booking.id,{date:data.date,time:data.time,guests:Number(data.guests)},booking.status);refresh();actions.toast(window.WemoI18n.lang==='ka'?'ახალი დრო გაიგზავნა დასადასტურებლად':'New time sent for confirmation');}catch(reason){error.textContent=WemoAccount.message(reason);form.querySelector('[type="submit"]').disabled=false;}
        });
      }
      const setFilter = (key, animate=false) => {
        document.querySelectorAll('[data-atlas-filter]').forEach(button=>{
          const active=button.dataset.atlasFilter===key;
          button.classList.toggle('active',active);
          button.setAttribute('aria-pressed',String(active));
        });
        document.querySelectorAll('[data-atlas-kind]').forEach(section=>{
          const wasHidden=section.hidden;
          section.hidden=key!=='all'&&section.dataset.atlasKind!==key;
          if(animate&&wasHidden&&!section.hidden)window.WemoMotion.enter(section);
        });
      };
      const initial=location.hash.slice(1);
      setFilter(document.querySelector(`[data-atlas-filter="${CSS.escape(initial)}"]`)?initial:'all');
      document.querySelectorAll('[data-atlas-filter]').forEach((button) => button.addEventListener('click', () => {
        const key=button.dataset.atlasFilter;
        history.replaceState(history.state,'',key==='all'?location.pathname+location.search:'#'+key);
        setFilter(key,true);
      }));
    }
  }

  window.WemoMvp = { wemoPage, atlasPage, bind };
})();
