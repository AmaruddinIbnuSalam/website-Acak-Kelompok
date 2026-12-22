(function () {
  'use strict';

  const THEME_KEY = 'acak_kelompok_theme_v1';
  const themeBtn = document.getElementById('btn-theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem(THEME_KEY, next);
      try { localStorage.setItem('rapidok-theme', next); } catch (_) {}
    });
  }

  const form = document.getElementById('rod-form');
  const inputRod = document.getElementById('input-rod');
  const inputStroke = document.getElementById('input-stroke');
  const formError = document.getElementById('form-error');

  const outRatio = document.getElementById('out-ratio');
  const outCharBadge = document.getElementById('out-char-badge');
  const outInterpretation = document.getElementById('out-interpretation');
  const outMeterFill = document.getElementById('out-meter-fill');
  const outAngle = document.getElementById('out-angle');
  const outLr = document.getElementById('out-lr');
  const outRadius = document.getElementById('out-radius');
  const outSideload = document.getElementById('out-sideload');

  function getRodCharacterization(ratio) {
    if (ratio < 1.5) {
      return {
        label: 'Rendah (< 1.50)',
        sideload: 'Tinggi',
        statusClass: 'auto-status-danger',
        color: 'var(--danger)',
        text: 'Sudut kemiringan stang besar sehingga gaya tekan ke dinding silinder (side-load) tinggi. Akselerasi bawah cepat, namun keausan liner lebih cepat di RPM tinggi.'
      };
    }
    if (ratio <= 1.75) {
      return {
        label: 'Seimbang (Harian & Sport)',
        sideload: 'Rendah – Sedang',
        statusClass: 'auto-status-safe',
        color: 'var(--success)',
        text: 'Rasio ideal untuk mesin harian hingga sport. Memberikan keseimbangan yang baik antara respon torsi bawah, efisiensi mekanis, dan ketahanan liner.'
      };
    }
    if (ratio <= 2.0) {
      return {
        label: 'Tinggi (High-RPM)',
        sideload: 'Rendah',
        statusClass: 'auto-status-info',
        color: 'var(--accent)',
        text: 'Sudut stang landai dengan side-load minimal. Piston diam lebih lama di TMA (dwell time), mendukung pembakaran lebih tuntas di putaran tinggi.'
      };
    }
    return {
      label: 'Ekstrem (Balap RPM Tinggi)',
      sideload: 'Sangat Rendah',
      statusClass: 'auto-status-warn',
      color: 'var(--warning)',
      text: 'Gesekan dinding silinder sangat kecil dan aman berkitir di RPM sangat tinggi, namun membutuhkan blok silinder/piston dengan tinggi kompresi khusus.'
    };
  }

  function showError(msg) {
    formError.textContent = msg;
    formError.classList.remove('hidden');
  }

  function clearError() {
    formError.textContent = '';
    formError.classList.add('hidden');
  }

  function setEmptyState() {
    clearError();
    outRatio.textContent = '—';
    outAngle.textContent = '—';
    outLr.textContent = '—';
    outRadius.textContent = '—';
    outSideload.textContent = '—';
    outCharBadge.textContent = 'Menunggu Input';
    outCharBadge.className = 'auto-status-badge auto-status-info';
    outInterpretation.textContent = 'Masukkan panjang stang piston (L) dan langkah stroke (S) untuk menghitung rod ratio.';
    outMeterFill.style.width = '0%';
  }

  function calculate(fromSubmit) {
    clearError();

    if (inputRod.value.trim() === '' || inputStroke.value.trim() === '') {
      if (fromSubmit) {
        showError('Masukkan Panjang Stang dan Stroke lebih dari 0 mm.');
      } else {
        setEmptyState();
      }
      return;
    }

    const rod = parseFloat(inputRod.value);
    const stroke = parseFloat(inputStroke.value);

    if (!Number.isFinite(rod) || rod <= 0 || !Number.isFinite(stroke) || stroke <= 0) {
      showError('Masukkan Panjang Stang dan Stroke lebih dari 0 mm.');
      return;
    }

    const crankRadius = stroke / 2;
    if (rod <= crankRadius) {
      showError('Panjang Stang (L) harus lebih besar dari setengah Stroke (' + crankRadius.toFixed(1) + ' mm).');
      return;
    }

    const ratio = rod / stroke;
    const lrRatio = rod / crankRadius;
    const maxAngleRad = Math.asin(crankRadius / rod);
    const maxAngleDeg = (maxAngleRad * 180) / Math.PI;
    const info = getRodCharacterization(ratio);

    outRatio.textContent = ratio.toFixed(2);
    outAngle.textContent = maxAngleDeg.toFixed(2) + '°';
    outLr.textContent = lrRatio.toFixed(2) + ' : 1';
    outRadius.textContent = crankRadius.toFixed(2) + ' mm';
    outSideload.textContent = info.sideload;

    outCharBadge.textContent = info.label;
    outCharBadge.className = 'auto-status-badge ' + info.statusClass;
    outInterpretation.textContent = info.text;

    const pct = Math.max(0, Math.min(100, ((ratio - 1.3) / (2.1 - 1.3)) * 100));
    outMeterFill.style.width = pct.toFixed(1) + '%';
    outMeterFill.style.backgroundColor = info.color;
  }

  document.getElementById('btn-reset').addEventListener('click', function () {
    inputRod.value = '';
    inputStroke.value = '';
    setEmptyState();
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    calculate(true);
  });

  [inputRod, inputStroke].forEach(function (el) {
    el.addEventListener('input', function () { calculate(false); });
  });

  calculate(false);
})();

