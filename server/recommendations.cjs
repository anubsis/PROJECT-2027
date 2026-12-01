'use strict';

const categories = new Set(['restaurants','beach-clubs','hotels','activities','events','bars','tours']);
const locations = [
  ['batumi','ბათუმი','ბათუმში'], ['tbilisi','თბილისი','თბილისში'],
  ['kutaisi','ქუთაისი','ქუთაისში'], ['kakheti','კახეთი','კახეთში'],
  ['gudauri','გუდაური','გუდაურში']
];
const preferenceNames = [
  ['wifi','wi fi','ვაიფაი','ვაი ფაი'],
  ['vegan options','ვეგანური არჩევანი'],
  ['vegetarian options','ვეგეტარიანული არჩევანი'],
  ['parking','პარკინგი'],
  ['outdoor seating','ღია სივრცე'],
  ['wheelchair accessible','ეტლით მისაწვდომი'],
  ['pet friendly','ცხოველებისთვის დაშვებული']
];
const normalize = value => String(value ?? '').normalize('NFKC').toLowerCase()
  .replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const aliases = (groups, term) => groups.find(group=>group.includes(term)) || [term];
const terms = value => value.split(/[,;\n]+/).map(normalize).filter(Boolean);

function recommend(input, getPublished) {
  const location = normalize(typeof input.location === 'string' ? input.location.slice(0,100) : '');
  if (!location) return {status:'clarify',field:'location'};
  const category = input.category || 'all';
  const rawBudget = input.budget == null ? '' : String(input.budget).trim();
  if (category !== 'all' && !categories.has(category)) return {status:'clarify',field:'category'};
  if (rawBudget && (!/^\d{1,6}(\.\d{1,2})?$/.test(rawBudget) || Number(rawBudget)>100000)) {
    return {status:'clarify',field:'budget'};
  }
  const budget = rawBudget ? Number(rawBudget) : null;
  const preferences = [...new Set(terms(typeof input.preferences === 'string' ? input.preferences.slice(0,250) : ''))];
  const regions = aliases(locations,location);
  const matches = [];
  for (const {business} of getPublished()) {
    const address = ' ' + normalize(business.address) + ' ';
    if (!regions.some(region=>address.includes(' '+region+' '))) continue;
    if (category!=='all' && business.category!==category) continue;
    const price = business.pricePerPerson ? Number(business.pricePerPerson) : null;
    if (budget!==null && (price===null || !Number.isFinite(price) || price>budget)) continue;
    const amenities = terms(business.amenities || '');
    if (!preferences.every(term=>aliases(preferenceNames,term).some(label=>amenities.includes(label)))) continue;
    matches.push({
      id:business.id,name:business.name,address:business.address,category:business.category,
      pricePerPerson:price,preferences,
      href:'business.html?business='+encodeURIComponent(business.id)+'#public'
    });
  }
  if (budget!==null) matches.sort((a,b)=>a.pricePerPerson-b.pricePerPerson || a.name.localeCompare(b.name));
  return {status:matches.length?'matches':'empty',places:matches.slice(0,5)};
}

module.exports = { recommend };
