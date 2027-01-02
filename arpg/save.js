/* 保存は端末の中だけ */
(() => { const K = 'lastsymphonia-v1', def = { bgm: .6, se: .8, auto: false, best: 0, wins: 0 }; let d = { ...def }; try { d = { ...def, ...JSON.parse(localStorage.getItem(K) || '{}') }; } catch { }
LS.save = { d, put(o) { Object.assign(d, o); try { localStorage.setItem(K, JSON.stringify(d)); } catch { } } }; })();
