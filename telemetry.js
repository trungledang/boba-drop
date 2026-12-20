// One aggregate per milestone per page. Never forward a URL, player name or ID.
(() => {
  if (location.hostname !== 'trungledang.github.io' || navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return;
  const queue = [];
  const gap = 1150; // All counters share one daily KV key.
  let timer;
  function drain() {
    if (!queue.length) { timer = null; return; }
    fetch('https://indie-craft-studio-api.cf-studio-api.workers.dev/e', {
      method:'POST', credentials:'omit', referrerPolicy:'no-referrer', keepalive:true,
      headers:{'Content-Type':'application/json'}, body:JSON.stringify(queue.shift())
    }).catch(() => {});
    timer = setTimeout(drain, gap);
  }
  function count(ev, app = 'boba-drop', sec = 0) {
    queue.push({app, ev, ref, sec});
    if (!timer) drain();
  }
  let ref = 'direct';
  const from = new URLSearchParams(location.search).get('from');
  const miu = ['miu-card', 'miu-cart', 'miu'].includes(from);
  if (miu) {
    ref = from;
    // Only consume a fresh, same-tab handoff once. Reconstruct known labels only.
    try {
      const key = 'boba:miu:pending';
      const raw = sessionStorage.getItem(key);
      sessionStorage.removeItem(key);
      const data = JSON.parse(raw);
      const source = from === 'miu' ? 'direct' : from.slice(4);
      const suffix = source === 'direct' ? '' : '-' + source;
      if (data && data.source === source && Date.now() - data.time >= 0 && Date.now() - data.time < 30000 && Array.isArray(data.apps)) {
        for (const event of ['', '-full', '-found', '-five', '-music']) {
          const app = 'boba-miu' + event + suffix;
          if (data.apps.includes(app)) queue.push({app, ev:'start', ref:source});
        }
      }
    } catch {} // Storage may be disabled. Play is independent of counters.
    timer = setTimeout(drain, gap);
  } else if (document.referrer) {
    try {
      const host = new URL(document.referrer).hostname.replace(/^www\./, '');
      if (host && host !== location.hostname) ref = host;
    } catch {}
  }
  const opened = Date.now();
  count('view');
  window.addEventListener('pointerdown', () => count('start'), {once:true, passive:true});
  window.addEventListener('boba-drop', () => count('start', miu ? 'boba-play-' + from : 'boba-play'), {once:true});
  document.getElementById('btnSupport').addEventListener('click', () => count('pay_open'));
  document.getElementById('btnExportCard').addEventListener('click', () => count('share'));
  let ended = false;
  function finish() {
    if (ended) return;
    ended = true;
    count('session', 'boba-drop', Math.max(1, Math.round((Date.now() - opened) / 1000)));
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) finish(); });
  window.addEventListener('pagehide', finish);
})();
