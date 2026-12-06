/* Home OS - satu layar untuk rumah */
(function () {
  'use strict';

  const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const STORE_KEY = 'homeOsSettings';
  const MESSAGES_KEY = 'homeOsMessages';
  const DEFAULT_SETTINGS = { host: location.hostname || '127.0.0.1', toolboxPort: 8740, city: 'Jakarta' };

  const SERVICES = [
    { name: 'Deck', port: 8735 },
    { name: 'Toolbox', port: 8740 },
    { name: 'IOT Hub', port: 8745 },
    { name: 'Board', port: 8090 },
    { name: 'Photo', port: 8748 },
    { name: 'Voice', port: 8752 },
  ];

  const WEATHER = {
    0: ['Cerah', '☀️'], 1: ['Cerah berawan', '🌤️'], 2: ['Berawan', '⛅'], 3: ['Mendung', '☁️'],
    45: ['Kabut', '🌫️'], 48: ['Kabut', '🌫️'], 51: ['Gerimis', '🌦️'], 53: ['Gerimis', '🌦️'], 55: ['Gerimis lebat', '🌧️'],
    61: ['Hujan ringan', '🌦️'], 63: ['Hujan', '🌧️'], 65: ['Hujan lebat', '🌧️'], 80: ['Hujan lokal', '🌦️'],
    81: ['Hujan lokal', '🌧️'], 82: ['Hujan lebat', '⛈️'], 95: ['Badai petir', '⛈️'], 96: ['Badai petir', '⛈️'], 99: ['Badai petir', '⛈️'],
  };
  const weatherInfo = (code) => WEATHER[code] || ['Cuaca tak dikenal', '🌡️'];

  const $ = (sel) => document.querySelector(sel);
  const pad = (n) => String(n).padStart(2, '0');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));

  let settings = loadSettings();

  function loadSettings() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return Object.assign({}, DEFAULT_SETTINGS, JSON.parse(raw));
    } catch (err) { /* diabaikan */ }
    return Object.assign({}, DEFAULT_SETTINGS);
  }
  function saveSettings() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(settings)); } catch (err) { /* diabaikan */ }
  }

  let toastTimer = null;
  function toast(message, isError) {
    const el = $('#toast');
    el.textContent = message;
    el.classList.toggle('error', !!isError);
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  const base = (port) => `http://${settings.host}:${port}`;

  // ---------------- jam ----------------
  function tickClock() {
    const now = new Date();
    $('#bigClock').textContent = pad(now.getHours()) + ':' + pad(now.getMinutes());
    $('#dateLine').textContent = DAYS[now.getDay()] + ', ' + now.getDate() + ' ' + MONTHS[now.getMonth()] + ' ' + now.getFullYear();
  }

  // ---------------- cuaca ----------------
  let geoCache = null;

  async function loadWeather() {
    const box = $('#weatherBox');
    const mini = $('#weatherMini');
    try {
      if (!geoCache || geoCache.city !== settings.city) {
        const geo = await fetch('https://geocoding-api.open-meteo.com/v1/search?name=' + encodeURIComponent(settings.city) + '&count=1&language=id&format=json').then((r) => r.json());
        const place = (geo.results || [])[0];
        if (!place) throw new Error('Kota tidak ditemukan');
        geoCache = { city: settings.city, lat: place.latitude, lon: place.longitude, label: place.name };
      }
      const params = new URLSearchParams({
        latitude: geoCache.lat, longitude: geoCache.lon,
        current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m',
        hourly: 'temperature_2m,weather_code', timezone: 'auto', forecast_days: '1',
      });
      const data = await fetch('https://api.open-meteo.com/v1/forecast?' + params.toString()).then((r) => r.json());
      const cur = data.current || {};
      const [desc, icon] = weatherInfo(cur.weather_code);
      mini.textContent = `${icon} ${Math.round(cur.temperature_2m)}° · ${desc}`;
      box.innerHTML = `
        <div class="w-row">
          <span class="w-ico">${icon}</span>
          <div>
            <div class="w-temp">${Math.round(cur.temperature_2m)}°</div>
            <div class="w-desc">${esc(desc)} · ${esc(geoCache.label)}</div>
          </div>
        </div>
        <div class="w-meta"><span>terasa ${Math.round(cur.apparent_temperature)}°</span><span>lembap ${cur.relative_humidity_2m}%</span><span>angin ${Math.round(cur.wind_speed_10m)} km/j</span></div>
        <div class="w-hours">${hourCells(data.hourly || {})}</div>`;
    } catch (err) {
      mini.textContent = 'cuaca tidak tersedia';
      box.innerHTML = '<p class="empty">Cuaca gagal dimuat.</p>';
    }
  }

  function hourCells(hourly) {
    if (!hourly.time) return '';
    const now = new Date();
    const nowKey = pad(now.getHours()) + ':00';
    let start = hourly.time.findIndex((t) => t.slice(11, 16) >= nowKey);
    if (start < 0) start = 0;
    let html = '';
    for (let i = start; i < Math.min(start + 4, hourly.time.length); i++) {
      const h = Number(hourly.time[i].slice(11, 13));
      const [, icon] = weatherInfo(hourly.weather_code[i]);
      html += `<div class="w-hour"><span class="wi">${icon}</span>${pad(h)}:00 · ${Math.round(hourly.temperature_2m[i])}°</div>`;
    }
    return html;
  }

  // ---------------- IOT hub ----------------
  async function loadHub() {
    const devicesEl = $('#deviceList');
    const sensorsEl = $('#sensorList');
    try {
      const data = await fetch(base(8745) + '/api/data', { cache: 'no-store' }).then((r) => {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      });
      const devices = data.devices || [];
      if (!devices.length) {
        devicesEl.innerHTML = '<p class="empty">Tidak ada perangkat.</p>';
      } else {
        devicesEl.innerHTML = devices.map((d) => `
          <div class="device">
            <div><div class="name">${esc(d.name)}</div><div class="state ${d.state === 'on' ? 'on' : ''}">${esc(d.state.toUpperCase())}</div></div>
            <button class="switch ${d.state === 'on' ? 'on' : ''}" data-device="${esc(d.id)}" aria-label="Toggle ${esc(d.name)}" aria-pressed="${d.state === 'on'}"><span class="knob"></span></button>
          </div>`).join('');
        devicesEl.querySelectorAll('[data-device]').forEach((btn) => {
          btn.addEventListener('click', async () => {
            btn.disabled = true;
            try {
              await fetch(base(8745) + '/api/devices/' + encodeURIComponent(btn.dataset.device), {
                method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ state: 'toggle' }),
              });
            } catch (err) { toast('Gagal kontrol perangkat', true); }
            loadHub();
          });
        });
      }
      sensorsEl.innerHTML = (data.sensors || []).map((s) => {
        const keys = Object.keys(s.values || {});
        const preferred = ['temp', 'suhu', 'temperature', 'value', 'nilai', 'moisture', 'hum', 'humidity'];
        let key = keys[0] || null;
        for (const p of preferred) { if (keys.includes(p)) { key = p; break; } }
        const value = key == null ? '-' : s.values[key];
        return `<div class="sensor-row"><span>${esc(s.name)}</span><span class="v">${esc(value)} ${esc(s.unit || '')}</span></div>`;
      }).join('');
    } catch (err) {
      devicesEl.innerHTML = '<p class="empty">IOT Hub tidak merespons.</p>';
      sensorsEl.innerHTML = '';
    }
  }

  // ---------------- notifikasi dari toolbox ----------------
  async function loadNotifications() {
    const target = $('#notifList');
    try {
      const res = await fetch(base(settings.toolboxPort) + '/api/notifications', { cache: 'no-store' });
      if (res.status === 401) {
        target.innerHTML = '<p class="empty">PC Toolbox memakai PIN - notifikasi terkunci.</p>';
        return;
      }
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      const list = (data.notifications || []).slice(0, 8);
      target.innerHTML = list.length
        ? list.map((n) => `<div class="notif"><span class="t">${esc(n.title)}</span><span class="time">${esc(n.time)}</span><br>${esc(n.text)}</div>`).join('')
        : '<p class="empty">Belum ada notifikasi.</p>';
    } catch (err) {
      target.innerHTML = '<p class="empty">PC Toolbox tidak merespons.</p>';
    }
  }

  // ---------------- layanan ----------------
  async function loadServices() {
    const target = $('#serviceList');
    target.innerHTML = SERVICES.map((s) => `
      <a class="service" href="${esc(base(s.port))}/" target="_blank" rel="noopener" data-svc="${esc(s.name)}">
        <span class="dot" data-dot="${esc(s.name)}"></span><span class="sname">${esc(s.name)}</span>
      </a>`).join('');

    let anyOnline = false;
    await Promise.all(SERVICES.map(async (s) => {
      let online = false;
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 2200);
        const res = await fetch(base(s.port) + '/api/info', { cache: 'no-store', signal: controller.signal });
        clearTimeout(timer);
        online = res.ok;
      } catch (err) { online = false; }
      if (online) anyOnline = true;
      const dot = document.querySelector(`[data-dot="${s.name}"]`);
      if (dot) dot.className = 'dot ' + (online ? 'online' : 'offline');
    }));
    $('#netLed').className = 'led' + (anyOnline ? ' on' : '');
  }

  // ---------------- pesan keluarga ----------------
  function loadMessages() {
    try {
      const raw = localStorage.getItem(MESSAGES_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (err) { return []; }
  }
  function renderMessages() {
    const list = loadMessages();
    $('#messages').innerHTML = list.length
      ? list.map((m) => `<div class="msg">${esc(m.text)}</div>`).join('')
      : '<p class="empty">Belum ada pesan.</p>';
  }
  $('#msgForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const text = $('#msgInput').value.trim();
    if (!text) return;
    const list = loadMessages();
    list.unshift({ text });
    localStorage.setItem(MESSAGES_KEY, JSON.stringify(list.slice(0, 20)));
    $('#msgInput').value = '';
    renderMessages();
  });

  // ---------------- pengaturan ----------------
  const dialog = $('#settingsDialog');
  $('#settingsBtn').addEventListener('click', () => {
    $('#hostInput').value = settings.host;
    $('#toolboxPortInput').value = settings.toolboxPort;
    $('#cityInput').value = settings.city;
    dialog.showModal();
  });
  dialog.querySelector('form').addEventListener('submit', (e) => {
    if (!e.submitter || e.submitter.value !== 'save') return;
    settings.host = $('#hostInput').value.trim() || DEFAULT_SETTINGS.host;
    settings.toolboxPort = Number($('#toolboxPortInput').value) || 8740;
    settings.city = $('#cityInput').value.trim() || 'Jakarta';
    saveSettings();
    refreshAll();
  });

  function refreshAll() {
    $('#hostLine').textContent = 'host: ' + settings.host;
    loadWeather();
    loadHub();
    loadNotifications();
    loadServices();
    $('#updatedLine').textContent = 'diperbarui ' + new Date().toLocaleTimeString('id-ID');
  }

  // ---------------- init ----------------
  tickClock();
  setInterval(tickClock, 1000);
  renderMessages();
  refreshAll();
  setInterval(loadHub, 5000);
  setInterval(loadNotifications, 10000);
  setInterval(loadServices, 15000);
  setInterval(loadWeather, 10 * 60 * 1000);
})();
