/* The only settings. ENDPOINT: the Apps Script address ending in /exec. DEMO true: nothing is sent and the page says so. */
var ENDPOINT = 'https://script.google.com/macros/s/AKfycbzW0k9xUUdE784qwCa7WAiMMMcsATsY7hLfeo90cf30bCcfj7b1TjqXGD5_6qbkuzNc/exec', DEMO = false;
(function () {
  var d = document, L = d.documentElement.lang, T = window.TXT, q = new URLSearchParams(location.search), form = d.getElementById('lead');
  var dl = window.dataLayer = window.dataLayer || [], push = function (event, more) { dl.push(Object.assign({ event: event }, more || {})); };
  var office = d.body.dataset.office, type = 'viewing', from = 'page', all = function (s) { return [].slice.call(d.querySelectorAll(s)); };

  // Ad details stay for the visit, also when the language is changed.
  var KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'gbraid', 'wbraid'], ad = {};
  try { ad = JSON.parse(sessionStorage.getItem('ad') || '{}'); } catch (e) {}
  if (KEYS.some(function (k) { return q.get(k); })) { ad = {}; KEYS.forEach(function (k) { if (q.get(k)) ad[k] = q.get(k).slice(0, 300); }); }
  try { sessionStorage.setItem('ad', JSON.stringify(ad)); } catch (e) {}
  all('[data-lang]').forEach(function (a) { a.addEventListener('click', function () { var u = new URL(a.href); q.forEach(function (v, k) { if (k !== 'lang') u.searchParams.set(k, v); }); a.href = u; }); });

  function setType(t) { type = t; d.getElementById('send').textContent = T.send[t]; d.getElementById('rq').textContent = T.rq[t]; }
  function setOffice(o) { office = o; form.elements.office_choice.value = o; }
  all('[data-ask]').forEach(function (a) {
    a.addEventListener('click', function () { if (a.dataset.office) { setOffice(a.dataset.office); if (form.elements.property_type.value === 'showroom') { form.elements.property_type.value = 'office'; d.getElementById('shop').hidden = true; } } from = a.dataset.from; setType(a.dataset.ask); push('cta_click', { office: office, request_type: type, form_location: from }); });
  });
  all('a[href^="tel:"]').forEach(function (a) { a.addEventListener('click', function () { push('call_click'); }); });
  all('[data-wa]').forEach(function (a) { a.addEventListener('click', function () { push('cta_click', { office: office, request_type: 'whatsapp', form_location: a.dataset.wa }); }); });
  all('[data-map]').forEach(function (a) { a.addEventListener('click', function () { push('get_directions'); }); });
  all('video').forEach(function (v) { v.addEventListener('play', function () { push('video_play', { video_name: v.id }); }, { once: true }); });
  all('details').forEach(function (x) { x.addEventListener('toggle', function () { var v = x.querySelector('video'); if (v && !x.open) v.pause(); }); });
  all('.gal').forEach(function (g) {
    var u = g.querySelector('ul'), sign = d.documentElement.dir === 'rtl' ? -1 : 1;
    all.call(null, '#' + g.id + ' button').forEach(function (b) { b.addEventListener('click', function () { u.scrollBy({ left: sign * b.dataset.go * u.firstElementChild.offsetWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }); });
  });
  if ('IntersectionObserver' in window) {
    var stick = d.querySelector('.stick'), seen = {};
    new IntersectionObserver(function (e) { var on = e[0].isIntersecting; stick.classList.toggle('off', on); if (on && !seen.form) { seen.form = 1; push('form_view'); } }, { threshold: 0.08 }).observe(d.getElementById('request'));
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && !seen[e.target.id]) { seen[e.target.id] = 1; push('office_view', { office: e.target.id }); } }); }, { threshold: 0.2 });
    all('.office').forEach(function (o) { io.observe(o); });
  }

  // Phone: Saudi mobile, landline and 9200; other countries 8 to 15 digits.
  function phone(raw, code) {
    var s = String(raw).replace(/[\u0660-\u0669\u06F0-\u06F9]/g, function (c) { return c.charCodeAt(0) & 15; }).replace(/[^\d+]/g, ''), typed = /^(\+|00)/.test(s);
    s = s.replace(/^(\+|00)/, '').replace(/\D/g, '');
    if (!typed) { if (code === '966' && /^966\d{9}$/.test(s)) s = s.slice(3); if (code !== '966' && s.indexOf(code) === 0 && s.length > 10) s = s.slice(code.length); s = code + s.replace(/^0/, ''); }
    if (/^966/.test(s)) { s = s.replace(/^9660/, '966'); return /^966(5\d{8}|1\d{8}|9200\d{5})$/.test(s) ? '+' + s : null; }
    return /^\d{8,15}$/.test(s) ? '+' + s : null;
  }
  window.phoneCheck = phone;
  var val = function (n) { var r = form.elements[n]; return String(r && r.value || '').trim(); };
  var CHECK = {
    name: function () { return val('name').length < 2 && T.err.name; },
    phone: function () { return !val('phone') ? T.err.phone : !phone(val('phone'), val('code')) && T.err.phone2; },
    company: function () { return val('company').length < 2 && T.err.company; },
    property_type: function () { return !val('property_type') && T.err.property_type; },
    team_size: function () { return !val('team_size') && T.err.team_size; },
    notes: function () { return val('notes').length > 1000 && T.err.notes; }
  };
  function check(n) {
    var m = CHECK[n]() || '', box = d.getElementById('f-' + n), out = box.querySelector('.e');
    box.classList.toggle('bad', !!m); out.textContent = m;
    all('#f-' + n + ' input, #f-' + n + ' textarea').forEach(function (i) { if (m) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); });
    return !m;
  }
  // The list and the office / showroom buttons always agree.
  form.addEventListener('change', function (e) {
    var kind = form.elements.property_type, n = e.target.name;
    if (n === 'office_choice') { office = e.target.value; if (office === 'showroom') kind.value = 'showroom'; else if (kind.value === 'showroom') kind.value = 'office'; }
    else if (n === 'property_type') { if (e.target.value === 'showroom') setOffice('showroom'); else if (office === 'showroom') setOffice('not_specified'); }
    else return;
    d.getElementById('shop').hidden = kind.value !== 'showroom'; if (tried) check('property_type');
  });
  setOffice(form.elements.office_choice.value);  // the browser may bring back an earlier choice
  // Coming back with the browser's Back button: the form is ready for a new request.
  window.addEventListener('pageshow', function (e) { if (e.persisted && busy) { busy = 0; id = newId(); d.getElementById('send').disabled = false; setType(type); } });
  function newId() { return (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'ev-' + Date.now() + '-' + Math.random().toString(16).slice(2); }
  var started = 0, tried = 0, busy = 0, id = newId();
  form.addEventListener('input', function (e) { if (!started) { started = 1; push('form_start', { form_location: from }); } var n = e.target.name === 'code' ? 'phone' : e.target.name; if (tried && CHECK[n]) check(n); });
  form.addEventListener('submit', function (e) {
    e.preventDefault(); if (busy) return; tried = 1; d.getElementById('fail').hidden = true;
    var bad = Object.keys(CHECK).filter(function (n) { return !check(n); });
    if (bad.length) { push('form_error', { field: bad[0] }); d.querySelector('#f-' + bad[0] + ' input:not([type=hidden]), #f-' + bad[0] + ' textarea').focus(); return; }
    var p = { event_id: id, name: val('name'), phone: phone(val('phone'), val('code')), company: val('company'), property_type: val('property_type'), team_size: val('team_size'), notes: val('notes'),
      office_interest: val('property_type') === 'showroom' ? 'showroom' : office, request_type: type, form_location: from, lang: L, page_url: location.origin + location.pathname + location.search, hp_ref: val('hp_ref') };
    KEYS.forEach(function (k) { p[k] = ad[k] || ''; });
    var b = d.getElementById('send'); busy = 1; b.disabled = true; b.textContent = T.sending;
    var stop = window.AbortController ? new AbortController() : null, timer = setTimeout(function () { if (stop) stop.abort(); }, 25000);
    (DEMO ? new Promise(function (r) { setTimeout(function () { r({ ok: true }); }, 600); }) :
      fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(p), signal: stop && stop.signal }).then(function (r) { return r.json(); }))
      .then(function (r) { if (!r || r.ok !== true) throw 0; clearTimeout(timer); done(p); })
      .catch(function () { clearTimeout(timer); busy = 0; b.disabled = false; b.textContent = T.retry; d.getElementById('fail').hidden = false; push('form_error', { field: 'send' }); });
  });
  // A saved request opens the thank-you page. The conversion is counted there, once.
  function done(p) {
    var n = p.name.split(/\s+/), lead = { phone_number: p.phone, first_name: n[0], last_name: n.slice(1).join(' ') }; if (/^\+966/.test(p.phone)) lead.country = 'SA';
    var ev = p.hp_ref ? null : { event: 'lead_form_submit', event_id: p.event_id, form_location: p.form_location, office_interest: p.office_interest, request_type: p.request_type, property_type: p.property_type, team_size: p.team_size, page_lang: L, lead: lead };
    try { sessionStorage.setItem('thanks', JSON.stringify({ type: p.request_type, phone: p.phone, back: location.pathname + location.search, ev: ev })); } catch (e) {  // storage is blocked in this browser: count and answer here instead
      if (ev && !DEMO) dl.push(ev);
      var m = d.createElement('p'), t = T.ok[p.request_type].split('{n}'), b = d.createElement('bdi'); b.dir = 'ltr'; b.textContent = p.phone; m.append(t[0], b, t[1]); m.tabIndex = -1; m.id = 'here'; form.replaceChildren(m); m.focus(); return;
    }
    (window.go || function (u) { location.assign(u); })(form.dataset.thanks + (q.get('qa') === '1' ? '?qa=1' : ''));
  }
})();
