// Indie Craft Studio — Privacy-first aggregate telemetry (zero cookies, zero PII, non-blocking)
(function(){
  if (location.protocol === 'file:') return;
  var API = 'https://indie-craft-studio-api.cf-studio-api.workers.dev/e';
  var seg = (location.pathname.split('/').filter(Boolean)[0] || 'hub').toLowerCase();
  var ref = 'direct';
  try {
    if (document.referrer) {
      var h = new URL(document.referrer).hostname.replace(/^www\./, '');
      if (h && h !== location.hostname) ref = h;
    }
  } catch(e) {}

  function send(ev, sec) {
    var payload = JSON.stringify({ app: seg, ev: ev, ref: ref, sec: sec || 0 });
    try {
      fetch(API, {
        method: 'POST',
        mode: 'cors',
        credentials: 'omit',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true
      }).catch(function(){});
    } catch(e) {}
  }

  var t0 = Date.now();
  var started = false;
  var sessionSent = false;

  send('view', 0);

  window.addEventListener('pointerdown', function(e) {
    if (!started) { started = true; send('start', 0); }
    var el = e.target && e.target.closest ? e.target.closest('button, a') : null;
    if (!el) return;
    var id = (el.id || '').toLowerCase();
    if (id.indexOf('support') !== -1 || id.indexOf('collector') !== -1 || id.indexOf('pack') !== -1) send('pay_open', 0);
    else if (id.indexOf('share') !== -1 || id.indexOf('export') !== -1 || id.indexOf('download') !== -1 || id.indexOf('postcard') !== -1) send('share', 0);
  }, { passive: true });

  function flushSession() {
    if (sessionSent) return;
    sessionSent = true;
    var sec = Math.max(1, Math.round((Date.now() - t0) / 1000));
    send('session', sec);
  }
  document.addEventListener('visibilitychange', function() { if (document.visibilityState === 'hidden') flushSession(); });
  window.addEventListener('pagehide', flushSession);
})();
