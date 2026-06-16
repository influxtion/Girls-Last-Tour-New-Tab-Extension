/* caches.js — bookmarks rendered as ration tins (supply caches).
   Uses chrome.topSites when available; otherwise a small default set. */

(function () {
  const wrap = document.getElementById('caches');

  const DEFAULTS = [
    { title: 'search', url: 'https://www.google.com' },
    { title: 'mail', url: 'https://mail.google.com' },
    { title: 'maps', url: 'https://maps.google.com' },
    { title: 'video', url: 'https://www.youtube.com' }
  ];

  function render(sites) {
    wrap.innerHTML = '';
    sites.slice(0, 8).forEach((s) => {
      const a = document.createElement('a');
      a.className = 'cache';
      a.href = s.url;
      a.title = s.url;
      const label = (s.title || s.url).replace(/^https?:\/\/(www\.)?/, '');
      // ration tin: rolled lid/base rims (pseudo-els) + a stencilled label band.
      const can = document.createElement('div');
      can.className = 'can';
      const band = document.createElement('div');
      band.className = 'band';
      band.textContent = (label.trim()[0] || '?').toUpperCase();  // site initial
      can.appendChild(band);
      const name = document.createElement('div');
      name.className = 'name';
      name.textContent = label.slice(0, 14);
      a.append(can, name);
      wrap.appendChild(a);
    });
  }

  if (window.chrome && chrome.topSites) {
    chrome.topSites.get((sites) => render(sites && sites.length ? sites : DEFAULTS));
  } else {
    render(DEFAULTS);
  }
})();
