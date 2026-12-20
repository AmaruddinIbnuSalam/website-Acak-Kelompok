(function () {
  'use strict';

  const THEME_KEY = 'acak_kelompok_theme_v1';
  const HISTORY_KEY = 'acak_kelompok_dl_history_v1';

  const el = {
    btnTheme: document.getElementById('btn-theme'),
    form: document.getElementById('dl-form'),
    urlInput: document.getElementById('dl-url'),
    detectedPill: document.getElementById('dl-detected-platform'),
    btnPaste: document.getElementById('btn-paste'),
    typeButtons: document.querySelectorAll('[data-dl-type]'),
    qualityWrap: document.getElementById('dl-quality-wrap'),
    qualitySelect: document.getElementById('dl-quality'),
    btnFetchInfo: document.getElementById('btn-fetch-info'),
    btnDownloadNow: document.getElementById('btn-download-now'),
    statusBox: document.getElementById('dl-status'),

    previewCard: document.getElementById('dl-preview-card'),
    thumb: document.getElementById('dl-thumb'),
    duration: document.getElementById('dl-duration'),
    metaPlatform: document.getElementById('dl-meta-platform'),
    metaTitle: document.getElementById('dl-meta-title'),
    metaAuthor: document.getElementById('dl-meta-author'),
    btnPreviewMp4: document.getElementById('btn-preview-mp4'),
    btnPreviewMp3: document.getElementById('btn-preview-mp3'),

    historyEmpty: document.getElementById('dl-history-empty'),
    historyList: document.getElementById('dl-history-list'),
    btnClearHistory: document.getElementById('btn-clear-dl-history'),
    toast: document.getElementById('toast'),
  };

  let currentType = 'video';
  let currentMediaInfo = null;
  let toastTimer = null;

  function showToast(msg) {
    if (!el.toast) return;
    el.toast.textContent = msg;
    el.toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.add('hidden'), 2800);
  }

  function showStatus(msg, isError = false) {
    if (!msg) {
      el.statusBox.classList.add('hidden');
      el.statusBox.textContent = '';
      return;
    }
    el.statusBox.textContent = msg;
    el.statusBox.classList.remove('hidden');
    el.statusBox.style.color = isError ? 'var(--danger)' : 'var(--accent-text)';
  }

  function detectPlatform(url) {
    const u = (url || '').toLowerCase();
    if (u.includes('youtube.com') || u.includes('youtu.be')) return 'YouTube';
    if (u.includes('tiktok.com')) return 'TikTok';
    if (u.includes('instagram.com')) return 'Instagram';
    if (u.includes('soundcloud.com') || u.includes('spotify.com') || u.includes('music.youtube.com')) return 'Musik / Lagu';
    if (u.startsWith('http://') || u.startsWith('https://')) return 'Media Web';
    return '';
  }

  function updatePlatformBadge() {
    const platform = detectPlatform(el.urlInput.value.trim());
    if (platform) {
      el.detectedPill.textContent = platform;
      el.detectedPill.classList.remove('hidden');
    } else {
      el.detectedPill.classList.add('hidden');
    }
  }

  function setDownloadType(type) {
    currentType = type === 'audio' ? 'audio' : 'video';
    el.typeButtons.forEach((btn) => {
      const active = btn.dataset.dlType === currentType;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    el.qualityWrap.classList.toggle('hidden', currentType === 'audio');
  }

  function formatDuration(seconds) {
    const sec = Math.floor(Number(seconds) || 0);
    if (sec <= 0) return '';
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (h > 0) {
      return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function loadHistory() {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveHistoryItem(item) {
    const list = loadHistory().filter((x) => x.url !== item.url || x.type !== item.type);
    list.unshift(item);
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 15)));
    } catch {
      // Ignore quota error
    }
    renderHistory();
  }

  function renderHistory() {
    const list = loadHistory();
    el.historyList.innerHTML = '';
    const hasItems = list.length > 0;
    el.historyEmpty.classList.toggle('hidden', hasItems);
    el.historyList.classList.toggle('hidden', !hasItems);
    el.btnClearHistory.classList.toggle('hidden', !hasItems);

    list.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'dl-history-item';

      const info = document.createElement('div');
      info.className = 'dl-history-item-info';

      const title = document.createElement('span');
      title.className = 'dl-history-item-title';
      title.textContent = item.title || item.url;

      const meta = document.createElement('span');
      meta.className = 'dl-history-item-meta';
      meta.textContent = `${item.platform || 'Media'} • ${item.type === 'audio' ? 'MP3' : 'MP4'} • ${item.dateLabel || ''}`;

      info.appendChild(title);
      info.appendChild(meta);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-secondary btn-sm';
      btn.textContent = 'Pakai Lagi';
      btn.addEventListener('click', () => {
        el.urlInput.value = item.url;
        setDownloadType(item.type || 'video');
        updatePlatformBadge();
        el.urlInput.focus();
      });

      li.appendChild(info);
      li.appendChild(btn);
      el.historyList.appendChild(li);
    });
  }

  async function fetchMediaInfo() {
    const url = el.urlInput.value.trim();
    if (!url) {
      showStatus('Masukkan tautan video atau lagu terlebih dahulu.', true);
      el.urlInput.focus();
      return;
    }

    showStatus('Mengambil informasi media...');
    el.btnFetchInfo.disabled = true;

    try {
      const res = await fetch('/api/downloader/info', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Gagal mengambil informasi media.');
      }

      currentMediaInfo = data;
      el.metaTitle.textContent = data.title || 'Media Siap Diunduh';
      el.metaAuthor.textContent = data.uploader ? `Oleh: ${data.uploader}` : url;
      el.metaPlatform.textContent = data.platform || detectPlatform(url) || 'Media';

      if (data.thumbnail) {
        el.thumb.src = data.thumbnail;
        el.thumb.parentElement.classList.remove('hidden');
      } else {
        el.thumb.parentElement.classList.add('hidden');
      }

      const dur = formatDuration(data.duration);
      if (dur) {
        el.duration.textContent = dur;
        el.duration.classList.remove('hidden');
      } else {
        el.duration.classList.add('hidden');
      }

      el.previewCard.classList.remove('hidden');
      showStatus('');
      showToast('Informasi media berhasil dimuat.');
    } catch (err) {
      showStatus(err.message || 'Gagal mengambil informasi media.', true);
    } finally {
      el.btnFetchInfo.disabled = false;
    }
  }

  function startDownload(overrideType) {
    const url = el.urlInput.value.trim();
    if (!url) {
      showStatus('Masukkan tautan video atau lagu terlebih dahulu.', true);
      el.urlInput.focus();
      return;
    }

    const type = overrideType || currentType;
    const quality = el.qualitySelect.value || '720';
    const platform = (currentMediaInfo && currentMediaInfo.platform) || detectPlatform(url) || 'Media';
    const title = (currentMediaInfo && currentMediaInfo.title) || url;

    showStatus(`Memproses unduhan ${type === 'audio' ? 'MP3' : 'MP4'}... Mohon tunggu beberapa saat.`);
    saveHistoryItem({
      url,
      title,
      platform,
      type,
      dateLabel: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    });

    const params = new URLSearchParams({
      url,
      type,
      quality,
    });
    window.location.href = `/api/downloader/download?${params.toString()}`;
    setTimeout(() => showStatus(''), 4000);
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY) || 'light';
    document.documentElement.setAttribute('data-theme', saved);
    el.btnTheme.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem(THEME_KEY, next);
    });
  }

  function bindEvents() {
    el.urlInput.addEventListener('input', () => {
      currentMediaInfo = null;
      updatePlatformBadge();
      showStatus('');
    });

    el.btnPaste.addEventListener('click', async () => {
      try {
        const text = await navigator.clipboard.readText();
        if (text) {
          el.urlInput.value = text.trim();
          updatePlatformBadge();
          showToast('Tautan ditempel dari clipboard.');
        }
      } catch {
        showToast('Izin clipboard ditolak browser. Tempel manual dengan Ctrl+V.');
      }
    });

    el.typeButtons.forEach((btn) => {
      btn.addEventListener('click', () => setDownloadType(btn.dataset.dlType));
    });

    el.form.addEventListener('submit', (e) => {
      e.preventDefault();
      fetchMediaInfo();
    });

    el.btnDownloadNow.addEventListener('click', () => startDownload());
    el.btnPreviewMp4.addEventListener('click', () => startDownload('video'));
    el.btnPreviewMp3.addEventListener('click', () => startDownload('audio'));

    el.btnClearHistory.addEventListener('click', () => {
      localStorage.removeItem(HISTORY_KEY);
      renderHistory();
      showToast('Riwayat unduhan dihapus.');
    });
  }

  initTheme();
  bindEvents();
  renderHistory();
})();

