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

  let usageMode = 'harian';
  let valveCount = '2';

  const form = document.getElementById('boreup-form');
  const usageBtns = document.querySelectorAll('[data-usage]');
  const valveBtns = document.querySelectorAll('[data-valves]');
  const inputBore = document.getElementById('input-bore');
  const inputStroke = document.getElementById('input-stroke');
  const inputRpm = document.getElementById('input-rpm');
  const formError = document.getElementById('form-error');

  const outValvePair = document.getElementById('out-valve-pair');
  const outModeBadge = document.getElementById('out-mode-badge');
  const outInterpretation = document.getElementById('out-interpretation');
  const outCarb = document.getElementById('out-carb');
  const outTb = document.getElementById('out-tb');
  const outCc = document.getElementById('out-cc');
  const outInjector = document.getElementById('out-injector');
  const compareTableBody = document.getElementById('compare-table-body');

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
    outValvePair.textContent = '—';
    outCarb.textContent = '—';
    outTb.textContent = '—';
    outCc.textContent = '—';
    outInjector.textContent = '—';
    outModeBadge.textContent = 'Menunggu Input';
    outModeBadge.className = 'auto-status-badge auto-status-info';
    outInterpretation.textContent = 'Masukkan bore, stroke, dan target RPM untuk menghitung diameter klep serta ukuran karbu/TB ideal.';
    compareTableBody.innerHTML = '';
  }

  function computeSpec(bore, stroke, rpm, usage, valves) {
    const boreCm = bore / 10;
    const strokeCm = stroke / 10;
    const cc = (Math.PI / 4) * boreCm * boreCm * strokeCm;

    // Valve sizing ratios by head configuration and usage
    let inRatio = 0.46;
    let exRatio = 0.84;
    let carbCoeff = 0.78;
    let injFactor = 0.9;

    if (valves === '2') {
      if (usage === 'race') {
        inRatio = 0.50;
        exRatio = 0.85;
        carbCoeff = 0.88;
        injFactor = 1.15;
      } else {
        inRatio = 0.46;
        exRatio = 0.84;
        carbCoeff = 0.78;
        injFactor = 0.90;
      }
    } else {
      if (usage === 'race') {
        inRatio = 0.40;
        exRatio = 0.85;
        carbCoeff = 0.88;
        injFactor = 1.15;
      } else {
        inRatio = 0.37;
        exRatio = 0.84;
        carbCoeff = 0.78;
        injFactor = 0.90;
      }
    }

    const dIn = bore * inRatio;
    const dEx = dIn * exRatio;

    const rawCarb = carbCoeff * Math.sqrt((cc * rpm) / 1000);
    const carbMm = Math.max(20, Math.min(46, Math.round(rawCarb)));
    const tbMm = carbMm + 2;
    const injCcMin = Math.round((cc * injFactor) / 5) * 5;

    return {
      cc: cc,
      dIn: dIn,
      dEx: dEx,
      carbMm: carbMm,
      tbMm: tbMm,
      injCcMin: injCcMin
    };
  }

  function renderComparison(bore, stroke, rpm, valves, activeUsage) {
    compareTableBody.innerHTML = '';
    const rows = [
      { key: 'harian', label: 'Harian / Touring' },
      { key: 'race', label: 'Race / Balap' }
    ];

    rows.forEach(function (item) {
      const spec = computeSpec(bore, stroke, rpm, item.key, valves);
      const tr = document.createElement('tr');
      if (item.key === activeUsage) {
        tr.className = 'is-highlighted';
      }

      const tdMode = document.createElement('td');
      tdMode.textContent = item.label;

      const tdValve = document.createElement('td');
      tdValve.textContent = spec.dIn.toFixed(1) + ' / ' + spec.dEx.toFixed(1) + ' mm';

      const tdCarb = document.createElement('td');
      tdCarb.textContent = spec.carbMm + ' mm';

      const tdTb = document.createElement('td');
      tdTb.textContent = spec.tbMm + ' mm';

      tr.appendChild(tdMode);
      tr.appendChild(tdValve);
      tr.appendChild(tdCarb);
      tr.appendChild(tdTb);
      compareTableBody.appendChild(tr);
    });
  }

  function calculate(fromSubmit) {
    clearError();

    if (inputBore.value.trim() === '' || inputStroke.value.trim() === '' || inputRpm.value.trim() === '') {
      if (fromSubmit) {
        showError('Masukkan Bore, Stroke, dan Target RPM terlebih dahulu.');
      } else {
        setEmptyState();
      }
      return;
    }

    const bore = parseFloat(inputBore.value);
    const stroke = parseFloat(inputStroke.value);
    const rpm = parseFloat(inputRpm.value);

    if (!Number.isFinite(bore) || bore <= 0 || !Number.isFinite(stroke) || stroke <= 0) {
      showError('Bore dan Stroke harus lebih dari 0 mm.');
      return;
    }

    if (!Number.isFinite(rpm) || rpm < 1000) {
      showError('Target RPM minimal 1.000 RPM.');
      return;
    }

    const spec = computeSpec(bore, stroke, rpm, usageMode, valveCount);
    const isRace = usageMode === 'race';
    const valveNote = valveCount === '4' ? 'per katup (konfigurasi 4 klep)' : 'konfigurasi 2 klep';

    outValvePair.textContent = spec.dIn.toFixed(1) + ' / ' + spec.dEx.toFixed(1);
    outCarb.textContent = spec.carbMm + ' mm';
    outTb.textContent = spec.tbMm + ' mm';
    outCc.textContent = spec.cc.toFixed(2) + ' cc';
    outInjector.textContent = spec.injCcMin + ' cc/mnt';

    outModeBadge.textContent = isRace ? 'Race / Balap' : 'Harian / Touring';
    outModeBadge.className = 'auto-status-badge ' + (isRace ? 'auto-status-warn' : 'auto-status-safe');
    outInterpretation.textContent =
      (isRace
        ? 'Setelan balap memaksimalkan aliran udara puncak (' + valveNote + '). Pastikan jarak aman antar klep dan celah piston-klep (valve clearance) tetap terjaga.'
        : 'Setelan harian menjaga kecepatan aliran gas bakar tetap responsif di putaran bawah-menengah (' + valveNote + ') serta efisiensi bahan bakar tetap baik.');

    renderComparison(bore, stroke, rpm, valveCount, usageMode);
  }

  usageBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      usageMode = btn.getAttribute('data-usage');
      usageBtns.forEach(function (b) { b.classList.toggle('is-active', b === btn); });
      calculate(false);
    });
  });

  valveBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      valveCount = btn.getAttribute('data-valves');
      valveBtns.forEach(function (b) { b.classList.toggle('is-active', b === btn); });
      calculate(false);
    });
  });

  document.getElementById('btn-reset').addEventListener('click', function () {
    inputBore.value = '';
    inputStroke.value = '';
    inputRpm.value = '';
    setEmptyState();
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    calculate(true);
  });

  [inputBore, inputStroke, inputRpm].forEach(function (el) {
    el.addEventListener('input', function () { calculate(false); });
  });

  calculate(false);
})();

