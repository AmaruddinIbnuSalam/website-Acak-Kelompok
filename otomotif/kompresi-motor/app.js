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

  let inputMode = 'bore-stroke';

  const form = document.getElementById('compression-form');
  const segBtns = document.querySelectorAll('.auto-seg-btn');
  const groupBoreStroke = document.getElementById('group-bore-stroke');
  const groupDirectCc = document.getElementById('group-direct-cc');

  const inputBore = document.getElementById('input-bore');
  const inputStroke = document.getElementById('input-stroke');
  const inputCylinderCc = document.getElementById('input-cylinder-cc');
  const inputBuret = document.getElementById('input-buret');
  const inputSparkplug = document.getElementById('input-sparkplug');
  const sparkplugOpts = document.querySelectorAll('.sparkplug-opt');
  const formError = document.getElementById('form-error');

  const outCr = document.getElementById('out-cr');
  const outFuelBadge = document.getElementById('out-fuel-badge');
  const outInterpretation = document.getElementById('out-interpretation');
  const outMeterFill = document.getElementById('out-meter-fill');
  const outVs = document.getElementById('out-vs');
  const outVc = document.getElementById('out-vc');
  const outVtotal = document.getElementById('out-vtotal');
  const outRon = document.getElementById('out-ron');

  function calcCylinderVolume(boreMm, strokeMm) {
    const boreCm = boreMm / 10;
    const strokeCm = strokeMm / 10;
    return (Math.PI / 4) * boreCm * boreCm * strokeCm;
  }

  function getFuelAdvice(cr) {
    if (cr < 9.5) {
      return {
        ron: 'RON 90',
        badge: 'RON 90 (Pertalite)',
        statusClass: 'auto-status-safe',
        color: 'var(--success)',
        text: 'Kompresi rendah/standar. Aman menggunakan BBM oktan 90 untuk pemakaian harian tanpa risiko knocking.'
      };
    }
    if (cr < 10.8) {
      return {
        ron: 'RON 92',
        badge: 'RON 92 (Pertamax)',
        statusClass: 'auto-status-info',
        color: 'var(--accent)',
        text: 'Kompresi menengah. Disarankan menggunakan BBM oktan 92 agar pembakaran optimal dan mesin tetap dingin.'
      };
    }
    if (cr < 11.8) {
      return {
        ron: 'RON 95',
        badge: 'RON 95 (Pertamax Green)',
        statusClass: 'auto-status-warn',
        color: 'var(--warning)',
        text: 'Kompresi tinggi. Gunakan minimal oktan 95 dan pastikan setelan pengapian serta AFR tidak terlalu kering.'
      };
    }
    if (cr <= 12.8) {
      return {
        ron: 'RON 98',
        badge: 'RON 98 (Pertamax Turbo)',
        statusClass: 'auto-status-warn',
        color: 'var(--warning)',
        text: 'Kompresi sangat tinggi. Wajib BBM oktan 98 untuk mencegah detonasi (ngelitik) terutama pada putaran tinggi.'
      };
    }
    return {
      ron: 'RON 100+',
      badge: 'Racing Fuel (> RON 100)',
      statusClass: 'auto-status-danger',
      color: 'var(--danger)',
      text: 'Kompresi balap ekstrem. BBM pompa biasa berisiko tinggi menyebabkan detonasi; gunakan bahan bakar balap beroktan tinggi.'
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
    outCr.textContent = '—';
    outVs.textContent = '—';
    outVc.textContent = '—';
    outVtotal.textContent = '—';
    outRon.textContent = '—';
    outFuelBadge.textContent = 'Menunggu Input';
    outFuelBadge.className = 'auto-status-badge auto-status-info';
    outInterpretation.textContent = 'Masukkan parameter mesin di sebelah kiri untuk menghitung rasio kompresi.';
    outMeterFill.style.width = '0%';
  }

  function calculate(fromSubmit) {
    clearError();

    let vs = 0;
    if (inputMode === 'bore-stroke') {
      if (inputBore.value.trim() === '' || inputStroke.value.trim() === '') {
        if (fromSubmit) {
          showError('Masukkan nilai Bore dan Stroke lebih dari 0 mm.');
        } else {
          setEmptyState();
        }
        return;
      }
      const bore = parseFloat(inputBore.value);
      const stroke = parseFloat(inputStroke.value);
      if (!Number.isFinite(bore) || bore <= 0 || !Number.isFinite(stroke) || stroke <= 0) {
        showError('Masukkan nilai Bore dan Stroke lebih dari 0 mm.');
        return;
      }
      vs = calcCylinderVolume(bore, stroke);
      inputCylinderCc.value = vs.toFixed(2);
    } else {
      if (inputCylinderCc.value.trim() === '') {
        if (fromSubmit) {
          showError('Masukkan Volume Langkah (Vs) lebih dari 0 cc.');
        } else {
          setEmptyState();
        }
        return;
      }
      vs = parseFloat(inputCylinderCc.value);
      if (!Number.isFinite(vs) || vs <= 0) {
        showError('Masukkan Volume Langkah (Vs) lebih dari 0 cc.');
        return;
      }
    }

    if (inputBuret.value.trim() === '') {
      if (fromSubmit) {
        showError('Masukkan Volume Ruang Bakar (Buret) lebih dari 0 cc.');
      } else {
        setEmptyState();
      }
      return;
    }

    const buret = parseFloat(inputBuret.value);
    const sparkplug = inputSparkplug.value.trim() === '' ? 0 : parseFloat(inputSparkplug.value);

    if (!Number.isFinite(buret) || buret <= 0) {
      showError('Masukkan Volume Ruang Bakar (Buret) lebih dari 0 cc.');
      return;
    }

    if (!Number.isFinite(sparkplug) || sparkplug < 0) {
      showError('Volume Drat Busi tidak boleh kurang dari 0 cc.');
      return;
    }

    const vc = buret - sparkplug;
    if (vc <= 0) {
      showError('Volume Ruang Bakar (Vc) harus lebih dari 0 cc setelah dikurangi Drat Busi.');
      return;
    }

    const vTotal = vs + vc;
    const cr = vTotal / vc;
    const advice = getFuelAdvice(cr);

    outCr.textContent = cr.toFixed(2);
    outVs.textContent = vs.toFixed(2) + ' cc';
    outVc.textContent = vc.toFixed(2) + ' cc';
    outVtotal.textContent = vTotal.toFixed(2) + ' cc';
    outRon.textContent = advice.ron;

    outFuelBadge.textContent = advice.badge;
    outFuelBadge.className = 'auto-status-badge ' + advice.statusClass;
    outInterpretation.textContent = advice.text;

    const pct = Math.max(0, Math.min(100, ((cr - 8) / (14.5 - 8)) * 100));
    outMeterFill.style.width = pct.toFixed(1) + '%';
    outMeterFill.style.backgroundColor = advice.color;
  }

  segBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const mode = btn.getAttribute('data-mode');
      if (!mode || mode === inputMode) return;
      inputMode = mode;

      segBtns.forEach(function (b) {
        b.classList.toggle('is-active', b === btn);
      });

      if (inputMode === 'bore-stroke') {
        groupBoreStroke.classList.remove('hidden');
        groupDirectCc.classList.add('hidden');
      } else {
        groupBoreStroke.classList.add('hidden');
        groupDirectCc.classList.remove('hidden');
      }
      calculate();
    });
  });

  function syncSparkplugOptState() {
    const val = inputSparkplug.value.trim();
    sparkplugOpts.forEach(function (btn) {
      const isMatch = val !== '' && parseFloat(val) === parseFloat(btn.getAttribute('data-cc'));
      btn.style.borderColor = isMatch ? 'var(--auto-accent)' : '';
      btn.style.color = isMatch ? 'var(--auto-accent-text)' : '';
      btn.style.background = isMatch ? 'var(--auto-accent-soft)' : '';
    });
  }

  sparkplugOpts.forEach(function (btn) {
    btn.addEventListener('click', function () {
      inputSparkplug.value = btn.getAttribute('data-cc');
      syncSparkplugOptState();
      calculate(false);
    });
  });

  document.getElementById('btn-reset').addEventListener('click', function () {
    inputBore.value = '';
    inputStroke.value = '';
    inputCylinderCc.value = '';
    inputBuret.value = '';
    inputSparkplug.value = '';
    syncSparkplugOptState();
    setEmptyState();
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    calculate(true);
  });

  [inputBore, inputStroke, inputCylinderCc, inputBuret, inputSparkplug].forEach(function (el) {
    el.addEventListener('input', function () {
      if (el === inputSparkplug) {
        syncSparkplugOptState();
      }
      calculate(false);
    });
  });

  calculate(false);
})();

