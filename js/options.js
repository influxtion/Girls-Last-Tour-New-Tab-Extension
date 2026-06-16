/* options.js — persist settings to chrome.storage.
   Merges into the existing settings object so values set elsewhere (e.g. the
   background toggle on the new tab) are preserved. */

(function () {
  const KEY = 'lasttour_settings';
  const defaults = { snow: 'normal', ambientAuto: true };

  const elSnow = document.getElementById('snow');
  const elAuto = document.getElementById('ambient-auto');

  function get(cb) {
    if (window.chrome && chrome.storage) chrome.storage.local.get(KEY, (r) => cb({ ...defaults, ...(r[KEY] || {}) }));
    else cb({ ...defaults, ...JSON.parse(localStorage.getItem(KEY) || '{}') });
  }
  function set(s) {
    if (window.chrome && chrome.storage) chrome.storage.local.set({ [KEY]: s });
    else localStorage.setItem(KEY, JSON.stringify(s));
  }

  let s = { ...defaults };
  function save() {
    s = { ...s, snow: elSnow.value, ambientAuto: elAuto.checked };
    set(s);
  }

  get((loaded) => {
    s = loaded;
    elSnow.value = s.snow;
    elAuto.checked = s.ambientAuto;
  });

  [elSnow, elAuto].forEach((el) => el.addEventListener('change', save));
})();
