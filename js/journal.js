/* journal.js — Chito's journal. Small things worth remembering,
   persisted in chrome.storage (falls back to localStorage off-extension). */

(function () {
  const KEY = 'lasttour_journal';
  const form = document.getElementById('journal-form');
  const input = document.getElementById('journal-input');
  const list = document.getElementById('journal-list');

  const store = {
    get(cb) {
      if (window.chrome && chrome.storage) {
        chrome.storage.local.get(KEY, (r) => cb(r[KEY] || []));
      } else {
        cb(JSON.parse(localStorage.getItem(KEY) || '[]'));
      }
    },
    set(entries) {
      if (window.chrome && chrome.storage) chrome.storage.local.set({ [KEY]: entries });
      else localStorage.setItem(KEY, JSON.stringify(entries));
    }
  };

  let entries = [];

  function fmtDate(ts) {
    const d = new Date(ts);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }

  function render() {
    list.innerHTML = '';
    entries.forEach((e, i) => {
      const li = document.createElement('li');
      const span = document.createElement('span');
      span.className = 'entry-text';
      span.textContent = e.text;
      const time = document.createElement('time');
      time.textContent = fmtDate(e.ts);
      const del = document.createElement('button');
      del.textContent = '×';
      del.title = 'forget';
      del.addEventListener('click', () => { entries.splice(i, 1); store.set(entries); render(); });
      li.append(span, time, del);
      list.appendChild(li);
    });
  }

  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    entries.unshift({ text, ts: Date.now() });
    store.set(entries);
    input.value = '';
    render();
  });

  store.get((e) => { entries = e; render(); });
})();
