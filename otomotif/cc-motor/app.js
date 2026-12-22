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

  const form = document.getElementById('cc-form');
  const inputBore = document.getElementById('input-bore');
  const inputStroke = document.getElementById('input-stroke');
  const inputCylinders = document.getElementById('input-cylinders');
  const formError = document.getElementById('form-error');

  const outCc = document.getElementById('out-cc');
  const outCharBadge = document.getElementById('out-char-badge');
  const outInterpretation = document.getElementById('out-interpretation');
  const outCcSingle = document.getElementById('out-cc-single');
  const outLiters = document.getElementById('out-liters');
  const outBsRatio = document.getElementById('out-bs-ratio');
  const outArea = document.getElementById('out-area');

  function getEngineCharacter(bore, stroke) {
    const ratio = bore / stroke;
    if (ratio > 1.03) {
      return {
        label: 'Overbore (Short-Stroke)',
        statusClass: 'auto-status-warn',
        text: 'Diameter piston lebih besar dari langkah. Karakter mesin cenderung responsif di putaran menengah hingga tinggi (high-RPM).'
      };
    }
    if (ratio < 0.97) {
      return {
        label: 'Overstroke (Long-Stroke)',
        statusClass: 'auto-status-safe',
        text: 'Langkah piston lebih panjang dari diameter. Karakter mesin menghasilkan torsi kuat di putaran bawah hingga menengah.'
      };
    }
    return {
      label: 'Square',
      statusClass: 'auto-status-info',
      text: 'Dimensi bore dan stroke hampir seimbang. Karakter mesin serbaguna dengan keseimbangan torsi bawah dan tenaga atas.'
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
    outCc.textContent = '—';
    outCcSingle.textContent = '—';
    outLiters.textContent = '—';
    outBsRatio.textContent = '—';
    outArea.textContent = '—';
    outCharBadge.textContent = 'Menunggu Input';
    outCharBadge.className = 'auto-status-badge auto-status-info';
    outInterpretation.textContent = 'Masukkan diameter piston (bore) dan panjang langkah (stroke) untuk menghitung kapasitas mesin.';
  }

  function calculate(fromSubmit) {
    clearError();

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
    const cyl = parseInt(inputCylinders.value, 10);

    if (!Number.isFinite(bore) || bore <= 0 || !Number.isFinite(stroke) || stroke <= 0) {
      showError('Masukkan nilai Bore dan Stroke lebih dari 0 mm.');
      return;
    }

    if (!Number.isFinite(cyl) || cyl < 1) {
      showError('Jumlah silinder minimal 1.');
      return;
    }

    const boreCm = bore / 10;
    const strokeCm = stroke / 10;
    const areaCm2 = (Math.PI / 4) * boreCm * boreCm;
    const singleCc = areaCm2 * strokeCm;
    const totalCc = singleCc * cyl;
    const liters = totalCc / 1000;
    const bsRatio = bore / stroke;
    const charInfo = getEngineCharacter(bore, stroke);

    outCc.textContent = totalCc.toFixed(2);
    outCcSingle.textContent = singleCc.toFixed(2) + ' cc';
    outLiters.textContent = liters.toFixed(3) + ' L';
    outBsRatio.textContent = bsRatio.toFixed(2);
    outArea.textContent = areaCm2.toFixed(2) + ' cm²';

    outCharBadge.textContent = charInfo.label;
    outCharBadge.className = 'auto-status-badge ' + charInfo.statusClass;
    outInterpretation.textContent = charInfo.text;
  }

  document.getElementById('btn-reset').addEventListener('click', function () {
    inputBore.value = '';
    inputStroke.value = '';
    inputCylinders.value = '1';
    setEmptyState();
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    calculate(true);
  });

  [inputBore, inputStroke, inputCylinders].forEach(function (el) {
    el.addEventListener('input', function () { calculate(false); });
    el.addEventListener('change', function () { calculate(false); });
  });

  calculate(false);
})();

