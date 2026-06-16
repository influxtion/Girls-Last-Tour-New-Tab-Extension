/* newtab.js — clock, random quote, background mode, and toolbar wiring. */

(function () {
  // Clock
  const elClock = document.getElementById('clock');
  const elDate = document.getElementById('date');
  function tickClock() {
    const d = new Date();
    const h = d.getHours().toString().padStart(2, '0');
    const m = d.getMinutes().toString().padStart(2, '0');
    elClock.textContent = `${h}:${m}`;
    elDate.textContent = d.toLocaleDateString(undefined, {
      weekday: 'long', month: 'long', day: 'numeric'
    });
  }
  tickClock();
  setInterval(tickClock, 1000 * 15);

  // Quote: a fresh random draw on every new tab, then keep drawing at random
  // while the tab stays open (never the same line twice in a row).
  const elQuote = document.getElementById('quote');
  const quotes = (window.LAST_TOUR_QUOTES || ['…']).slice();
  let qi = Math.floor(Math.random() * quotes.length);
  function pickNext() {
    if (quotes.length < 2) return 0;
    let n = qi;
    while (n === qi) n = Math.floor(Math.random() * quotes.length);
    return n;
  }
  function showQuote(initial) {
    elQuote.classList.remove('show');
    setTimeout(() => {
      if (!initial) qi = pickNext();
      elQuote.textContent = quotes[qi];
      elQuote.classList.add('show');
    }, 700);
  }
  showQuote(true);
  setInterval(showQuote, 22000);

  // Toolbar wiring
  const btnAmb = document.getElementById('btn-ambience');
  const btnJournal = document.getElementById('btn-journal');
  const journalPanel = document.getElementById('journal');
  const journalClose = document.getElementById('journal-close');

  btnAmb.addEventListener('click', () => {
    const on = window.LastTourAmbience.toggle();
    btnAmb.classList.toggle('active', on);
  });

  function openJournal(open) {
    journalPanel.classList.toggle('hidden', !open);
    btnJournal.classList.toggle('active', open);
  }
  btnJournal.addEventListener('click', () =>
    openJournal(journalPanel.classList.contains('hidden')));
  journalClose.addEventListener('click', () => openJournal(false));

  // Esc closes the journal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') openJournal(false);
  });

  // The animated city is always running.
  if (window.LastTourScene) window.LastTourScene.setActive(true);

  // ── Settings: apply to the live page, and react when options change ──
  const SETTINGS_KEY = 'lasttour_settings';
  const defaults = { snow: 'normal', ambientAuto: true };
  let current = { ...defaults };

  function applySettings(s) {
    current = { ...defaults, ...(s || {}) };
    if (window.LastTourScene) window.LastTourScene.setSnowDensity(current.snow);
    // Auto-ambience. ambience.js handles the autoplay gate: it builds the
    // graph now and resumes on the first gesture if the browser blocks audio.
    if (current.ambientAuto && !window.LastTourAmbience.isOn()) {
      window.LastTourAmbience.enable();
      btnAmb.classList.add('active');
    }
  }

  if (window.chrome && chrome.storage) {
    chrome.storage.local.get(SETTINGS_KEY, (r) => applySettings(r[SETTINGS_KEY]));
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'local' && changes[SETTINGS_KEY]) applySettings(changes[SETTINGS_KEY].newValue);
    });
  } else {
    applySettings(JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}'));
  }
})();
