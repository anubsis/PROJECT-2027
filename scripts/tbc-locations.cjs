'use strict';
const {validLocation}=require('../assets/js/bank-map.js');
const endpoint='https://apigw.tbcbank.ge/api/v1/atmsAndBranches/list';
const sourceUrl='https://tbcbank.ge/en/atms&branches';
const serviceTypes={ATM:'atms',BRANCH:'branches',CDM:'cashin'};
function requestBody(locale){return {filter:[],locale,keyword:'',myLocation:{latitude:0,longitude:0}};}
function sourceKey(row){return String(row.type).toUpperCase()+':'+row.id;}
function text(value){return typeof value==='string'?value.trim():'';}
function hours(rows){return Array.isArray(rows)?rows.map(r=>({day:text(r.weekDay),start:text(r.startTime),end:text(r.endTime)})):[];}
function normalize(en,ka){
  const type=serviceTypes[String(en.type).toUpperCase()];
  if(!type||en.id===null||en.id===undefined||String(en.id).trim()==='')throw Error('Unknown TBC service or missing ID');
  if(!ka||sourceKey(en)!==sourceKey(ka)||en.latitude!==ka.latitude||en.longitude!==ka.longitude)throw Error('TBC locale/coordinate mismatch: '+sourceKey(en));
  const r={id:String(en.id),provider:'tbc',type,sourceType:en.type,sourceUrl,nameEn:text(en.name),nameKa:text(ka.name),addressEn:text(en.address),addressKa:text(ka.address),cityEn:text(en.regionName),cityKa:text(ka.regionName),nearbyEn:text(en.location),nearbyKa:text(ka.location),placementEn:text(en.placement),placementKa:text(ka.placement),lat:en.latitude,lng:en.longitude,currencies:Array.isArray(en.currencies)?en.currencies.filter(x=>typeof x==='string'):[],fullTime:en.worksallday===true&&ka.worksallday===true,hoursEn:hours(en.workHours),hoursKa:hours(ka.workHours)};
  if(!validLocation(r))throw Error('Invalid TBC coordinates: '+r.id);
  return r;
}
function buildSnapshots(en,ka,updatedAt=new Date().toISOString()){
  if(!Array.isArray(en)||!en.length||!Array.isArray(ka)||en.length!==ka.length)throw Error('Empty, incomplete or malformed TBC directory');
  const georgian=new Map();for(const row of ka){const key=sourceKey(row);if(georgian.has(key))throw Error('Duplicate TBC source ID');georgian.set(key,row);}
  const groups={atms:[],branches:[],cashin:[]},seen=new Set(),quarantined=[];
  for(const row of en){const key=sourceKey(row);if(seen.has(key))throw Error('Duplicate TBC source ID');seen.add(key);const r=normalize(row,georgian.get(key));
    // Exact published coordinate conflicts with the Kutaisi address; never guess a replacement.
    if(r.type==='branches'&&r.id==='1165'&&r.lat===42.70271&&r.lng===42.27194){quarantined.push({...r,reason:'Coordinates conflict with Kutaisi, Paliashvili 29; latitude/longitude appear reversed. Await provider correction.'});continue;}
    groups[r.type].push(r);
  }
  const snapshots={};for(const [type,locations] of Object.entries(groups)){if(!locations.length)throw Error('Missing TBC service: '+type);locations.sort((a,b)=>a.id.localeCompare(b.id,undefined,{numeric:true}));snapshots[type]={provider:'tbc',type,total:locations.length,sourceTotal:en.filter(r=>serviceTypes[String(r.type).toUpperCase()]===type).length,updatedAt,sourceUrl,sourceEndpoint:endpoint,locations};}
  return {snapshots,quarantined};
}
module.exports={endpoint,sourceUrl,requestBody,normalize,buildSnapshots};
