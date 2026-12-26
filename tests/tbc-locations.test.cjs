const {test}=require('node:test'),assert=require('node:assert/strict');
const {buildSnapshots,normalize}=require('../scripts/tbc-locations.cjs');
const {matches,nightEligible}=require('../assets/js/essentials-policy.js');
const row=(id,type='ATM')=>({id,type,latitude:41.65,longitude:41.63,name:type,address:'Address',regionName:'Batumi',workHours:[],worksallday:false,currencies:['GEL']});
test('TBC preserves exact coordinates, localizes by ID and never infers 24/7 from missing hours',()=>{
  const en=[row(1),row(2,'Branch'),row(3,'Cdm')],ka=[...en].reverse().map(r=>({...r,address:'მისამართი'}));
  const {snapshots}=buildSnapshots(en,ka);
  const atm=snapshots.atms.locations[0];assert.equal(atm.lat,41.65);assert.equal(atm.lng,41.63);assert.equal(atm.addressKa,'მისამართი');assert.equal(atm.fullTime,false);assert.equal(nightEligible(atm),false);
  assert.equal(snapshots.cashin.locations[0].sourceType,'Cdm');
  assert.equal(matches(atm,{provider:'bog'}),false);assert.equal(matches(atm,{provider:'tbc'}),true);
  assert.throws(()=>buildSnapshots(en,ka.slice(1)),/incomplete/);
  assert.throws(()=>buildSnapshots([...en,en[0]],[...ka,ka[0]]),/Duplicate/);
  assert.throws(()=>normalize(en[0],{...en[0],latitude:42}),/mismatch/);
  assert.throws(()=>normalize({...en[0],latitude:0},{...en[0],latitude:0}),/coordinates/);
  assert.throws(()=>normalize(row(1,'UNKNOWN'),row(1,'UNKNOWN')),/Unknown/);
});
test('TBC withholds only the exact suspect Kutaisi coordinate; provider corrections requalify it',()=>{
  const rows=[row(1),row(2,'Branch'),row(3,'Cdm'),{...row(1165,'Branch'),latitude:42.70271,longitude:42.27194}];
  const held=buildSnapshots(rows,rows);assert.equal(held.quarantined.length,1);assert.equal(held.snapshots.branches.sourceTotal,2);assert.equal(held.snapshots.branches.total,1);
  const corrected=rows.map(r=>r.id===1165?{...r,latitude:42.27194,longitude:42.70271}:r);
  assert.equal(buildSnapshots(corrected,corrected).quarantined.length,0);
});
test('Saved TBC snapshots have valid complete service groups and namespaced identities',()=>{
  const keys=new Set();let published=0,source=0;
  for(const type of ['atms','branches','cashin']){
    const data=require('../assets/data/tbc-'+type+'.json');assert.equal(data.provider,'tbc');assert.equal(data.total,data.locations.length);assert.ok(data.total>0);assert.ok(Date.parse(data.updatedAt));
    for(const r of data.locations){assert.equal(r.type,type);assert.equal(r.provider,'tbc');assert.ok(r.addressEn||r.addressKa);assert.ok(r.lat>=40&&r.lat<=44&&r.lng>=39&&r.lng<=48);const key=`tbc:${type}:${r.id}`;assert.ok(!keys.has(key));keys.add(key);}
    published+=data.total;source+=data.sourceTotal;
  }
  const quarantine=require('../assets/data/tbc-quarantine.json');assert.equal(published+quarantine.locations.length,source);
});
