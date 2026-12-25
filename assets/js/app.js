(() => {
  const i18n = window.WemoI18n;
  const places = window.WEMO_PLACES;
  const categories = window.WEMO_CATEGORIES;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const text = (key) => i18n.s(key);
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[character]));
  const t = (en, ka) => i18n.lang === 'ka' ? ka : en;
  const catalog = () => window.WemoBackend?.enabled ? places.filter(place => place.ownerManaged) : places;
  const placeHref = place => place.ownerManaged ? place.detailPage : `${place.detailPage}?place=${encodeURIComponent(place.id)}`;
  const photo = (src, label = '') => `<span class="place-photo">${src ? `<img src="${escapeHtml(src)}" alt="${escapeHtml(label)}" loading="lazy" data-place-photo>` : ''}<span class="place-no-photo" aria-hidden="true">${icon('camera')}</span></span>`;
  const normalize = value => String(value ?? '').normalize('NFKC').toLowerCase().trim();
  function discoveryState(params = new URLSearchParams(location.search)) {
    const category = params.get('category');
    return {q:(params.get('q')||'').trim(),city:(params.get('city')||'').trim(),category:categories.includes(category)?category:'all'};
  }
  function discoveryLink(page, {q='',category='all',city=''} = {}) {
    const params = new URLSearchParams();
    if (q) params.set('q',q);
    if (category !== 'all') params.set('category',category);
    if (city) params.set('city',city);
    return page + (params.size ? '?' + params : '');
  }
  function matchingPlaces({q,category,city}) {
    const words = normalize(q).split(/\s+/).filter(Boolean);
    const cityLabels = Object.hasOwn(homeCities,city) ? homeCities[city] : null;
    return catalog().filter(place => {
      if (category !== 'all' && place.category !== category) return false;
      const address = normalize(Object.values(place.location).join(' '));
      if (city && ![city, ...(cityLabels ? Object.values(cityLabels) : [])].some(value => address.includes(normalize(value)))) return false;
      const searchable = normalize([Object.values(place.name).join(' '),address,place.category,
        i18n.t.en[place.category],i18n.t.ka[place.category],text(place.category),place.description,place.amenities].join(' '));
      return words.every(word => searchable.includes(word));
    });
  }

  const homePlanner = {
    date: 'today',
    customDate: '',
    city: 'tbilisi',
    intent: null
  };

  const homeCopy = {
    en: {
      title: 'Wemo — Discover Georgia', kicker: 'Your day, made simple', questionStart: 'What should we do', questionMiddle: 'in',
      intro: 'Choose a time, place, and mood. Wemo will shape a simple plan from trusted local picks.',
      ask: 'Ask Wemo for a place or plan…', food: 'Eat', fun: 'Go out', sights: 'See', stay: 'Stay',
      recommendation: 'Wemo recommends', recommendationSub: 'Curated choices for your plan', popular: 'Popular now', popularSub: 'Places people are choosing today',
      viewAll: 'View all', map: 'Open the map', mapSub: 'See what is close to your plan', mapOpen: 'Open map', nearby: '12 places around you',
      useful: 'Useful nearby', usefulSub: 'Everyday essentials, one tap away', medical: 'Pharmacy & hospital', bank: 'Bank & exchange', transport: 'Transport & fuel', wc: 'Public restroom',
      near: 'nearby', cityTitle: 'Discover everything in', citySub: 'Food, culture, sights, stays and more', cityCta: 'Open', open: 'Open now', planning: 'Planning mode', planFor: 'Your picks are tuned for', chooseDate: 'Choose a date', chooseCity: 'Choose a location', close: 'Close',
      today: 'today', tomorrow: 'tomorrow', dayAfter: 'the day after', custom: 'another date', todayOption: 'Today', tomorrowOption: 'Tomorrow', dayAfterOption: 'Day after tomorrow', customOption: 'Choose a date',
      confirm: 'Use this date', chooseOnMap: 'Choose on map', language: 'ქარ', saved: 'Saved', save: 'Save'
    },
    ka: {
      title: 'Wemo — აღმოაჩინე საქართველო', kicker: 'შენი დღე, მარტივად', questionStart: '', questionMiddle: 'რას ვაკეთებთ',
      intro: 'აირჩიე დრო, ადგილი და განწყობა — Wemo სანდო ადგილებიდან მარტივ გეგმას შეგირჩევს.',
      ask: 'ჰკითხე Wemo-ს — სად წავიდეთ?', food: 'კვება', fun: 'გართობა', sights: 'ხედები', stay: 'ღამისთევა',
      recommendation: 'Wemo-ს რჩევები', recommendationSub: 'შენთვის შერჩეული არჩევანი', popular: 'პოპულარული ახლა', popularSub: 'რას ირჩევენ სხვები დღეს',
      viewAll: 'ყველას ნახვა', map: 'აღმოაჩინე რუკაზე', mapSub: 'ნახე, რა არის შენს გეგმასთან ახლოს', mapOpen: 'რუკის გახსნა', nearby: '12 ადგილი შენ გარშემო',
      useful: 'სასარგებლო ახლოს', usefulSub: 'ყოველდღიური საჭიროებები ერთი შეხებით', medical: 'აფთიაქი და საავადმყოფო', bank: 'ბანკი და გადამცვლელი', transport: 'ტრანსპორტი და საწვავი', wc: 'საჯარო საპირფარეშო',
      near: 'ახლოს', cityTitle: 'აღმოაჩინე ყველაფერი', citySub: 'კვება, გართობა, სანახავი, განთავსება და სხვა', cityCta: 'აღმოაჩინე', open: 'ღიაა ახლა', planning: 'დაგეგმვის რეჟიმი', planFor: 'შერჩევა მორგებულია:', chooseDate: 'აირჩიე თარიღი', chooseCity: 'აირჩიე ლოკაცია', close: 'დახურვა',
      today: 'დღეს', tomorrow: 'ხვალ', dayAfter: 'ზეგ', custom: 'სხვა თარიღი', todayOption: 'დღეს', tomorrowOption: 'ხვალ', dayAfterOption: 'ზეგ', customOption: 'სხვა თარიღი',
      confirm: 'ამ თარიღის არჩევა', chooseOnMap: 'ლოკაციის არჩევა რუკაზე', language: 'EN', saved: 'შენახულია', save: 'შენახვა'
    }
  };

  const homeCities = {
    tbilisi: { en: 'Tbilisi', ka: 'თბილისში', nameEn: 'Tbilisi', nameKa: 'თბილისი' },
    batumi: { en: 'Batumi', ka: 'ბათუმში', nameEn: 'Batumi', nameKa: 'ბათუმი' },
    kutaisi: { en: 'Kutaisi', ka: 'ქუთაისში', nameEn: 'Kutaisi', nameKa: 'ქუთაისი' },
    kakheti: { en: 'Kakheti', ka: 'კახეთში', nameEn: 'Kakheti', nameKa: 'კახეთი' },
    gudauri: { en: 'Gudauri', ka: 'გუდაურში', nameEn: 'Gudauri', nameKa: 'გუდაური' }
  };

  const homeImages = {
    city: 'https://images.unsplash.com/photo-1565008576549-57569a49371d?auto=format&fit=crop&w=1000&q=82',
    food: 'https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=900&q=82',
    sea: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=82',
    night: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=900&q=82',
    stay: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=82',
    activity: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=900&q=82'
  };

  const homeCityItems = {
    tbilisi: [
      homePlannerItem('tbilisi-old-town', 'sights', 'Old Tbilisi at golden hour', 'ძველი თბილისი ოქროს საათზე', 'Sololaki · Tbilisi', 'სოლოლაკი · თბილისი', homeImages.city, 4.9, true),
      homePlannerItem('tbilisi-kitchen', 'food', 'Ezo — Georgian kitchen', 'ეზო — ქართული სამზარეულო', 'Mtatsminda · Tbilisi', 'მთაწმინდა · თბილისი', homeImages.food, 4.8, true),
      homePlannerItem('tbilisi-night', 'fun', 'Courtyard jazz evening', 'ჯაზის საღამო ეზოში', 'Chugureti · Tbilisi', 'ჩუღურეთი · თბილისი', homeImages.night, 4.7, true),
      homePlannerItem('tbilisi-stay', 'stay', 'Design stay near Rustaveli', 'დიზაინ-სასტუმრო რუსთაველთან', 'Vera · Tbilisi', 'ვერა · თბილისი', homeImages.stay, 4.8, false),
      homePlannerItem('tbilisi-lake', 'sights', 'Lisi lake sunset walk', 'ლისის ტბა მზის ჩასვლისას', 'Lisi · Tbilisi', 'ლისი · თბილისი', homeImages.activity, 4.7, true)
    ],
    batumi: [
      homePlannerItem('lighthouse-beach-bar', 'food', 'Lighthouse Beach Bar', 'Lighthouse Beach Bar', 'Kvariati · Batumi', 'კვარიათი · ბათუმი', homeImages.sea, 4.9, true, 'place-pro.html?place=lighthouse-beach-bar'),
      homePlannerItem('old-town-wine-house', 'food', 'Old Town Wine House', 'ძველი ქალაქის ღვინის სახლი', 'Old Batumi', 'ძველი ბათუმი', homeImages.food, 4.8, true, 'place.html?place=old-town-wine-house'),
      homePlannerItem('boulevard-rooftop', 'fun', 'Boulevard rooftop evening', 'საღამო ბულვარის რუფტოპზე', 'Old Boulevard · Batumi', 'ძველი ბულვარი · ბათუმი', homeImages.night, 4.7, true, 'place-pro.html?place=boulevard-rooftop'),
      homePlannerItem('san-remo', 'stay', 'San Remo city stay', 'San Remo — ქალაქში დარჩენა', 'Rustaveli Ave · Batumi', 'რუსთაველის გამზირი · ბათუმი', homeImages.stay, 4.7, false, 'place-pro.html?place=san-remo'),
      homePlannerItem('kobuleti-jet-ski', 'sights', 'Kobuleti coast escape', 'ქობულეთის სანაპირო', 'Kobuleti seafront', 'ქობულეთის სანაპირო', homeImages.activity, 4.7, true, 'place.html?place=kobuleti-jet-ski')
    ],
    kutaisi: [
      homePlannerItem('kutaisi-bagrati', 'sights', 'Bagrati & old Kutaisi', 'ბაგრატი და ძველი ქუთაისი', 'Central Kutaisi', 'ქუთაისის ცენტრი', homeImages.city, 4.8, true),
      homePlannerItem('kutaisi-table', 'food', 'Imeretian family table', 'იმერული საოჯახო სუფრა', 'White Bridge · Kutaisi', 'თეთრი ხიდი · ქუთაისი', homeImages.food, 4.8, true),
      homePlannerItem('kutaisi-cave', 'sights', 'Prometheus cave day trip', 'პრომეთეს მღვიმის ტური', 'Tskaltubo', 'წყალტუბო', homeImages.activity, 4.7, true),
      homePlannerItem('kutaisi-music', 'fun', 'Riverside live music', 'ცოცხალი მუსიკა რიონის პირას', 'Rioni · Kutaisi', 'რიონი · ქუთაისი', homeImages.night, 4.6, true),
      homePlannerItem('kutaisi-stay', 'stay', 'Old house guestroom', 'ძველი სახლის საოჯახო სასტუმრო', 'Historic Kutaisi', 'ძველი ქუთაისი', homeImages.stay, 4.8, false)
    ],
    kakheti: [
      homePlannerItem('kakheti-wine', 'food', 'Family cellar tasting', 'საოჯახო მარნის დეგუსტაცია', 'Telavi · Kakheti', 'თელავი · კახეთი', homeImages.food, 4.9, true),
      homePlannerItem('kakheti-sighnaghi', 'sights', 'Sighnaghi wall walk', 'სიღნაღის გალავანზე სეირნობა', 'Sighnaghi · Kakheti', 'სიღნაღი · კახეთი', homeImages.city, 4.8, true),
      homePlannerItem('kakheti-supra', 'fun', 'Vineyard sunset supra', 'სუფრა ვენახში მზის ჩასვლისას', 'Kvareli · Kakheti', 'ყვარელი · კახეთი', homeImages.night, 4.9, true),
      homePlannerItem('kakheti-stay', 'stay', 'Wine estate guesthouse', 'მარნის საოჯახო სასტუმრო', 'Tsinandali · Kakheti', 'წინანდალი · კახეთი', homeImages.stay, 4.8, false),
      homePlannerItem('kakheti-view', 'sights', 'Alazani valley viewpoint', 'ალაზნის ველის ხედი', 'Gombori pass', 'გომბორის უღელტეხილი', homeImages.activity, 4.9, true)
    ],
    gudauri: [
      homePlannerItem('gudauri-view', 'sights', 'Caucasus panorama', 'კავკასიონის პანორამა', 'Upper Gudauri', 'ზემო გუდაური', homeImages.activity, 4.9, true),
      homePlannerItem('gudauri-table', 'food', 'Warm mountain table', 'თბილი მთის სუფრა', 'New Gudauri', 'ახალი გუდაური', homeImages.food, 4.7, true),
      homePlannerItem('gudauri-flight', 'fun', 'Paragliding over Gudauri', 'პარაგლაიდინგი გუდაურზე', 'Kobi pass', 'კობის უღელტეხილი', homeImages.city, 4.9, true),
      homePlannerItem('gudauri-stay', 'stay', 'Alpine lodge with a view', 'ალპური სასტუმრო ხედით', 'Upper Gudauri', 'ზემო გუდაური', homeImages.stay, 4.8, false),
      homePlannerItem('gudauri-night', 'fun', 'Après-ski fireside', 'საღამო ბუხართან', 'New Gudauri', 'ახალი გუდაური', homeImages.night, 4.6, true)
    ]
  };

  function homePlannerItem(id, category, en, ka, subEn, subKa, image, rating, open, href) {
    return { id, category, name: { en, ka }, sub: { en: subEn, ka: subKa }, image, rating, open, href: href || `search-results.html?q=${encodeURIComponent(en)}` };
  }

  function icon(name) {
    return window.icon(name);
  }

  function topBar(location = 'Batumi', locationControl = false) {
    const locationMarkup = locationControl
      ? `<button type="button" class="location-pill" data-planner-open="city-dialog" aria-haspopup="dialog" aria-controls="city-dialog">${icon('pin')}<span>${escapeHtml(location)}</span></button>`
      : `<div class="location-pill" aria-label="Current location">${icon('pin')}<span>${escapeHtml(location)}</span></div>`;
    return `
      <header class="topbar">
        <a class="brand" href="index.html" aria-label="Wemo home">wemo<span>.</span></a>
        ${locationMarkup}
        <div class="top-actions">
          <button type="button" class="lang-button" data-language aria-label="${i18n.lang === 'en' ? 'ქართულ ენაზე გადასვლა' : 'Switch to English'}">
            ${i18n.lang === 'en' ? 'ქარ' : 'EN'}
          </button>
        </div>
      </header>`;
  }

  function searchField(value = '') {
    return `
      <form class="search" data-search>
        <label class="sr-only" for="place-search">${text('search')}</label>
        ${icon('search')}
        <input id="place-search" name="q" value="${escapeHtml(value)}" placeholder="${text('search')}" autocomplete="off">
      </form>`;
  }

  function placeCard(place, compact = false) {
    const name = place.name[i18n.lang];
    const location = place.location[i18n.lang];
    const saved = WemoStorage.has(place.id);
    const tier = place.isPro ? 'pro' : 'basic';
    return `
      <article class="place-card ${compact ? 'place-card--compact' : ''} place-card--${tier}">
        <a class="place-card__image" href="${placeHref(place)}" aria-label="${escapeHtml(name)}">
          ${photo(place.image)}
          ${place.ownerManaged ? '' : `<span class="place-tier">${t('Example','მაგალითი')}</span>`}
        </a>
        <div class="place-card__body">
          <span class="tag">${escapeHtml(text(place.category))}</span>
          <a href="${placeHref(place)}"><h3>${escapeHtml(name)}</h3></a>
          <p class="meta">${icon('pin')}${escapeHtml(location)}</p>
          ${place.price ? `<p class="rating">${escapeHtml(place.price)}</p>` : ''}
        </div>
        <button type="button" class="save-button ${saved ? 'saved' : ''}" data-save="${place.id}" aria-pressed="${saved}" aria-label="${saved ? t('Remove saved place','შენახული ადგილის წაშლა') : t('Save place','ადგილის შენახვა')} ${escapeHtml(name)}">
          ${icon('heart')}
        </button>
      </article>`;
  }

  function sectionHead(title, href, label = text('seeAll')) {
    return `<div class="section-head"><h2>${title}</h2>${href ? `<a href="${href}">${label} ${icon('arrow')}</a>` : ''}</div>`;
  }

  function homeT(key) { return homeCopy[i18n.lang][key]; }

  function homeDateLabel() {
    if (homePlanner.date !== 'custom') return homeT(homePlanner.date);
    if (!homePlanner.customDate) return homeT('custom');
    const date = new Date(`${homePlanner.customDate}T12:00:00`);
    if (i18n.lang === 'ka') {
      const months = ['იან', 'თებ', 'მარ', 'აპრ', 'მაი', 'ივნ', 'ივლ', 'აგვ', 'სექ', 'ოქტ', 'ნოე', 'დეკ'];
      return `${date.getDate()} ${months[date.getMonth()]}`;
    }
    return new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short' }).format(date);
  }

  function homeCityName(locative = true) {
    const city = homeCities[homePlanner.city] || homeCities.tbilisi;
    return i18n.lang === 'ka' ? (locative ? city.ka : city.nameKa) : city.nameEn;
  }

  function homePlanningMode() { return homePlanner.date !== 'today' || homePlanner.city !== 'tbilisi'; }

  function homeFilteredItems() {
    if (window.WemoBackend?.enabled) {
      const intent = {food:['restaurants'],fun:['bars','events','beach-clubs'],sights:['activities','tours'],stay:['hotels']}[homePlanner.intent];
      return matchingPlaces({q:'',city:homePlanner.city,category:'all'}).filter(place=>!intent||intent.includes(place.category));
    }
    const items = homeCityItems[homePlanner.city] || homeCityItems.tbilisi;
    if (!homePlanner.intent) return items;
    const matches = items.filter((place) => place.category === homePlanner.intent);
    return matches.length ? [...matches, ...items.filter((place) => place.category !== homePlanner.intent)] : items;
  }

  function homeQuestion() {
    const date = `<button type="button" class="planner-chip" data-planner-open="date-dialog" aria-haspopup="dialog" aria-controls="date-dialog">${escapeHtml(homeDateLabel())}${icon('chevron')}</button>`;
    const city = `<button type="button" class="planner-chip" data-planner-open="city-dialog" aria-haspopup="dialog" aria-controls="city-dialog">${escapeHtml(homeCityName())}${icon('chevron')}</button>`;
    return i18n.lang === 'ka' ? `${date} ${homeT('questionMiddle')} ${city}?` : `${homeT('questionStart')} ${date} ${homeT('questionMiddle')} ${city}?`;
  }

  function homePlaceCard(place, compact = false) {
    const name = place.name[i18n.lang];
    const subtitle = (place.sub || place.location)[i18n.lang];
    const saved = WemoStorage.has(place.id);
    return `<article class="${compact ? 'planner-place planner-place--compact' : 'planner-place planner-place--feature'}"${compact ? ' role="listitem"' : ''}>
      ${photo(place.image)}
      ${place.ownerManaged?'':`<div class="planner-place__badges"><span>${t('Example','მაგალითი')}</span></div>`}
      <button type="button" class="planner-save ${saved ? 'saved' : ''}" data-save="${place.id}" aria-label="${saved ? homeT('saved') : homeT('save')} ${escapeHtml(name)}" aria-pressed="${saved}">${icon('heart')}</button>
      <a class="planner-place__content" href="${place.href || placeHref(place)}"><h3>${escapeHtml(name)}</h3><p>${icon('pin')}${escapeHtml(subtitle)}</p></a>
    </article>`;
  }

  function homeDateDialog() {
    const options = [['today', homeT('todayOption'), 'calendar'], ['tomorrow', homeT('tomorrowOption'), 'sun'], ['dayAfter', homeT('dayAfterOption'), 'spark']];
    return `<dialog class="planner-dialog" id="date-dialog" data-planner-dialog aria-labelledby="date-dialog-title">
      <div class="planner-dialog__head"><h2 id="date-dialog-title">${homeT('chooseDate')}</h2><button type="button" class="planner-dialog__close" data-planner-close aria-label="${homeT('close')}">${icon('close')}</button></div>
      <div class="planner-options">${options.map(([key, label, iconName]) => `<button type="button" class="planner-option ${homePlanner.date === key ? 'active' : ''}" data-planner-date="${key}"><span>${icon(iconName)}${label}</span><i></i></button>`).join('')}
        <button type="button" class="planner-option ${homePlanner.date === 'custom' ? 'active' : ''}" data-planner-custom><span>${icon('calendar')}${homeT('customOption')}</span><i></i></button>
      </div>
      <div class="planner-custom-date" data-planner-custom-box ${homePlanner.date === 'custom' ? '' : 'hidden'}><label>${homeT('chooseDate')}<input type="date" data-planner-date-input min="${new Date().toISOString().slice(0, 10)}" value="${homePlanner.customDate}"></label><button type="button" class="primary" data-planner-date-confirm>${homeT('confirm')}</button></div>
    </dialog>`;
  }

  function homeCityDialog() {
    return `<dialog class="planner-dialog" id="city-dialog" data-planner-dialog aria-labelledby="city-dialog-title">
      <div class="planner-dialog__head"><h2 id="city-dialog-title">${homeT('chooseCity')}</h2><button type="button" class="planner-dialog__close" data-planner-close aria-label="${homeT('close')}">${icon('close')}</button></div>
      <div class="planner-options"><a class="planner-option planner-map-option" href="map.html"><span>${icon('map')}${homeT('chooseOnMap')}</span>${icon('arrow')}</a>
        ${Object.entries(homeCities).map(([key, city]) => `<button type="button" class="planner-option ${homePlanner.city === key ? 'active' : ''}" data-planner-city="${key}"><span>${icon('pin')}${i18n.lang === 'ka' ? city.nameKa : city.nameEn}</span><i></i></button>`).join('')}
      </div>
    </dialog>`;
  }

  function home() {
    const items = homeFilteredItems();
    const recommended = items.slice(0, 3);
    const popular = [...items.slice(2), ...items.slice(0, 2)].slice(0, 3);
    const category = homePlanner.intent ? homeT(homePlanner.intent) : '';
    const cityTitle = i18n.lang === 'ka' ? `${homeT('cityTitle')} ${homeCityName()}` : `${homeT('cityTitle')} ${homeCityName(false)}`;
    const cityCta = `${homeT('cityCta')} ${homeCityName(false)}`;
    document.title = homeT('title');
    return `
      ${topBar(homeCityName(false), true)}
      <main class="page home-page planner-home">
        <section class="planner-hero">
          <p class="planner-kicker"><i></i>${homeT('kicker')}</p>
          <h1 class="planner-question">${homeQuestion()}</h1>
          <p class="planner-copy">${homeT('intro')}</p>
        </section>
        <form class="planner-search" data-search>${icon('search')}<label class="sr-only" for="planner-search">${homeT('ask')}</label><input id="planner-search" name="q" placeholder="${homeT('ask')}" autocomplete="off"><button type="submit" aria-label="${homeT('ask')}">${icon('arrow')}</button></form>
        <div class="planner-intents" aria-label="${i18n.lang === 'ka' ? 'აირჩიე განწყობა' : 'Choose a mood'}">${[['food', 'utensils'], ['fun', 'music'], ['sights', 'mountain'], ['stay', 'bed']].map(([key, iconName]) => `<button type="button" class="planner-intent ${homePlanner.intent === key ? 'active' : ''}" data-planner-intent="${key}" aria-pressed="${homePlanner.intent === key}"><span class="planner-intent__icon">${icon(iconName)}</span><span>${homeT(key)}</span><i>${icon('check')}</i></button>`).join('')}</div>
        <div class="planner-mode" ${homePlanningMode() || category ? '' : 'hidden'}>${icon('calendar')}<span><strong>${homeT('planning')}</strong> · ${escapeHtml(homeDateLabel())}, ${escapeHtml(homeCityName(false))}${category ? ` · ${escapeHtml(category)}` : ''}</span></div>
        <section class="planner-section"><div class="planner-section__head"><div><h2>${homeT('recommendation')}</h2><p>${homeT('recommendationSub')}</p></div><a href="map.html">${homeT('viewAll')}${icon('arrow')}</a></div><div class="planner-rail planner-rail--recommendations" role="list" aria-label="${homeT('recommendation')}">${recommended.map(place=>homePlaceCard(place,true)).join('') || `<p>${t('No places published here yet.','აქ ადგილები ჯერ არ გამოქვეყნებულა.')}</p>`}</div></section>
        <section class="planner-city-section"><a class="planner-city-viewer" href="map.html?city=${encodeURIComponent(homePlanner.city)}" aria-label="${escapeHtml(cityTitle)}"><span class="planner-city-viewer__content"><strong>${escapeHtml(cityTitle)}</strong><small>${homeT('citySub')}</small><i>${escapeHtml(cityCta)}${icon('arrow')}</i></span><span class="planner-city-viewer__map" aria-hidden="true"><b class="city-route route-one"></b><b class="city-route route-two"></b><b class="city-route route-three"></b><em>${icon('pin')}</em></span></a></section>
        <section class="planner-section"><div class="planner-section__head"><div><h2>${homeT('popular')}</h2><p>${homeT('popularSub')}</p></div><a href="map.html">${homeT('viewAll')}${icon('arrow')}</a></div><div class="planner-rail" role="list" aria-label="${homeT('popular')}">${popular.map(place=>homePlaceCard(place,true)).join('') || `<p>${t('Browse all published places to explore another area.','სხვა ადგილის სანახავად გახსენით ყველა გამოქვეყნებული ადგილი.')}</p>`}</div></section>
        <section class="planner-section"><div class="planner-section__head"><div><h2>${homeT('useful')}</h2><p>${homeT('usefulSub')}</p></div></div><div class="planner-utilities">${[['medical', 'medical'], ['bank', 'bank'], ['transport', 'fuel'], ['wc', 'toilet']].filter(([key])=>!window.WemoBackend?.enabled||key==='bank').map(([key, iconName]) => `<a class="planner-utility planner-utility--${key}" href="${key==='bank'?'map.html?service=bank':`search-results.html?q=${encodeURIComponent(homeT(key))}`}"><span>${icon(iconName)}</span><div><strong>${homeT(key)}</strong><small>${homeT('near')}</small></div></a>`).join('')}</div></section>
      </main>
      ${homeDateDialog()}${homeCityDialog()}${renderNav()}`;
  }

  function map() {
    const en = i18n.lang === 'en';
    const mapCategories = categories.map(key=>[key,({all:'grid',restaurants:'utensils',events:'star',activities:'eye',hotels:'bed',bars:'music',tours:'mountain','beach-clubs':'sun'})[key],text(key)]);
    const priorities = [
      ['medical', 'medical', en ? 'Emergency & health' : 'სასწრაფო და ჯანმრთელობა'],
      ['bank', 'bank', en ? 'ATM & banks' : 'ბანკები და ბანკომატები'],
      ['transport', 'fuel', en ? 'Transport, fuel & charging' : 'ტრანსპორტი, საწვავი და დამუხტვა'],
      ['toilet', 'toilet', en ? 'Public facilities' : 'საზოგადოებრივი სერვისები']
    ].filter(([key])=>!window.WemoBackend?.enabled||key==='bank');
    return `<main class="map-page"><section class="map-discovery" aria-label="${en ? 'Search and map categories' : 'ძიება და რუკის კატეგორიები'}"><form class="map-search" data-map-search>${icon('search')}<input name="q" aria-label="${t('Search mapped places','რუკაზე ძიება')}" value="${escapeHtml(mapFilters.q)}" placeholder="${t('Search mapped places','რუკაზე ძიება')}" autocomplete="off"><button type="submit" aria-label="${en ? 'Search' : 'ძიება'}">${icon('arrow')}</button></form><div class="map-categories" role="group" aria-label="${en ? 'Categories' : 'კატეგორიები'}">${mapCategories.map(([key, iconName, label]) => `<button type="button" class="${key === mapFilters.category && !activePriority ? 'active' : ''}" aria-pressed="${key === mapFilters.category && !activePriority}" data-map-category="${key}">${icon(iconName)}<span>${label}</span></button>`).join('')}</div><div class="map-results-link" data-map-results-link>${mapResultsLink()}</div></section><section class="wemo-map" aria-label="${t('Interactive map','ინტერაქტიული რუკა')}"><div id="wemo-leaflet-map"></div><p class="map-tiles-notice" data-map-tiles-notice role="status" hidden></p><div class="map-priority-control" data-priority-control><div class="map-priority-list" data-priority-list>${priorities.map(([key, iconName, label]) => `<button type="button" data-priority="${key}" class="${key===activePriority?'selected':''}" aria-label="${label}" title="${label}">${icon(iconName)}<span>${label}</span></button>`).join('')}</div><button type="button" class="map-priority-toggle" data-priority-toggle aria-expanded="false" aria-label="${window.WemoBackend?.enabled?t('Banks and ATMs','ბანკები და ბანკომატები'):(en ? 'Needed priorities' : 'საჭირო სერვისები')}">${icon(window.WemoBackend?.enabled?'bank':'medical')}</button></div>${window.WemoBackend?.enabled?'':`<div class="map-layer-control"><div class="map-layer-menu" data-map-layer-menu hidden><button type="button" data-map-layer="places" aria-label="${en ? 'Places map' : 'ადგილების რუკა'}">${icon('map')}<span>${en ? 'Places' : 'ადგილები'}</span></button><button type="button" data-map-layer="heat" aria-label="${en ? 'Beach heatmap' : 'პლაჟის დატვირთულობა'}">${icon('sun')}<span>${en ? 'Heatmap' : 'დატვირთულობა'}</span></button></div><button type="button" class="map-layer-toggle" data-map-layers aria-expanded="false" aria-label="${en ? 'Map layers' : 'რუკის ფენები'}">${icon('layers')}</button></div>`}<div class="map-sheet"><div class="map-sheet__handle"></div><div data-map-context></div></div></section></main>${renderNav()}`;
  }

  function profile() {
    const language = i18n.lang === 'en' ? 'English' : 'ქართული';
    const themeLabel = i18n.lang === 'en' ? 'Appearance' : 'გარეგნობა';
    const themeHint = i18n.lang === 'en' ? 'Choose light or dark' : 'აირჩიეთ ნათელი ან მუქი';
    const lightLabel = i18n.lang === 'en' ? 'Light' : 'ნათელი';
    const darkLabel = i18n.lang === 'en' ? 'Dark' : 'მუქი';
    const currentTheme = document.documentElement.dataset.theme === 'light' ? lightLabel : darkLabel;
    return `${topBar()}<main class="page utility-page">${window.WemoBackend?.enabled ? window.WemoAccount.panel() : `<section class="profile-head"><span class="profile-orb">W</span><div><p class="eyebrow">${i18n.lang === 'en' ? 'WEMO MEMBER' : 'WEMO წევრი'}</p><h1>${text('guest')}</h1><p>${i18n.lang === 'en' ? 'Plans, saved places and more.' : 'გეგმები, შენახული ადგილები და მეტი.'}</p></div><button type="button" class="primary" data-toast="Sign-in is a frontend placeholder">${text('join')}</button></section>`}${sectionHead(text('profileTitle'), null)}<div class="settings"><a class="setting" href="atlas.html#bookings"><span>${icon('calendar')}<b>${i18n.lang === 'en' ? 'My bookings' : 'ჩემი ჯავშნები'}</b><small>${window.WemoBackend?.enabled?(i18n.lang==='en'?'Track requests and confirmations':'მოთხოვნები და დადასტურებები'):(i18n.lang === 'en' ? 'No upcoming plans' : 'მომავალი გეგმები არ არის')}</small></span>${icon('chevron')}</a><button type="button" class="setting theme-setting" data-theme-open aria-haspopup="dialog" aria-controls="theme-dialog"><span>${icon('sun')}<b>${themeLabel}</b><small>${themeHint}</small></span><span class="theme-setting__current"><small data-theme-current data-light-label="${lightLabel}" data-dark-label="${darkLabel}">${currentTheme}</small>${icon('chevron')}</span></button><button type="button" class="setting" data-language><span>${icon('globe')}<b>${i18n.lang === 'en' ? 'Language' : 'ენა'}</b><small>${language}</small></span>${icon('chevron')}</button><a class="setting" href="business.html"><span>${icon('briefcase')}<b>${i18n.lang === 'en' ? 'Wemo Business' : 'Wemo Business / ბიზნესისთვის'}</b><small>${i18n.lang === 'en' ? 'For owners and teams' : 'მფლობელებისა და გუნდებისთვის'}</small></span>${icon('chevron')}</a></div></main><dialog class="theme-dialog" id="theme-dialog" data-theme-dialog aria-labelledby="theme-dialog-title"><div class="theme-dialog__head"><h2 id="theme-dialog-title">${themeLabel}</h2><button type="button" class="theme-dialog__close" data-theme-close aria-label="${i18n.lang === 'en' ? 'Close theme selector' : 'თემის არჩევის დახურვა'}" autofocus>${icon('close')}</button></div><div class="theme-dialog__options" role="group" aria-label="${themeLabel}"><button type="button" data-theme-option="light" aria-pressed="false">${icon('sun')}<span>${lightLabel}</span></button><button type="button" data-theme-option="dark" aria-pressed="false">${icon('moon')}<span>${darkLabel}</span></button></div></dialog>${renderNav()}`;
  }

  function business() {
    return window.WemoBusiness.render();
  }

  function detail() {
    const id = new URLSearchParams(location.search).get('place');
    const examples = places.filter(place=>!place.ownerManaged);
    const place = id ? examples.find(item=>item.id===id) : examples.find(item=>item.isPro===(document.body.dataset.pro==='true'));
    if (!place) return `${topBar()}<main class="page utility-page"><h1>${t('Place unavailable','ადგილი მიუწვდომელია')}</h1><a class="primary" href="search-results.html">${t('Browse places','ადგილების ნახვა')}</a></main>${renderNav()}`;
    const name = place.name[i18n.lang];
    const saved = WemoStorage.has(place.id);
    return `${topBar()}<main class="page place-page">
      <section class="place-hero">${photo(place.image,name)}<div class="place-hero__wash"></div>
        <div class="place-actions"><button type="button" class="icon-btn" data-back aria-label="${t('Back','უკან')}">${icon('back')}</button><div>
        <button type="button" class="icon-btn" data-share data-title="${escapeHtml(name)}" aria-label="${t('Share','გაზიარება')}">${icon('share')}</button>
        <button type="button" class="icon-btn ${saved?'saved':''}" data-save="${place.id}" aria-pressed="${saved}" aria-label="${t('Save place','ადგილის შენახვა')}">${icon('heart')}</button></div></div>
      </section><section class="place-content"><span class="tag">${t('Example place','ადგილის მაგალითი')}</span><h1>${escapeHtml(name)}</h1>
      <p>${escapeHtml(place.location[i18n.lang])}</p><a class="primary" href="search-results.html">${t('Browse places','ადგილების ნახვა')}</a></section></main>${renderNav()}`;
  }

  function collection(title, eyebrow) {
    const cards = window.WemoOwnerContent?.cards(document.body.dataset.page) || '';
    const examples = window.WemoBackend?.enabled ? '' : places.slice(0,4).map(place=>placeCard(place)).join('');
    return `${topBar()}<main class="page utility-page"><p class="eyebrow">${eyebrow}</p><h1 class="page-title">${title}</h1><section class="listing-grid">${cards || examples ? cards+examples : `<p class="empty">${t('Nothing published here yet.','აქ ჯერ არაფერია გამოქვეყნებული.')}</p>`}</section></main>${renderNav()}`;
  }

  function searchPage() {
    const filters = discoveryState(), matches = matchingPlaces(filters);
    return `${topBar()}<main class="page utility-page">
      <h1 class="page-title">${t('Search places','ადგილების ძიება')}</h1>
      <form data-search class="discovery-form">
        <label>${t('Search','ძიება')}<input name="q" type="search" value="${escapeHtml(filters.q)}" placeholder="${t('Name, address or keyword','სახელი, მისამართი ან საკვანძო სიტყვა')}"></label>
        <label>${t('Category','კატეგორია')}<select name="category">${categories.map(key=>`<option value="${key}"${key===filters.category?' selected':''}>${text(key)}</option>`).join('')}</select></label>
        <label>${t('City or area','ქალაქი ან უბანი')}<input name="city" value="${escapeHtml(filters.city)}"></label>
        <button class="primary" type="submit">${t('Search','ძიება')}</button>
      </form>
      <div class="discovery-actions"><p>${matches.length} ${t('results','შედეგი')}</p><a class="secondary" href="${escapeHtml(discoveryLink('map.html',filters))}">${icon('map')}${t('Map view','რუკაზე ნახვა')}</a></div>
      <section class="listing-grid">${matches.length?matches.map(place=>placeCard(place)).join(''):
        `<div class="empty"><h2>${t('No results found','შედეგი ვერ მოიძებნა')}</h2><p>${t('Try a different term or clear the filters.','სცადეთ სხვა სიტყვა ან გაასუფთავეთ ფილტრები.')}</p><a href="search-results.html">${t('Clear filters','ფილტრების გასუფთავება')}</a></div>`}</section>
      </main>${renderNav()}`;
  }

  function render() {
    const page = document.body.dataset.page;
    const app = $('#app');
    const motionBefore = window.WemoMotion.capture(app);
    const output = page === 'account' ? window.WemoAccount.render() : page === 'home' ? home() : page === 'map' ? map() : page === 'wemo' ? window.WemoMvp.wemoPage({ i18n, icon, escapeHtml, topBar, renderNav }) : page === 'atlas' ? window.WemoMvp.atlasPage({ i18n, icon, escapeHtml, topBar, renderNav }) : page === 'profile' ? profile() : page === 'place' ? detail() : page === 'business' ? business() : page === 'search' ? searchPage() : page === 'events' ? collection(text('events'), 'WHAT’S ON') : collection(i18n.lang === 'en' ? 'Local deals' : 'შეთავაზებები', 'WEMO WEEKEND');
    app.innerHTML = output;
    bind();
    window.WemoAccount?.bind(render);
    if (page === 'business' && window.WemoBusiness) window.WemoBusiness.bind();
    window.WemoMotion.rendered(app, motionBefore);
    if (page === 'map') initializeMap();
  }

  let activeMapLayer = 'places';
  let activeMapPlace = 'old-town-wine-house';
  const mapFilters = discoveryState();
  let activePriority = new URLSearchParams(location.search).get('service')==='bank'?'bank':null;
  let activeBankService = 'branches';
  let activeBankLocation = null;
  let bankSearch = '';
  let bankGroup = [];
  let bankUserMarker;
  let bankLocating = false;
  let bankRequestId = 0;
  let bankMarkerLayer = null;
  let bankMarkerRefreshTimer = null;
  let wemoLeafletMap;
  let mapResizeObserver;
  let wemoMapLayers = [];
  const bankLocationCache = new Map();

  const batumiBounds = [[41.625, 41.595], [41.675, 41.675]];
  const georgiaCoastBounds = [[41.42, 40.68], [43.6, 42.28]];

  function mapPlaces() {
    const seedCoordinates = new Map((window.WEMO_BATUMI_MAP_PLACES || []).map(entry => [entry.id, entry.coordinates]));
    return matchingPlaces(mapFilters)
      .map(place => ({...place, coordinates: place.coordinates || seedCoordinates.get(place.id)}))
      .filter(place => place.coordinates);
  }

  function mapResultsLink() {
    return `<a href="${escapeHtml(discoveryLink('search-results.html',mapFilters))}">${t('List view','სიის ნახვა')} ${icon('arrow')}</a>`;
  }

  function updateMapFilters(reframe = false) {
    history.replaceState(history.state,'',discoveryLink('map.html',mapFilters));
    $('[data-map-results-link]').innerHTML = mapResultsLink();
    setMapLayer('places');
    const matches = mapPlaces();
    if (reframe && wemoLeafletMap && matches.length) {
      wemoLeafletMap.fitBounds(matches.map(place=>place.coordinates),{padding:[44,44],maxZoom:15});
    }
  }

  function clearMapLayers() {
    wemoMapLayers.forEach((layer) => layer.remove());
    wemoMapLayers = [];
    bankMarkerLayer = null;
    clearTimeout(bankMarkerRefreshTimer);
  }

  function bankServiceMeta() {
    const en = i18n.lang === 'en';
    return {
      branches: { icon: 'building', label: en ? 'Branches' : 'ფილიალები', color: '#5b4bd8' },
      atms: { icon: 'card', label: en ? 'ATMs' : 'ბანკომატები', color: '#13a77d' },
      bogpay: { icon: 'plus', label: en ? 'BOGPAY terminals' : 'BOGPAY ჩარიცხვის აპარატები', color: '#f07b36' }
    };
  }

  function bankCopy() {
    const en = i18n.lang === 'en';
    return en ? {
      title: 'Bank of Georgia', eyebrow: 'BANKS & ATMS', choose: 'Choose a service to see every location in Georgia.',
      live: 'BOG location directory', loading: 'Loading locations…', unavailable: 'Locations could not be loaded.',
      retry: 'Try again', directions: 'Directions', all: 'All locations', open247: 'Open 24/7',
      search: 'Search BOG locations', noResults: 'No locations match this search.', clear: 'Clear search'
    } : {
      title: 'საქართველოს ბანკი', eyebrow: 'ბანკები და ბანკომატები', choose: 'აირჩიე სერვისი და ნახე ყველა ლოკაცია საქართველოში.',
      live: 'BOG-ის ლოკაციები', loading: 'ლოკაციები იტვირთება…', unavailable: 'ლოკაციების ჩატვირთვა ვერ მოხერხდა.',
      retry: 'ხელახლა ცდა', directions: 'მარშრუტი', all: 'ყველა ლოკაცია', open247: 'ღიაა 24/7',
      search: 'მოძებნე BOG-ის ლოკაცია', noResults: 'ამ ძიებით ლოკაცია ვერ მოიძებნა.', clear: 'ძიების გასუფთავება'
    };
  }

  function updateBankSearchUI(active) {
    const input = $('[data-map-search] input');
    if (!input) return;
    input.placeholder = active ? bankCopy().search : t('Search mapped places','რუკაზე ძიება');
    input.value = active ? bankSearch : mapFilters.q;
    const link=$('[data-map-results-link]');
    link.hidden=active;
    $('.wemo-map')?.classList.toggle('banking', active);
  }

  async function loadBankLocations(service, refresh = false) {
    if (!refresh && bankLocationCache.has(service)) return bankLocationCache.get(service);
    async function readLocations(source,timeout){
      const response=await fetch(source,{signal:AbortSignal.timeout(timeout),credentials:'same-origin'});
      if(!response.ok)throw new Error('bog_unavailable');
      const data=await response.json();
      if(!Array.isArray(data.locations))throw new Error('bog_invalid');
      return data;
    }
    let data;
    if(window.WemoBackend?.enabled){
      try{data=await readLocations('/api/bog/locations?type='+encodeURIComponent(service),8000);}catch{ /* Try the bundled snapshot. */ }
    }
    if(!data)data={...await readLocations('assets/data/bog-'+service+'.json?v=1',4000),stale:true};
    data.locations=WemoBankMap.cleanLocations(data.locations);
    data.total=data.locations.length;
    bankLocationCache.set(service, data);
    return data;
  }

  function filteredBankLocations(data) {
    const query = bankSearch.trim().toLocaleLowerCase(i18n.lang === 'ka' ? 'ka-GE' : 'en-US');
    if (!query) return data.locations;
    return data.locations.filter((location) => [location.nameEn, location.nameKa, location.addressEn, location.addressKa, location.cityEn, location.cityKa, location.nearbyEn, location.nearbyKa].join(' ').toLocaleLowerCase().includes(query));
  }

  function bankContext(state = 'ready') {
    const target = $('[data-map-context]');
    if (!target) return;
    const copy = bankCopy(), services = bankServiceMeta(), data = bankLocationCache.get(activeBankService);
    const selected = data?.locations.find((location) => location.id === activeBankLocation);
    if(!selected&&bankGroup.length){
      target.innerHTML=`<div class="bank-group"><button class="bank-location-back" type="button" data-bank-back aria-label="${escapeHtml(copy.all)}">${icon('back')}</button><h2>${t('Locations here','ლოკაციები ამ ადგილას')} (${bankGroup.length})</h2><div class="bank-group__list">${bankGroup.map(location=>`<button type="button" data-bank-location="${escapeHtml(location.id)}"><b>${escapeHtml(bankLocationName(location))}</b><span>${escapeHtml((i18n.lang==='ka'?location.addressKa:location.addressEn)||location.addressKa||location.addressEn)}</span><small>${escapeHtml(location.id)}${location.currencies.length?' · '+escapeHtml(location.currencies.join(', ')):''}</small></button>`).join('')}</div></div>`;
      return;
    }
    if (selected) {
      const ka = i18n.lang === 'ka', name = bankLocationName(selected);
      const address = (ka ? selected.addressKa : selected.addressEn) || (ka ? selected.nearbyKa : selected.nearbyEn) || (ka ? selected.cityKa : selected.cityEn);
      const badges = [selected.fullTime ? copy.open247 : '', ...(selected.currencies || [])].filter(Boolean);
      target.innerHTML = `<article class="bank-location-card"><button type="button" class="bank-location-back" data-bank-back aria-label="${escapeHtml(copy.all)}">${icon('back')}</button><div class="bank-location-card__body"><span class="map-context__eyebrow">${escapeHtml(services[activeBankService].label)}</span><h2>${escapeHtml(name)}</h2><p>${icon('pin')}${escapeHtml(address || copy.title)}</p>${badges.length ? `<div class="bank-location-badges">${badges.map((badge) => `<span>${escapeHtml(badge)}</span>`).join('')}</div>` : ''}</div><a class="bank-directions" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(selected.lat + ',' + selected.lng)}" target="_blank" rel="noopener">${icon('arrow')}<span>${escapeHtml(copy.directions)}</span></a></article>`;
      return;
    }
    const status = state === 'loading' ? `<div class="bank-status"><i class="bank-loader"></i><span>${escapeHtml(copy.loading)}</span></div>`
      : state === 'error' ? `<div class="bank-status bank-status--error"><span>${escapeHtml(copy.unavailable)}</span><button type="button" data-bank-retry>${escapeHtml(copy.retry)}</button></div>`
      : data && !filteredBankLocations(data).length ? `<div class="bank-status bank-status--empty"><span>${escapeHtml(copy.noResults)}</span><button type="button" data-bank-clear>${escapeHtml(copy.clear)}</button></div>` : '';
    target.innerHTML = `<div class="bank-panel"><div class="bank-provider" aria-label="${escapeHtml(copy.title)}"><span class="bank-provider__mark">B</span><div><span class="map-context__eyebrow">${escapeHtml(copy.eyebrow)}</span><h2>${escapeHtml(copy.title)}</h2><p>${data&&!data.stale?`<i></i>${escapeHtml(copy.live)}`:escapeHtml(data?.stale?t('Saved BOG data','BOG-ის შენახული მონაცემები')+(data.updatedAt?' · '+new Date(data.updatedAt).toLocaleDateString(i18n.lang==='ka'?'ka-GE':'en-GB'):''):t('Bank locations','ბანკის ლოკაციები'))}</p></div><button type="button" class="bank-location-back" data-bank-exit aria-label="${t('Back to places','ადგილებზე დაბრუნება')}">${icon('close')}</button></div><p class="bank-panel__prompt">${escapeHtml(copy.choose)}</p><div class="bank-services" role="group" aria-label="${escapeHtml(copy.choose)}">${Object.entries(services).map(([key, service]) => { const count = bankLocationCache.get(key)?.total; return `<button type="button" class="${key === activeBankService ? 'active' : ''}" data-bank-service="${key}" aria-pressed="${key === activeBankService}"><span>${icon(service.icon)}</span><b>${escapeHtml(service.label)}</b>${Number.isFinite(count) ? `<small>${count.toLocaleString()}</small>` : ''}</button>`; }).join('')}</div>${status}<div class="bank-map-actions"><button type="button" data-bank-near ${bankLocating?'disabled':''}>${icon('target')}${t('Near me','ჩემთან ახლოს')}</button><button type="button" data-bank-show ${data?.locations.length?'':'disabled'}>${icon('map')}${t('Show results','შედეგების ნახვა')}</button></div><p class="bank-viewport" data-bank-viewport aria-live="polite"></p></div>`;
    updateBankViewport();
  }

  function bankLocationName(location) {
    const meta=bankServiceMeta()[location.type];
    return meta?.label || bankCopy().title;
  }

  function bankSheetPadding() {
    return Math.min(($('.map-sheet')?.offsetHeight||180)+32,wemoLeafletMap.getSize().y*0.55);
  }

  function fitBankLocations(locations) {
    if(!locations.length||!wemoLeafletMap)return;
    wemoLeafletMap.fitBounds(locations.map(location=>[location.lat,location.lng]),{
      paddingTopLeft:[40,40],paddingBottomRight:[40,bankSheetPadding()],maxZoom:17,
      animate:!matchMedia('(prefers-reduced-motion: reduce)').matches
    });
  }

  function updateBankViewport() {
    const target=$('[data-bank-viewport]');
    const data=bankLocationCache.get(activeBankService);
    if(!target||!data||!wemoLeafletMap)return;
    const matches=filteredBankLocations(data);
    const bounds=wemoLeafletMap.getBounds();
    const count=matches.filter(location=>bounds.contains([location.lat,location.lng])).length;
    target.textContent=count
      ? t(count+' in this area','ამ არეში: '+count)
      : t('No locations in this view','ამ არეში ლოკაციები არ ჩანს');
  }

  function locateBankUser() {
    if(bankLocating)return;
    if(!navigator.geolocation){toast(t('Location is unavailable. Search by city or street.','მდებარეობა მიუწვდომელია. მოძებნეთ ქალაქი ან ქუჩა.'));return;}
    bankLocating=true;
    const button=$('[data-bank-near]');
    if(button)button.disabled=true;
    const finish=()=>{bankLocating=false;const control=$('[data-bank-near]');if(control)control.disabled=false;};
    navigator.geolocation.getCurrentPosition(position=>{
      finish();
      if(activePriority!=='bank'||!wemoLeafletMap)return;
      const point=[position.coords.latitude,position.coords.longitude];
      bankUserMarker?.remove();
      bankUserMarker=window.L.circleMarker(point,{radius:7,color:'#fff',weight:3,fillColor:'#2879ef',fillOpacity:1}).addTo(wemoLeafletMap);
      wemoLeafletMap.setView(point,15);
      wemoLeafletMap.panBy([0,bankSheetPadding()/2],{animate:false});
    },()=>{
      finish();toast(t('Location could not be accessed. Search by city or street.','მდებარეობაზე წვდომა ვერ მოხერხდა. მოძებნეთ ქალაქი ან ქუჩა.'));
    },{enableHighAccuracy:true,timeout:10000,maximumAge:60000});
  }

  function clusterBankLocations(locations) {
    const zoom = wemoLeafletMap.getZoom();
    const radius = zoom < 8 ? 62 : zoom < 11 ? 54 : zoom < 14 ? 46 : 36;
    return WemoBankMap.clusterLocations(locations,location=>wemoLeafletMap.project([location.lat,location.lng],zoom),radius);
  }

  function renderBankMarkers(locations) {
    if (!wemoLeafletMap || activePriority !== 'bank') return;
    if (bankMarkerLayer) {
      bankMarkerLayer.remove();
      wemoMapLayers = wemoMapLayers.filter((layer) => layer !== bankMarkerLayer);
    }
    const service = activeBankService, meta = bankServiceMeta()[service], copy = bankCopy();
    bankMarkerLayer = window.L.layerGroup().addTo(wemoLeafletMap);
    const bounds=wemoLeafletMap.getBounds().pad(0.35);
    const clusters = clusterBankLocations(locations).filter(cluster=>cluster.locations.some(location=>bounds.contains([location.lat,location.lng])));
    clusters.forEach((cluster) => {
      const count = cluster.locations.length;
      if (count > 1) {
        const label = count > 999 ? '999+' : count.toLocaleString();
        const marker = window.L.marker([cluster.lat, cluster.lng], {
          keyboard: false,
          icon: window.L.divIcon({
            className: 'bank-map-cluster-wrap',
            html: `<button type="button" class="bank-map-cluster" style="--marker-color:${meta.color};--pin-delay:${0}ms" aria-label="${escapeHtml(meta.label + ': ' + count)}"><span>${label}</span></button>`,
            iconSize: [46, 46], iconAnchor: [23, 23]
          })
        }).addTo(bankMarkerLayer);
        marker.on('click', () => {
          const maxZoom = wemoLeafletMap.getMaxZoom();
          if (wemoLeafletMap.getZoom() >= maxZoom) {
            bankGroup=cluster.locations; activeBankLocation=null; bankContext(); return;
          }
          const clusterBounds = window.L.latLngBounds(cluster.locations.map((location) => [location.lat, location.lng]));
          if (clusterBounds.getNorthEast().equals(clusterBounds.getSouthWest())) wemoLeafletMap.setView([cluster.lat, cluster.lng], Math.min(maxZoom, wemoLeafletMap.getZoom() + 2), { animate: true });
          else wemoLeafletMap.fitBounds(clusterBounds, { paddingTopLeft: [48, 48], paddingBottomRight: [48, bankSheetPadding()], maxZoom: Math.min(maxZoom, wemoLeafletMap.getZoom() + 3), animate: true });
        });
        return;
      }
      const location = cluster.locations[0], ka = i18n.lang === 'ka';
      const name = bankLocationName(location)+' · '+((ka?location.addressKa:location.addressEn)||location.addressKa||location.addressEn||location.id);
      const selected = location.id === activeBankLocation;
      const marker = window.L.marker([location.lat, location.lng], {
        keyboard: false,
        icon: window.L.divIcon({
          className: 'bank-map-pin-wrap',
          html: `<button type="button" class="bank-map-pin bank-map-pin--${service} ${selected ? 'is-selected' : ''}" style="--marker-color:${meta.color};--pin-delay:${0}ms" aria-label="${escapeHtml(name)}"><span>${icon(meta.icon)}</span></button>`,
          iconSize: [44, 52], iconAnchor: [22, 52]
        })
      }).addTo(bankMarkerLayer);
      marker.on('click', () => {
        activeBankLocation = location.id; bankGroup=[];
        document.querySelector('.bank-map-pin.is-selected')?.classList.remove('is-selected');
        marker.getElement()?.querySelector('.bank-map-pin')?.classList.add('is-selected');
        bankContext();
      });
    });
    wemoMapLayers.push(bankMarkerLayer);
  }

  function scheduleBankMarkerRender() {
    clearTimeout(bankMarkerRefreshTimer);
    bankMarkerRefreshTimer = setTimeout(() => {
      if (activePriority !== 'bank' || activeMapLayer !== 'places') return;
      const data = bankLocationCache.get(activeBankService);
      if (data) renderBankMarkers(filteredBankLocations(data));
    }, 90);
  }

  async function renderBankMap({ refresh = false, fit = false } = {}) {
    if(!wemoLeafletMap)return;
    const requestId = ++bankRequestId, service = activeBankService;
    const cachedAtStart = bankLocationCache.has(service) && !refresh;
    clearMapLayers();
    updateBankSearchUI(true);
    wemoLeafletMap.invalidateSize({animate:false});
    bankContext(cachedAtStart ? 'ready' : 'loading');
    try {
      const data = await loadBankLocations(service, refresh);
      if (requestId !== bankRequestId || activePriority !== 'bank' || service !== activeBankService) return;
      wemoLeafletMap.setMaxZoom(18);
      if (!cachedAtStart) bankContext();
      const matches=filteredBankLocations(data);
      renderBankMarkers(matches);
      if(fit&&matches.length)fitBankLocations(matches);
    } catch {
      if (requestId === bankRequestId && activePriority==='bank' && activeMapLayer==='places') bankContext('error');
    }
  }

  function mapContext() {
    const target = $('[data-map-context]');
    if (!target) return;
    const en = i18n.lang === 'en';
    if (activePriority === 'bank' && activeMapLayer === 'places') { bankContext(); return; }
    if (activeMapLayer === 'heat') {
      target.innerHTML = `<div class="heat-context"><div><span class="map-context__eyebrow">${en ? 'BEACH HEATMAP' : 'პლაჟის დატვირთულობა'}</span><h2>${en ? 'Batumi shore, right now' : 'ბათუმის სანაპირო ახლა'}</h2><p>${en ? 'A smooth shoreline view of beach activity.' : 'სანაპიროს აქტივობის გლუვი ხედვა.'}</p></div><div class="heat-legend" aria-label="${en ? 'Crowd level legend' : 'დატვირთულობის ლეგენდა'}"><span>${en ? 'Quiet' : 'მშვიდი'}</span><i></i><span>${en ? 'Busy' : 'დატვირთული'}</span></div></div>`;
      return;
    }
    const mapped = mapPlaces();
    const place = mapped.find(item=>item.id===activeMapPlace) || mapped[0];
    if (!place) {
      target.innerHTML = `<p class="map-error">${en ? 'No mapped places match these filters.' : 'ამ ფილტრებით რუკაზე ადგილები ვერ მოიძებნა.'}</p>`;
      return;
    }
    target.innerHTML = `<a class="map-place-card" href="${placeHref(place)}">${photo(place.image)}<div><span class="tag">${escapeHtml(text(place.category))}</span><h2>${escapeHtml(place.name[i18n.lang])}</h2><p>${escapeHtml(place.location[i18n.lang])}</p></div>${icon('arrow')}</a>`;
  }

  function setMapLayer(layer) {
    if (!wemoLeafletMap) return;
    if(layer==='heat'&&!window.L.heatLayer){toast(t('The preview heatmap could not load.','საცდელი რუკა ვერ ჩაიტვირთა.'));return;}
    activeMapLayer = layer;
    clearMapLayers();
    if (layer === 'heat') {
      if (activePriority === 'bank') activePriority = null;
      updateBankSearchUI(false);
      renderBeachHeatmap();
    } else if (activePriority === 'bank') { renderBankMap(); return; }
    else {
      updateBankSearchUI(false);
      renderPlacesMap();
    }
    mapContext();
    $$('[data-map-layer]').forEach((button) => button.classList.toggle('active', button.dataset.mapLayer === layer));
  }

  function renderPlacesMap() {
    wemoLeafletMap.setMaxZoom(18);
    const placeLayer = window.L.layerGroup().addTo(wemoLeafletMap);
    mapPlaces().forEach((place) => {
      const marker = window.L.marker(place.coordinates, {title:place.name[i18n.lang], icon: window.L.divIcon({ className: 'wemo-place-marker-wrap', html: `<span class="wemo-place-marker ${place.id === activeMapPlace ? 'active' : ''}"></span>`, iconSize: [34, 42], iconAnchor: [17, 42] }) }).addTo(placeLayer);
      marker.on('click', () => {
        activeMapPlace = place.id;
        $('.wemo-place-marker.active')?.classList.remove('active');
        marker.getElement()?.querySelector('.wemo-place-marker')?.classList.add('active');
        mapContext();
      });
    });
    wemoMapLayers.push(placeLayer);
    if (activePriority) {
      const priorityIcons = { medical: 'medical', bank: 'bank', transport: 'fuel', toilet: 'toilet' };
      const priorityPoints = {
        medical: [[41.6497, 41.6358], [41.6439, 41.6218]], bank: [[41.6515, 41.6388], [41.6472, 41.6296]],
        transport: [[41.6554, 41.6428], [41.6388, 41.6119]], toilet: [[41.6531, 41.6324], [41.6462, 41.6251]]
      };
      const utilityLayer = window.L.layerGroup().addTo(wemoLeafletMap);
      (priorityPoints[activePriority] || []).forEach((coordinates) => window.L.marker(coordinates, { icon: window.L.divIcon({ className: 'wemo-utility-marker-wrap', html: `<span class="wemo-utility-marker">${icon(priorityIcons[activePriority])}</span>`, iconSize: [38, 38], iconAnchor: [19, 19] }) }).addTo(utilityLayer));
      wemoMapLayers.push(utilityLayer);
    }
  }

  function interpolateCoastline(points, steps = 8) {
    const output = [];
    for (let index = 0; index < points.length - 1; index += 1) {
      const before = points[Math.max(0, index - 1)];
      const start = points[index];
      const end = points[index + 1];
      const after = points[Math.min(points.length - 1, index + 2)];
      for (let step = 0; step < steps; step += 1) {
        const t = step / steps; const t2 = t * t; const t3 = t2 * t;
        const latitude = 0.5 * ((2 * start[0]) + (-before[0] + end[0]) * t + (2 * before[0] - 5 * start[0] + 4 * end[0] - after[0]) * t2 + (-before[0] + 3 * start[0] - 3 * end[0] + after[0]) * t3);
        const longitude = 0.5 * ((2 * start[1]) + (-before[1] + end[1]) * t + (2 * before[1] - 5 * start[1] + 4 * end[1] - after[1]) * t2 + (-before[1] + 3 * start[1] - 3 * end[1] + after[1]) * t3);
        output.push([latitude, longitude]);
      }
    }
    return [...output, points[points.length - 1]];
  }

  function renderBeachHeatmap() {
    const zones = window.WEMO_COAST_HEAT_ZONES || [];
    const tierIntensity = { low: 0.45, medium: 0.66, high: 0.9 };
    const coastlines = zones.map((zone) => interpolateCoastline(zone.shape));
    const heatPoints = coastlines.flatMap((coast, zoneIndex) => coast.flatMap(([lat, lng], index) => {
      const intensity = tierIntensity[zones[zoneIndex].tier] * (0.75 + (Math.sin(index * 0.51) + 1) * 0.13);
      return [[lat, lng, intensity], [lat + 0.0012, lng - 0.0018, intensity * 0.72], [lat - 0.001, lng + 0.0012, intensity * 0.58]];
    }));
    const heatLayer = window.L.heatLayer(heatPoints, { radius: 34, blur: 27, maxZoom: 15, minOpacity: 0.34, gradient: { 0.2: '#0d3b4f', 0.45: '#4fd1a5', 0.7: '#ffb648', 1: '#ff3b3b' } }).addTo(wemoLeafletMap);
    const shorelines = window.L.layerGroup(coastlines.map((coast) => window.L.polyline(coast, { color: '#e8c468', weight: 2, opacity: 0.72, dashArray: '2 8' }))).addTo(wemoLeafletMap);
    const batumiCoast = coastlines[0];
    const sensorPoint = batumiCoast[Math.floor(batumiCoast.length * 0.55)];
    const sensor = window.L.marker(sensorPoint, { icon: window.L.divIcon({ className: 'wemo-heat-sensor-wrap', html: '<span class="wemo-heat-sensor"></span>', iconSize: [24, 24], iconAnchor: [12, 12] }) }).addTo(wemoLeafletMap);
    wemoMapLayers.push(heatLayer, shorelines, sensor);
    wemoLeafletMap.setMaxZoom(16);
    wemoLeafletMap.fitBounds(georgiaCoastBounds, { padding: [32, 32] });
  }

  function initializeMap() {
    const mapElement = $('#wemo-leaflet-map');
    if (!mapElement || !window.L) {
      $$('[data-priority-toggle],[data-map-layers]').forEach(button=>button.disabled=true);
      $('[data-map-context]').innerHTML = `<p class="map-error">${i18n.lang === 'en' ? 'The map needs an internet connection to load.' : 'რუკის ჩასატვირთად საჭიროა ინტერნეტთან კავშირი.'}</p>`;
      return;
    }
    if (wemoLeafletMap) wemoLeafletMap.remove();
    mapResizeObserver?.disconnect();
    bankUserMarker=null;
    wemoLeafletMap = window.L.map(mapElement, { zoomControl: false, attributionControl: true, zoomSnap: 0.25, preferCanvas: true });
    mapResizeObserver=new ResizeObserver(()=>wemoLeafletMap?.invalidateSize({animate:false}));
    mapResizeObserver.observe(mapElement);
    const mapped = mapPlaces();
    if (history.state?.mapCamera) wemoLeafletMap.setView(history.state.mapCamera.center,history.state.mapCamera.zoom);
    else if (mapped.length) wemoLeafletMap.fitBounds(mapped.map(place => place.coordinates), {padding: [44, 44], maxZoom: 14});
    else wemoLeafletMap.fitBounds(batumiBounds, {padding: [28, 28]});
    const tileNotice=$('[data-map-tiles-notice]');
    const tiles=window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'});
    let tileLoaded=false;
    tiles.on('tileload',()=>{tileLoaded=true;tileNotice.hidden=true;});
    tiles.on('tileerror',()=>{
      if(tileLoaded)return;
      tileNotice.textContent=t('Map background unavailable. Place markers still work.','რუკის ფონი მიუწვდომელია. ადგილების ნიშნულები მაინც მუშაობს.');
      tileNotice.hidden=false;
    });
    tiles.addTo(wemoLeafletMap);
    window.L.control.zoom({ position: 'bottomright' }).addTo(wemoLeafletMap);
    wemoLeafletMap.attributionControl.setPrefix(false).setPosition('topright');
    setMapLayer(activeMapLayer);
    wemoLeafletMap.on('click', () => {
      const control = $('[data-priority-control]');
      if (activePriority && control) {
        control.classList.remove('open');
        control.classList.add('compact');
        $('[data-priority-toggle]')?.setAttribute('aria-expanded', 'false');
        $$('[data-priority]').forEach((button) => button.classList.remove('revealed'));
      }
      const layerMenu = $('[data-map-layer-menu]');
      if (layerMenu) layerMenu.hidden = true;
      $('[data-map-layers]')?.setAttribute('aria-expanded', 'false');
    });
    wemoLeafletMap.on('moveend',()=>{
      const center=wemoLeafletMap.getCenter();
      history.replaceState({...history.state,mapCamera:{center:[center.lat,center.lng],zoom:wemoLeafletMap.getZoom()}},'');
    });
    wemoLeafletMap.on('zoomend moveend',()=>{scheduleBankMarkerRender();updateBankViewport();});
    requestAnimationFrame(() => wemoLeafletMap.invalidateSize());
  }

  function toast(message) {
    const notice = document.createElement('div'); notice.className = 'toast'; notice.textContent = message; document.body.append(notice); setTimeout(() => window.WemoMotion.dismiss(notice), 2600);
  }

  function bind() {
    window.WemoTheme?.bind();
    $$('[data-planner-open]').forEach((button) => button.addEventListener('click', () => {
      const dialog = document.getElementById(button.dataset.plannerOpen);
      window.WemoMotion.open(dialog);
    }));
    $$('[data-planner-dialog]').forEach((dialog) => dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      window.WemoMotion.close(dialog);
    }));
    $$('[data-planner-close]').forEach((button) => button.addEventListener('click', () => window.WemoMotion.close(button.closest('dialog'))));
    $$('[data-planner-date]').forEach((button) => button.addEventListener('click', () => {
      homePlanner.date = button.dataset.plannerDate;
      homePlanner.customDate = '';
      window.WemoMotion.close(button.closest('dialog'), render);
    }));
    $('[data-planner-custom]')?.addEventListener('click', () => {
      $('[data-planner-custom-box]').hidden = false;
      $('[data-planner-date-input]')?.focus();
    });
    $('[data-planner-date-confirm]')?.addEventListener('click', () => {
      const input = $('[data-planner-date-input]');
      if (!input?.value) { input?.focus(); return; }
      homePlanner.date = 'custom';
      homePlanner.customDate = input.value;
      window.WemoMotion.close(input.closest('dialog'), render);
    });
    $$('[data-planner-city]').forEach((button) => button.addEventListener('click', () => {
      homePlanner.city = button.dataset.plannerCity;
      window.WemoMotion.close(button.closest('dialog'), render);
    }));
    $$('[data-planner-intent]').forEach((button) => button.addEventListener('click', () => {
      homePlanner.intent = homePlanner.intent === button.dataset.plannerIntent ? null : button.dataset.plannerIntent;
      render();
    }));
    window.WemoMvp?.bind(document.body.dataset.page, { render, toast });
    $$('[data-language]').forEach((button) => button.addEventListener('click', () => { i18n.lang = i18n.lang === 'en' ? 'ka' : 'en'; document.documentElement.lang = i18n.lang; document.body.classList.remove('lang-en', 'lang-ka'); document.body.classList.add(`lang-${i18n.lang}`); render(); }));
    $$('[data-toast]').forEach((button) => button.addEventListener('click', () => toast(button.dataset.toast)));
    $('[data-search]')?.addEventListener('submit', (event) => {
      event.preventDefault();
      const data=new FormData(event.currentTarget);
      location.href=discoveryLink('search-results.html',discoveryState(new URLSearchParams(data)));
    });
    $('[data-map-search]')?.addEventListener('submit', (event) => {
      event.preventDefault();
      const query = new FormData(event.currentTarget).get('q').trim();
      if (activePriority === 'bank' && wemoLeafletMap) { bankSearch = query; bankGroup=[]; activeBankLocation = null; renderBankMap({fit:true}); return; }
      activePriority = null;
      mapFilters.q = query;
      updateMapFilters(true);
    });
    $('[data-map-context]')?.addEventListener('click', (event) => {
      const service = event.target.closest('[data-bank-service]');
      if (service) {
        if(activeBankService===service.dataset.bankService)return;
        activeBankService = service.dataset.bankService; activeBankLocation = null; bankGroup=[];
        renderBankMap(); return;
      }
      if (event.target.closest('[data-bank-back]')) { activeBankLocation = null; bankGroup=[]; bankContext(); scheduleBankMarkerRender(); return; }
      if(event.target.closest('[data-bank-exit]')){
        activePriority=null;bankGroup=[];activeBankLocation=null;bankRequestId++;
        bankUserMarker?.remove();bankUserMarker=null;
        $('[data-priority-control]')?.classList.remove('compact','open');
        $('[data-priority-toggle]')?.setAttribute('aria-expanded','false');
        $$('[data-priority]').forEach(button=>button.classList.remove('selected','revealed'));
        setMapLayer('places');return;
      }
      const choice=event.target.closest('[data-bank-location]');
      if(choice){activeBankLocation=choice.dataset.bankLocation;bankContext();return;}
      if(event.target.closest('[data-bank-show]')){const data=bankLocationCache.get(activeBankService);if(data)fitBankLocations(filteredBankLocations(data));return;}
      if(event.target.closest('[data-bank-near]')){locateBankUser();return;}
      if (event.target.closest('[data-bank-retry]')) { bankLocationCache.delete(activeBankService); renderBankMap({ refresh: true }); return; }
      if (event.target.closest('[data-bank-clear]')) { bankSearch = ''; bankGroup=[]; activeBankLocation = null; updateBankSearchUI(true); renderBankMap(); }
    });
    $$('[data-map-category]').forEach((button) => button.addEventListener('click', () => {
      mapFilters.category = button.dataset.mapCategory;
      activePriority = null; activeBankLocation = null; bankSearch = ''; bankRequestId += 1;
      $$('[data-priority]').forEach((item) => { item.classList.remove('selected', 'revealed'); });
      $$('[data-map-category]').forEach(item=>{item.classList.toggle('active',item===button);item.setAttribute('aria-pressed',String(item===button));});
      updateMapFilters();
    }));
    $('[data-priority-toggle]')?.addEventListener('click', (event) => {
      if(window.WemoBackend?.enabled&&!activePriority){$('[data-priority="bank"]')?.click();return;}
      const control = $('[data-priority-control]');
      const open = !control.classList.contains('open');
      control.classList.toggle('open', open);
      control.classList.remove('compact');
      event.currentTarget.setAttribute('aria-expanded', String(open));
    });
    $$('[data-priority]').forEach((button) => button.addEventListener('click', () => {
      if (!wemoLeafletMap) return;
      activePriority = button.dataset.priority;
      activeBankLocation = null; bankSearch = ''; bankRequestId += 1;
      $$('[data-priority]').forEach((item) => { item.classList.toggle('selected', item === button); item.classList.toggle('revealed', item === button); });
      const priorityControl = $('[data-priority-control]');
      priorityControl?.classList.remove('open');
      priorityControl?.classList.add('compact');
      $('[data-priority-toggle]')?.setAttribute('aria-expanded', 'false');
      if (activePriority === 'bank') {
        bankGroup=[];
        $$('[data-map-category]').forEach((item) => item.classList.remove('active'));
        activeMapLayer = 'places'; renderBankMap();
      } else if (activeMapLayer !== 'places') setMapLayer('places');
      else { updateBankSearchUI(false); clearMapLayers(); renderPlacesMap(); mapContext(); }
    }));
    $('[data-map-layers]')?.addEventListener('click', (event) => {
      const menu = $('[data-map-layer-menu]');
      const open = menu.hidden;
      menu.hidden = !open;
      event.currentTarget.setAttribute('aria-expanded', String(open));
    });
    $$('[data-map-layer]').forEach((button) => button.addEventListener('click', () => {
      $('[data-map-layer-menu]').hidden = true;
      $('[data-map-layers]').setAttribute('aria-expanded', 'false');
      setMapLayer(button.dataset.mapLayer);
    }));
    $('[data-back]')?.addEventListener('click', () => { history.length > 1 ? history.back() : location.assign('index.html'); });
    $$('[data-share]').forEach((button) => button.addEventListener('click', async () => { try { if (navigator.share) await navigator.share({ title: button.dataset.title || document.title, url: location.href }); else { await navigator.clipboard.writeText(location.href); toast(i18n.lang === 'en' ? 'Link copied' : 'ბმული დაკოპირდა'); } } catch { toast(i18n.lang === 'en' ? 'Share cancelled' : 'გაზიარება გაუქმდა'); } }));
  }

  document.addEventListener('click',async event=>{
    const button=event.target.closest('[data-save]');
    if(!button||button.disabled)return;
    button.disabled=true;
    try{
      const saved=await WemoStorage.toggle(button.dataset.save);
      if(document.body.dataset.page==='atlas'){render();return;}
      for(const control of $$('[data-save]').filter(control=>control.dataset.save===button.dataset.save)){
        control.classList.toggle('saved',saved);
        control.setAttribute('aria-pressed',String(saved));
        control.setAttribute('aria-label',saved?t('Remove saved place','შენახული ადგილის წაშლა'):t('Save place','ადგილის შენახვა'));
      }
    }catch(error){toast(window.WemoAccount.message(error));}
    finally{button.disabled=false;}
  });
  document.addEventListener('error',event=>{
    const image=event.target;
    if(image.matches?.('[data-place-photo]'))image.remove();
    else if(image.matches?.('.wb img')){
      const fallback=document.createElement('div');
      fallback.className=image.className+' wb-image-placeholder';
      fallback.setAttribute('aria-hidden','true');
      fallback.innerHTML=icon('camera');
      image.replaceWith(fallback);
    }
  },true);
  document.documentElement.lang = i18n.lang;
  document.body.classList.remove('lang-en', 'lang-ka'); document.body.classList.add(`lang-${i18n.lang}`);
  let started=false;
  const start=()=>{started=true;window.WemoBusiness?.hydrate();render();};
  if(window.WemoBackend?.enabled){
    $('#app').innerHTML=`<main class="page utility-page"><p role="status">${t('Loading Wemo…','Wemo იტვირთება…')}</p></main>`;
    window.WemoBackend.ready.then(start).catch(error=>{const app=document.getElementById('app');app.innerHTML='<main class="page account-page"><h1>Wemo</h1><p>'+escapeHtml(window.WemoAccount.message(error))+'</p><button class="primary" data-retry>'+ (i18n.lang==='ka'?'ხელახლა ცდა':'Try again')+'</button></main>';app.querySelector('[data-retry]').onclick=()=>location.reload();});
    window.addEventListener('wemo:sync',event=>{
      if(!started)return;
      const {accountChanged,savedChanged,catalogChanged}=event.detail;
      const page=document.body.dataset.page;
      const publicView=page==='business'&&WemoBackend.publicId()&&location.hash==='#public';
      if(accountChanged||(savedChanged&&page==='atlas')||(catalogChanged&&(publicView||['home','map','search','events','deals','atlas'].includes(page)))){
        window.WemoBusiness?.hydrate();render();
      }else if(savedChanged){
        for(const button of $$('[data-save]')){
          const saved=WemoStorage.has(button.dataset.save);
          button.classList.toggle('saved',saved);
          button.setAttribute('aria-pressed',String(saved));
        }
      }
    });
    window.addEventListener('wemo:connection',event=>{let notice=document.querySelector('.connection-notice');if(event.detail.ok){notice?.remove();return;}if(!notice){notice=document.createElement('p');notice.className='connection-notice';notice.setAttribute('role','status');document.body.append(notice);}notice.textContent=window.WemoAccount.message({code:'offline'});});
  }else {
    if(location.protocol==='https:'){
      const notice=document.createElement('p');
      notice.className='static-preview-notice';
      notice.textContent=t('Static preview · sample content and browser-only changes','საცდელი ვერსია · მაგალითები და მხოლოდ ბრაუზერში შენახული ცვლილებები');
      document.body.prepend(notice);
    }
    start();
  }
})();
