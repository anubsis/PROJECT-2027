'use strict';
const fs=require('node:fs'),path=require('node:path');
const {endpoint,requestBody,buildSnapshots}=require('./tbc-locations.cjs');
async function refresh(){
  const results=await Promise.all(['en-US','ka-GE'].map(async locale=>{
    const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(requestBody(locale)),signal:AbortSignal.timeout(30000)});
    if(!response.ok)throw Error('TBC '+locale+': HTTP '+response.status);
    return response.json();
  }));
  const {snapshots,quarantined}=buildSnapshots(...results);
  // Validate the entire bilingual import before changing any existing snapshot.
  const output=path.join(__dirname,'..','assets','data');fs.mkdirSync(output,{recursive:true});
  for(const [type,data] of Object.entries(snapshots)){
    const target=path.join(output,'tbc-'+type+'.json'),temporary=target+'.tmp';
    fs.writeFileSync(temporary,JSON.stringify(data));fs.renameSync(temporary,target);
    console.log(type+': '+data.total+' published / '+data.sourceTotal+' official records');
  }
  fs.writeFileSync(path.join(output,'tbc-quarantine.json'),JSON.stringify({updatedAt:snapshots.atms.updatedAt,locations:quarantined},null,2));
  console.log('Quarantined: '+quarantined.length);
}
if(require.main===module)refresh().catch(error=>{console.error(error.message);process.exitCode=1;});
module.exports={refresh};
