/* Thank-you page: counts the lead only when the form has just saved one. A reload or a direct visit counts nothing. */
(function () {
  var x = null; try { x = JSON.parse(sessionStorage.getItem('thanks')); } catch (e) {}
  if (!x) { document.getElementById('none').hidden = false; return; }
  var d = document, p = window.OK[x.type].split('{n}'), out = d.getElementById('okmsg'), b = d.createElement('bdi');
  b.dir = 'ltr'; b.textContent = x.phone; out.textContent = p[0]; out.appendChild(b); out.appendChild(d.createTextNode(p[1])); d.getElementById('yes').hidden = false;
  if (/^\/(?!\/)/.test(x.back || '')) d.getElementById('back').href = x.back;  // the office page the visitor came from
  if (x.ev) {
    if (!window.DEMO) (window.dataLayer = window.dataLayer || []).push(x.ev);
    delete x.ev; try { sessionStorage.setItem('thanks', JSON.stringify(x)); } catch (e) {}
  }
  [].forEach.call(d.querySelectorAll('a[href^="tel:"]'), function (a) { a.addEventListener('click', function () { (window.dataLayer = window.dataLayer || []).push({ event: 'call_click' }); }); });
})();
