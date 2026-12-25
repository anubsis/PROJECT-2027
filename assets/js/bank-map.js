/* Shared location checks and deterministic clustering for the banking map. */
(function (root) {
  const suspectCoordinates = [
    // Official feed checked 2026-12-25. These coordinates conflict with the
    // supplied address. Withhold only this exact coordinate until BOG corrects it.
    ['ATM10180', 41.698861, 41.543421], // Krtsanisi, Tbilisi; offshore near Batumi
    ['ATM11849', 41.993117, 40.78482], // Marneuli air base; Black Sea
    ['ATM11840', 42.444444, 41.444444], // Sajijao, Khobi; offshore
    ['011299', 41.373299, 41.371799] // Rurua Street, Batumi; outside the city in Turkey
  ];
  function validLocation(location) {
    return Boolean(location && typeof location.id === 'string' && location.id.trim() &&
      Number.isFinite(location.lat) && Number.isFinite(location.lng) &&
      location.lat >= 40 && location.lat <= 44 && location.lng >= 39 && location.lng <= 48 &&
      !suspectCoordinates.some(([id,lat,lng]) => location.id === id &&
        Math.abs(location.lat-lat)<0.000001 && Math.abs(location.lng-lng)<0.000001));
  }
  function cleanLocations(locations) {
    const seen = new Set();
    return locations.filter(location => {
      if (!validLocation(location) || seen.has(location.id)) return false;
      seen.add(location.id);
      return true;
    });
  }
  function clusterLocations(locations, project, radius) {
    const cells = new Map(), clusters = [];
    // Stable source order and whole-dataset grouping prevent pan-dependent pins.
    for (const location of [...locations].sort((a,b)=>a.id.localeCompare(b.id))) {
      const point = project(location);
      const x = Math.floor(point.x/radius), y = Math.floor(point.y/radius);
      let match;
      for (let dx=-1;dx<=1&&!match;dx++) {
        for (let dy=-1;dy<=1&&!match;dy++) {
          match=(cells.get((x+dx)+':'+(y+dy))||[]).find(cluster=>
            Math.hypot(point.x-cluster.pointX,point.y-cluster.pointY)<=radius);
        }
      }
      if (match) {
        match.locations.push(location);
      } else {
        match={locations:[location],pointX:point.x,pointY:point.y,lat:location.lat,lng:location.lng};
        clusters.push(match);
        const key=x+':'+y;
        if(!cells.has(key))cells.set(key,[]);
        cells.get(key).push(match);
      }
    }
    // Only numbered groups use a centroid. Single pins always use source coordinates.
    for (const cluster of clusters) {
      cluster.lat=cluster.locations.reduce((sum,location)=>sum+location.lat,0)/cluster.locations.length;
      cluster.lng=cluster.locations.reduce((sum,location)=>sum+location.lng,0)/cluster.locations.length;
    }
    return clusters;
  }
  const api={validLocation,cleanLocations,clusterLocations};
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.WemoBankMap=api;
})(typeof window==='object'?window:globalThis);
