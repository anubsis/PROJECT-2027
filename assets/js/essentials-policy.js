(function(root){
  const maxAge=30*24*60*60*1000;
  function nightEligible(location,now=Date.now()){
    const v=location.verification;
    if(!v||v.status!=='verified'||v.schedule!=='24/7'||v.publicAccess!==true||location.closed||location.unresolvedAccessReport)return false;
    const checked=Date.parse(v.checkedAt),expires=Date.parse(v.expiresAt);
    let source;try{source=new URL(v.sourceUrl);}catch{return false;}
    return ['https:','http:'].includes(source.protocol)&&Number.isFinite(checked)&&Number.isFinite(expires)&&checked<=now&&now-checked<=maxAge&&expires>now&&expires>checked;
  }
  function matches(location,{category='money',provider=null,service='atms',query='',night=false,saved=null}={},now=Date.now()){
    const text=[location.addressEn,location.addressKa,location.cityEn,location.cityKa,location.nearbyEn,location.nearbyKa].join(' ').toLocaleLowerCase();
    return category==='money'&&(!provider||location.provider===provider)&&location.type===service&&(!night||nightEligible(location,now))&&(!saved||saved.includes(location.key))&&query.trim().toLocaleLowerCase().split(/\s+/).every(word=>text.includes(word));
  }
  const api={nightEligible,matches};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.WemoEssentialsPolicy=api;
})(typeof window==='object'?window:globalThis);
