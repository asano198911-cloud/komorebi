/* ===== アプリとして使う ===== ホーム画面に置く・電波がなくても遊べるように絵を保存する。1つのHTMLファイルや埋めこみで開いたときは何もしない */
const WEBAPP=/^https?:$/.test(location.protocol)&&window.top===window&&!window.IMGS&&'serviceWorker'in navigator,STANDALONE=matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches||navigator.standalone===true,IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
let askInstall=null;
if(WEBAPP){addEventListener('beforeinstallprompt',e=>{e.preventDefault();askInstall=e});addEventListener('appinstalled',()=>{askInstall=null;toast('ホーム画面に追加しました')});
 const reg=()=>navigator.serviceWorker.register('sw.js').catch(()=>{});document.readyState==='complete'?reg():addEventListener('load',reg);
 const s0=settings;settings=function(){s0();$('cb').insertAdjacentHTML('beforeend',`<div class="row c">${STANDALONE?'':'<button class="btn" data-app="in">ホーム画面に置く</button>'}<button class="btn b" data-app="off">電波なしで遊ぶ準備</button></div>`)};
 document.addEventListener('click',e=>{const k=e.target.closest?.('[data-app]')?.dataset.app;if(k){sfx('tap');k==='in'?installHelp():offline()}})}
async function installHelp(){if(askInstall){const e=askInstall;askInstall=null;e.prompt();return}
 const share='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg>';
 modal('ホーム画面に置く',`<ol class="steps">${(IOS?[`<span>Safariの共有ボタン ${share} をタップ</span>`,'<span>「ホーム画面に追加」をタップ</span>','<span>「追加」をタップすると、アイコンができます</span>']:['<span>Chromeの右上の「⋮」をタップ</span>','<span>「ホーム画面に追加」か「アプリをインストール」をタップ</span>','<span>「インストール」をタップすると、アイコンができます</span>']).map(t=>`<li>${t}</li>`).join('')}</ol><p>セーブデータがアプリに出てこないときは、ここの「セーブ・ロード」で文字をコピーして、アプリ側で読みこんでください。</p><div class="row c"><button class="btn b" data-k="save">セーブ・ロード</button></div>`);
 $('cb').onclick=e=>{if(e.target.closest('[data-k="save"]')){sfx('tap');saveBox()}}}
/* 絵をまとめて保存する。途中で閉じても、次は続きから */
async function offline(){const r=await Promise.race([navigator.serviceWorker.ready,new Promise(r=>setTimeout(r,4000))]);const w=r?.active;if(!w)return toast('まだ準備中です。少し待ってからもう一度どうぞ');
 const ch=new MessageChannel();let n=0,all=0,box;modal('電波なしで遊ぶ準備','<p>絵をこの端末に保存します（約50MB）。Wi-Fiがおすすめです。とじても続きます。</p><div class="bar" style="height:14px;position:relative;background:#200a0c"><i id="offb" style="position:absolute;inset:0;transform-origin:0 50%;transform:scaleX(0);background:#4fdc35"></i></div><p id="offt" role="status">しらべています…</p>');box=$('offb');
 ch.port1.onmessage=e=>{({n,all}=e.data);if(!box.isConnected){if(e.data.end)toast(e.data.bad?'保存できない絵がありました':'電波なしで遊ぶ準備ができました');return}box.style.transform=`scaleX(${all?n/all:1})`;$('offt').textContent=e.data.end?e.data.bad?`${e.data.bad}枚が保存できませんでした。電波のよい所でもう一度どうぞ。`:'準備ができました。電波がなくても遊べます。':`${n} / ${all}枚`};
 navigator.storage?.persist?.().catch(()=>{});w.postMessage('all',[ch.port2])}
