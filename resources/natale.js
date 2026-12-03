// Addobbi di Natale (SC-014, D140): neve leggera, festone nell'intestazione e cappellino
// sul logo (o sul pulsante ☰ al telefono, dove il logo non c'è).
// - Si accendono da soli dal 1° dicembre al 6 gennaio compreso, poi spariscono da soli.
// - Solo decorazione: niente cambia nell'interfaccia, ogni elemento lascia passare i tocchi
//   (pointer-events: none), tranne il cappellino, che accende/spegne la neve.
// - La scelta "neve spenta" resta sul telefono (localStorage, nessun dato personale).
// - Per toglierli prima: cancellare questo file e le righe <script src="resources/natale.js…">.
(function () {
  'use strict';
  const now = new Date();
  const m = now.getMonth(), d = now.getDate();
  const forced = /[?&]natale=1\b/.test(location.search); // solo per provarli fuori stagione
  if (!forced && !(m === 11 || (m === 0 && d <= 6))) return;
  if (window.__nataleOn) return; window.__nataleOn = true;

  const KEY = 'fa_natale_neve_off';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const css = `
    .xm-snow { position: fixed; inset: 0; pointer-events: none; z-index: 2147483000; overflow: hidden; }
    .xm-snow i { position: absolute; top: -12px; display: block; border-radius: 50%; background: #fff;
      opacity: .75; box-shadow: 0 0 4px rgba(255,255,255,.6); animation: xm-fall linear infinite; }
    @keyframes xm-fall {
      0%   { transform: translate3d(0, -12px, 0); }
      50%  { transform: translate3d(14px, 50vh, 0); }
      100% { transform: translate3d(-8px, 105vh, 0); }
    }
    html:not(.dark) .xm-snow i { background: #cbd5e1; box-shadow: none; opacity: .8; }
    .xm-garland { position: absolute; left: 0; right: 0; bottom: 0; height: 14px; pointer-events: none; z-index: 2; overflow: hidden; }
    .xm-garland svg { display: block; width: 100%; height: 14px; }
    .xm-hat-host { position: relative !important; }
    .xm-hat { position: absolute; top: -9px; left: -7px; width: 26px; height: 22px; z-index: 3;
      transform: rotate(-22deg); cursor: pointer; pointer-events: auto; filter: drop-shadow(0 1px 1px rgba(0,0,0,.35)); }
    .hamburger-btn .xm-hat { top: -7px; left: 13px; width: 20px; height: 17px; transform: rotate(-14deg); }
  `;
  const st = document.createElement('style'); st.id = 'xm-style'; st.textContent = css;

  function snowOn() {
    if (reduce || document.querySelector('.xm-snow')) return;
    const box = document.createElement('div'); box.className = 'xm-snow'; box.setAttribute('aria-hidden', 'true');
    const n = window.innerWidth < 600 ? 14 : 24; // pochi fiocchi: leggera
    for (let k = 0; k < n; k++) {
      const f = document.createElement('i'); const size = 3 + Math.random() * 4;
      f.style.cssText = 'left:' + (Math.random() * 100) + '%;width:' + size + 'px;height:' + size + 'px;' +
        'animation-duration:' + (9 + Math.random() * 9) + 's;animation-delay:-' + (Math.random() * 18) + 's;';
      box.appendChild(f);
    }
    document.body.appendChild(box);
  }
  function snowOff() { const b = document.querySelector('.xm-snow'); if (b) b.remove(); }

  function garland() {
    const h = document.querySelector('header');
    if (!h || h.querySelector('.xm-garland')) return;
    if (getComputedStyle(h).position === 'static') h.style.position = 'relative';
    const colors = ['#facc15', '#dc2626', '#16a34a', '#60a5fa'];
    let bulbs = '';
    for (let x = 12, k = 0; x < 1600; x += 34, k++) {
      const y = 6 + Math.sin(x / 34 * Math.PI) * 2.5;
      bulbs += '<circle cx="' + x + '" cy="' + (y + 3) + '" r="2.6" fill="' + colors[k % colors.length] + '"/>';
    }
    const g = document.createElement('div'); g.className = 'xm-garland'; g.setAttribute('aria-hidden', 'true');
    g.innerHTML = '<svg viewBox="0 0 1600 14" preserveAspectRatio="xMinYMid slice">' +
      '<path d="M0 5 Q17 10 34 5 T68 5 T102 5 T136 5 T170 5 T204 5 T238 5 T272 5 T306 5 T340 5 T374 5 T408 5 T442 5 T476 5 T510 5 T544 5 T578 5 T612 5 T646 5 T680 5 T714 5 T748 5 T782 5 T816 5 T850 5 T884 5 T918 5 T952 5 T986 5 T1020 5 T1054 5 T1088 5 T1122 5 T1156 5 T1190 5 T1224 5 T1258 5 T1292 5 T1326 5 T1360 5 T1394 5 T1428 5 T1462 5 T1496 5 T1530 5 T1564 5 T1598 5" ' +
      'fill="none" stroke="#166534" stroke-width="2.2"/>' + bulbs + '</svg>';
    h.appendChild(g);
  }

  const HAT = '<svg viewBox="0 0 26 22" aria-hidden="true"><path d="M3 18 C6 8 12 2 20 3 C17 6 17 11 22 16 Z" fill="#dc2626"/>' +
    '<rect x="1" y="16" width="22" height="5" rx="2.5" fill="#fff"/><circle cx="21" cy="4" r="3" fill="#fff"/></svg>';
  function hat() {
    if (document.querySelector('.xm-hat')) return true;
    const logo = document.querySelector('header .logo-home');
    // il logo deve vedersi davvero (al computer la barra dei pulsanti lo copre)
    const visible = el => { if (!el || !el.offsetWidth || getComputedStyle(el).display === 'none') return false;
      const b = el.getBoundingClientRect(); const top = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
      return !!top && el.contains(top); };
    const ham = document.querySelector('header .hamburger-btn');
    const host = visible(logo) ? logo : (visible(ham) ? ham : null);
    if (!host) return false;
    host.classList.add('xm-hat-host');
    const el = document.createElement('span'); el.className = 'xm-hat'; el.innerHTML = HAT;
    el.title = 'Tocca per togliere o rimettere la neve';
    el.addEventListener('click', e => {
      e.preventDefault(); e.stopPropagation();
      if (localStorage.getItem(KEY)) { localStorage.removeItem(KEY); snowOn(); }
      else { try { localStorage.setItem(KEY, '1'); } catch (_) {} snowOff(); }
    }, true);
    host.appendChild(el);
    return true;
  }

  function start() {
    document.head.appendChild(st);
    garland();
    let snowWanted = true; try { snowWanted = !localStorage.getItem(KEY); } catch (_) {}
    if (snowWanted) snowOn();
    // il pulsante ☰ lo crea mobile-menu.js, la barra dei pulsanti navbar.js:
    // aspetto che barra e menu siano disegnati, poi scelgo dove metterlo
    let tries = 0; setTimeout(function again() { if (!hat() && tries++ < 12) setTimeout(again, 500); }, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
