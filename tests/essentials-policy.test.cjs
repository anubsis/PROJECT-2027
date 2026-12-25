const {test}=require('node:test');
const assert=require('node:assert/strict');
const {nightEligible,matches}=require('../assets/js/essentials-policy.js');
const now=Date.parse('2026-12-25T12:00:00Z');
const verified={type:'atms',key:'bog:atms:1',addressEn:'Batumi, Rustaveli 1',verification:{status:'verified',schedule:'24/7',publicAccess:true,sourceUrl:'https://example.org/branch-hours',checkedAt:'2026-12-20T12:00:00Z',expiresAt:'2027-01-10T12:00:00Z'}};
test('Night requires both fresh schedule evidence and confirmed public access',()=>{
  assert.equal(nightEligible(verified,now),true);
  assert.equal(nightEligible({fullTime:true},now),false);
  for(const edit of [{status:'pending'},{schedule:'09:00-18:00'},{publicAccess:false},{sourceUrl:''},{sourceUrl:'javascript:alert(1)'},{checkedAt:'bad'},{checkedAt:'2026-12-26'},{checkedAt:'2026-11-01'},{expiresAt:'2026-12-24'}])assert.equal(nightEligible({...verified,verification:{...verified.verification,...edit}},now),false,JSON.stringify(edit));
  assert.equal(nightEligible({...verified,closed:true},now),false);
  assert.equal(nightEligible({...verified,unresolvedAccessReport:true},now),false);
});
test('Filtering cannot broaden a Night search to unverified data',()=>{
  assert.equal(matches(verified,{night:true,query:'batumi rustaveli'},now),true);
  assert.equal(matches({...verified,verification:null,fullTime:true},{night:true},now),false);
  assert.equal(matches(verified,{category:'pharmacy'},now),false);
  assert.equal(matches(verified,{service:'bogpay'},now),false);
  assert.equal(matches(verified,{saved:[]},now),false);
  assert.equal(matches(verified,{saved:[verified.key]},now),true);
});
