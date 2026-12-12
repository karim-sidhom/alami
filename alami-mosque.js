/* Alami — mosquée la plus proche.
   Code repris de Salati (salati.kieda.online) tel quel :
   OpenStreetMap (lieux de culte dans un rayon de 2, 5, 10, 15 puis 25 km, églises/synagogues/temples écartés)
   + horaires d'adhan et d'iqama de la mosquée via Mawaqit quand elle y est inscrite (relais mawaqit-proxy de Salati). */
(function(){
  var APP="salati", QS="amenity=place_of_worship", DEF="\u0645\u0633\u062c\u062f", RADII=[2, 5, 10, 15, 25], BAD=["\u0643\u0646\u064a\u0633\u0629","\u0643\u0627\u062a\u062f\u0631\u0627\u0626\u064a\u0629","\u0643\u0646\u064a\u0633","\u0645\u0639\u0628\u062f","\u062f\u064a\u0631","church","cathedral","chapel","synagogue","temple","monastery","\u00e9glise","eglise","cath\u00e9drale","chapelle","monast\u00e8re","basilique"];
  function d2r(x){return x*Math.PI/180;}
  function hav(a,b,c,e){var R=6371,dl=d2r(c-a),dn=d2r(e-b),x=Math.sin(dl/2)*Math.sin(dl/2)+Math.cos(d2r(a))*Math.cos(d2r(c))*Math.sin(dn/2)*Math.sin(dn/2);return R*2*Math.atan2(Math.sqrt(x),Math.sqrt(1-x));}
  function vb(lat,lon,r){var lD=r/111.32,oD=r/(111.32*Math.max(Math.cos(d2r(lat)),0.1));return (lon-oD).toFixed(5)+','+(lat-lD).toFixed(5)+','+(lon+oD).toFixed(5)+','+(lat+lD).toFixed(5);}
  /* MAWAQIT dans le pont : adhan + iqama + jumua de la mosquée trouvée, renvoyés dans poi.mawaqit */
  var MWW='https://mawaqit-proxy.lordsidhom78.workers.dev', MWZ={};
  /* ADHAN LOCAL : même calcul que l'app (méthode Tunisie/Maghreb) — les iqama de la mosquée (+N ou heure fixe) s'appliquent dessus, plus sur les times périmés du worker */
  function mwLocalAdhan(lat,lng,dt0){
    try{
      var r2=function(x){return x*180/Math.PI;}, fa=function(a){return a-360*Math.floor(a/360);}, fh=function(h){return h-24*Math.floor(h/24);};
      var dt=dt0||new Date(), tz=-dt.getTimezoneOffset()/60, y=dt.getFullYear(), m=dt.getMonth()+1, d=dt.getDate();
      if(m<=2){y--;m+=12;} var A=Math.floor(y/100), B=2-A+Math.floor(A/4);
      var jd=Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5, D=jd-2451545.0;
      var g=fa(357.529+0.98560028*D), q=fa(280.459+0.98564736*D), L=fa(q+1.915*Math.sin(d2r(g))+0.020*Math.sin(d2r(2*g))), e=23.439-0.00000036*D;
      var RA=r2(Math.atan2(Math.cos(d2r(e))*Math.sin(d2r(L)),Math.cos(d2r(L))))/15, dec=r2(Math.asin(Math.sin(d2r(e))*Math.sin(d2r(L)))), EqT=q/15-fh(RA);
      var Dh=12+tz-lng/15-EqT;
      var ha=function(al,dir){ var c=(Math.sin(d2r(al))-Math.sin(d2r(lat))*Math.sin(d2r(dec)))/(Math.cos(d2r(lat))*Math.cos(d2r(dec))); if(c>1||c<-1) return null; var h=r2(Math.acos(c))/15; return dir==='rise'?Dh-h:Dh+h; };
      var asrA=r2(Math.atan(1/(1+Math.tan(d2r(Math.abs(lat-dec))))));
      var v=[ha(-18,'rise'),Dh,ha(asrA,'set'),ha(-0.8333,'set'),ha(-17,'set')];
      var out=v.map(function(h){ if(h===null||isNaN(h)) return null; h=fh(h); var hr=Math.floor(h), mn=Math.round((h-hr)*60); if(mn===60){mn=0;hr=(hr+1)%24;} return ('0'+hr).slice(-2)+':'+('0'+mn).slice(-2); });
      return out.every(function(x){return x;})?out:null;
    }catch(e){ return null; }
  }
  function mwToday(best,la,lo){
    try{
      var n5=function(t){t=t||[];return t.length>=6?[t[0],t[2],t[3],t[4],t[5]]:t.slice(0,5);};
      var nm=function(x){return (((x+720)%1440)+1440)%1440-720;};
      var fm=function(m){m=((m%1440)+1440)%1440;return ('0'+Math.floor(m/60)).slice(-2)+':'+('0'+(m%60)).slice(-2);};
      var rec=n5(best.times).map(mwTM); if(rec.length<5) return null;
      for(var k=0;k<5;k++) if(rec[k]===null) return null;
      var td=mwLocalAdhan(la,lo); if(!td) return null; var tm=td.map(mwTM), old=null, bd=Infinity;
      for(var j=0;j<=120;j++){ var a=mwLocalAdhan(la,lo,new Date(Date.now()-j*86400000)); if(!a) continue; var am=a.map(mwTM), df=Math.abs(am[2]-rec[2])+Math.abs(am[3]-rec[3]); if(df<bd){ bd=df; old=am; } }
      if(!old) return null;
      var iq=best.iqama||[], adhan=[], iqama=[];
      for(var i=0;i<5;i++){
        var ad=tm[i]+nm(rec[i]-old[i]); adhan.push(fm(ad));
        var v=(iq[i]===undefined||iq[i]===null)?'':String(iq[i]).trim();
        if(v==='') iqama.push(fm(ad));
        else if(v.indexOf(':')>=0){ var q=mwTM(v); iqama.push(q===null?v:fm(tm[i]+nm(q-old[i]))); }
        else { var off=parseInt(v.replace('+',''),10); iqama.push(isNaN(off)?fm(ad):fm(ad+off)); }
      }
      var q1=mwTM(iqama[1]), q2=mwTM(iqama[2]);
      if(q1!==null&&q2!==null&&(q2-q1)<20) iqama[1]=fm(q2-30);
      return {adhan:adhan,iqama:iqama};
    }catch(e){ return null; }
  }
  function mwTM(t){ if(!t||typeof t!=='string'||t.indexOf(':')<0) return null; var p=t.split(':').map(Number); if(isNaN(p[0])||isNaN(p[1])) return null; return p[0]*60+p[1]; }
  async function mwGet(u,ms){ var r=await fetch(u,{signal:AbortSignal.timeout(ms)}); if(!r.ok) throw new Error('s'+r.status); return r.json(); }
  function mwZone(lat,lng){
    var k=lat.toFixed(3)+','+lng.toFixed(3);
    if(MWZ[k]) return MWZ[k];
    var ck='mawaqit_zone_'+k+'_'+new Date().toISOString().slice(0,10);
    try{ var raw=localStorage.getItem(ck); if(raw){ var l0=JSON.parse(raw); if(Array.isArray(l0)&&l0.length) return MWZ[k]=Promise.resolve(l0); } }catch(e){}
    var url='https://mawaqit.net/api/2.0/mosque/search?lat='+lat+'&lon='+lng+'&word=&locale=fr&limit=50';
    var px=[function(u){return 'https://api.allorigins.win/raw?url='+encodeURIComponent(u);},function(u){return 'https://api.codetabs.com/v1/proxy/?quest='+encodeURIComponent(u);},function(u){return 'https://corsproxy.io/?url='+encodeURIComponent(u);}];
    var p=mwGet(MWW+'/mosques?lat='+lat+'&lon='+lng,8000)
      .catch(function(){ return mwGet(MWW+'/?url='+encodeURIComponent(url),12000); })
      .catch(function(){ return Promise.any(px.map(function(b){ return mwGet(b(url),12000); })); })
      .then(function(d){
        var l=Array.isArray(d)?d:((d&&d.mosques)||[]);
        if(l.length){ try{ localStorage.setItem(ck,JSON.stringify(l)); }catch(e){} } else delete MWZ[k];
        return l;
      })
      .catch(function(){ delete MWZ[k]; return []; });
    return MWZ[k]=p;
  }
  function mwPick(list,la,lo){
    var best=null,bd=Infinity;
    (list||[]).forEach(function(m){ var a=parseFloat(m.latitude),b=parseFloat(m.longitude); if(isNaN(a)||isNaN(b)) return; var d=hav(la,lo,a,b)*1000; if(d<bd){ bd=d; best=m; } });
    if(!best||bd>500) return null;
    var t=best.times||[]; if(t.length<5) return null;
    var mt=mwToday(best,la,lo); if(!mt) return null;
    var adhan=mt.adhan, iqama=mt.iqama;
    var jumua=[best.jumua,best.jumua2,best.jumua3].filter(function(j){ return typeof j==='string'&&j.indexOf(':')>=0; });
    if(!jumua.length&&best.jumuaAsDuhr&&adhan[1]) jumua.push(adhan[1]);
    return {adhan:adhan,iqama:iqama,jumua:jumua,name:best.name||best.label||'',slug:best.slug||''};
  }
  async function search(lat,lng){
    var zoneP=mwZone(lat,lng);
    for(var i=0;i<RADII.length;i++){
      var r=RADII[i], ctrl=new AbortController(), t=setTimeout(function(){ctrl.abort();},12000), places;
      try{
        var res=await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&'+QS+'&viewbox='+vb(lat,lng,r)+'&bounded=1&limit=50&accept-language=ar',{signal:ctrl.signal});
        if(!res.ok) return null;
        places=await res.json();
      }catch(e){ return null; }finally{ clearTimeout(t); }
      var best=null, all=[];
      (places||[]).forEach(function(p){
        var la=parseFloat(p.lat), lo=parseFloat(p.lon); if(isNaN(la)||isNaN(lo)) return;
        var nm=p.name||(p.display_name&&p.display_name.split(',')[0].trim())||DEF, low=nm.toLowerCase();
        for(var k=0;k<BAD.length;k++){ if(low.indexOf(BAD[k])>=0) return; }
        var dk=hav(lat,lng,la,lo); if(dk>r) return;
        var it={name:nm,lat:la,lng:lo,dk:dk};
        if(!all.some(function(x){ return x.lat===la&&x.lng===lo; })) all.push(it);
        if(!best||dk<best.dk) best=it;
      });
      if(best){
        var zl=[]; try{ zl=await zoneP; }catch(e){}
        all.sort(function(x,y){ return x.dk-y.dk; });
        var pl=all.map(function(x){ var m=null; try{ m=mwPick(zl,x.lat,x.lng); }catch(e){} return {name:x.name,lat:x.lat,lng:x.lng,dist:x.dk*1000,mawaqit:m}; });
        var mw=null; try{ mw=mwPick(zl,best.lat,best.lng); }catch(e){}
        return {name:best.name,lat:best.lat,lng:best.lng,dist:best.dk*1000,mawaqit:mw,pois:pl};
      }
    }
    return null;
  }
  /* mosquée la plus proche qui publie ses horaires sur Mawaqit (adhan + iqama + jumua du jour, recalés comme dans Salati) */
  async function nearestIqama(lat,lng){
    var l=[]; try{ l=await mwZone(lat,lng); }catch(e){}
    var best=null,bd=Infinity;
    (l||[]).forEach(function(m){ var a=parseFloat(m.latitude),b=parseFloat(m.longitude); if(isNaN(a)||isNaN(b)||(m.times||[]).length<5) return; var d=hav(lat,lng,a,b)*1000; if(d<bd){ bd=d; best=m; } });
    if(!best) return null;
    var la=parseFloat(best.latitude), lo=parseFloat(best.longitude), mt=mwToday(best,la,lo); if(!mt) return null;
    var jumua=[best.jumua,best.jumua2,best.jumua3].filter(function(j){ return typeof j==='string'&&j.indexOf(':')>=0; });
    if(!jumua.length&&best.jumuaAsDuhr&&mt.adhan[1]) jumua.push(mt.adhan[1]);
    return {name:best.name||best.label||'',lat:la,lng:lo,dist:bd,adhan:mt.adhan,iqama:mt.iqama,jumua:jumua};
  }
  window.AlamiMosque={search:search,nearestIqama:nearestIqama};
})();
