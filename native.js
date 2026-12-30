/* アプリのときは、セーブデータをiPhone側にも控える。ブラウザのときは、オフラインでも開けるようにする */
(()=>{const KEY='komorebi-shitateya',C=window.Capacitor,had=(()=>{try{return localStorage.getItem(KEY)!==null}catch(e){return true}})();
 if(C?.isNativePlatform?.()){const P=(m,o)=>C.nativePromise('Preferences',m,o);let ready=had,last='';
  const keep=()=>{if(!ready)return;const v=localStorage.getItem(KEY);if(v&&v!==last){last=v;P('set',{key:KEY,value:v}).catch(()=>{last=''})}};
  if(!had)P('get',{key:KEY}).then(r=>{if(r?.value){localStorage.setItem(KEY,r.value);last=r.value;location.reload()}else ready=true}).catch(()=>{ready=true});
  setInterval(keep,3000);addEventListener('pagehide',keep);document.addEventListener('visibilitychange',keep)}
 else if('serviceWorker'in navigator&&/^http/.test(location.protocol))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))})();
