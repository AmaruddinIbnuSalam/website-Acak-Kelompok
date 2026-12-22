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

  const form = document.getElementById('piston-form');
  const inputStroke = document.getElementById('input-stroke');
  const inputRpm = document.getElementById('input-rpm');
  const inputRpmRange = document.getElementById('input-rpm-range');
  const formError = document.getElementById('form-error');

  const outSpeed = document.getElementById('out-speed');
  const outZoneBadge = document.getElementById('out-zone-badge');
  const outInterpretation = document.getElementById('out-interpretation');
  const outMeterFill = document.getElementById('out-meter-fill');
  const outKmh = document.getElementById('out-kmh');
  const outDistance = document.getElementById('out-distance');
  const outRpm20 = document.getElementById('out-rpm-20');
  const outRpm23 = document.getElementById('out-rpm-23');
  const rpmTableBody = document.getElementById('rpm-table-body');

  function calcPistonSpeed(strokeMm, rpm) {
    return (strokeMm * rpm) / 30000;
  }

  function getZoneInfo(speed) {
    if (speed < 15) {
      return {
        label: 'Zona Aman (Harian)',
        statusClass: 'auto-status-safe',
        color: 'var(--success)',
        text: 'Kecepatan piston rendah dan sangat aman untuk penggunaan harian jangka panjang dengan keausan ring dan dinding silinder minimal.'
      };
    }
    if (speed <= 20) {
      return {
        label: 'Performa Tinggi (Sport)',
        statusClass: 'auto-status-info',
        color: 'var(--accent)',
        text: 'Rentang performa tinggi mesin sport modern. Masih aman dengan pelumasan berkualitas dan pendinginan yang baik.'
      };
    }
    if (speed <= 23) {
      return {
        label: 'Zona Kompetisi (Balap)',
        statusClass: 'auto-status-warn',
        color: 'var(--warning)',
        text: 'Memasuki zona balap. Beban inersia stang piston dan ring sangat tinggi; disarankan menggunakan piston forged dan oli balap.'
      };
    }
    return {
      label: 'Zona Kritis (Limit Material)',
      statusClass: 'auto-status-danger',
      color: 'var(--danger)',
      text: 'Melebihi batas aman umum (> 23 m/s). Risiko tinggi floating klep, putus stang piston, atau keausan ekstrem pada silinder.'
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

  function renderReferenceTable(strokeMm, currentRpm) {
    const checkpoints = [6000, 8000, 10000, 12000, 14000];
    rpmTableBody.innerHTML = '';

    checkpoints.forEach(function (rpm) {
      const spd = calcPistonSpeed(strokeMm, rpm);
      const zone = getZoneInfo(spd);
      const tr = document.createElement('tr');
      if (Math.abs(rpm - currentRpm) <= 500) {
        tr.className = 'is-highlighted';
      }

      const tdRpm = document.createElement('td');
      tdRpm.textContent = rpm.toLocaleString('id-ID') + ' RPM';

      const tdSpd = document.createElement('td');
      tdSpd.textContent = spd.toFixed(2) + ' m/s';

      const tdZone = document.createElement('td');
      tdZone.textContent = zone.label;

      tr.appendChild(tdRpm);
      tr.appendChild(tdSpd);
      tr.appendChild(tdZone);
      rpmTableBody.appendChild(tr);
    });
  }

  function setEmptyState() {
    clearError();
    outSpeed.textContent = '—';
    outKmh.textContent = '—';
    outDistance.textContent = '—';
    outRpm20.textContent = '—';
    outRpm23.textContent = '—';
    outZoneBadge.textContent = 'Menunggu Input';
    outZoneBadge.className = 'auto-status-badge auto-status-info';
    outInterpretation.textContent = 'Masukkan panjang stroke dan putaran mesin (RPM) untuk melihat kecepatan rata-rata piston.';
    outMeterFill.style.width = '0%';
    rpmTableBody.innerHTML = '';
  }

  function calculate(fromSubmit) {
    clearError();

    if (inputStroke.value.trim() === '' || inputRpm.value.trim() === '') {
      if (fromSubmit) {
        showError('Masukkan nilai Stroke dan RPM lebih dari 0.');
      } else {
        setEmptyState();
      }
      return;
    }

    const stroke = parseFloat(inputStroke.value);
    const rpm = parseFloat(inputRpm.value);

    if (!Number.isFinite(stroke) || stroke <= 0) {
      showError('Masukkan nilai Stroke lebih dari 0 mm.');
      return;
    }

    if (!Number.isFinite(rpm) || rpm <= 0) {
      showError('Masukkan nilai RPM lebih dari 0.');
      return;
    }

    const speedMs = calcPistonSpeed(stroke, rpm);
    const speedKmh = speedMs * 3.6;
    const distPerMin = speedMs * 60;
    const rpm20 = Math.round((20 * 30000) / stroke);
    const rpm23 = Math.round((23 * 30000) / stroke);
    const zone = getZoneInfo(speedMs);

    outSpeed.textContent = speedMs.toFixed(2);
    outKmh.textContent = speedKmh.toFixed(1) + ' km/jam';
    outDistance.textContent = Math.round(distPerMin).toLocaleString('id-ID') + ' m/mnt';
    outRpm20.textContent = rpm20.toLocaleString('id-ID') + ' RPM';
    outRpm23.textContent = rpm23.toLocaleString('id-ID') + ' RPM';

    outZoneBadge.textContent = zone.label;
    outZoneBadge.className = 'auto-status-badge ' + zone.statusClass;
    outInterpretation.textContent = zone.text;

    const pct = Math.max(0, Math.min(100, (speedMs / 26) * 100));
    outMeterFill.style.width = pct.toFixed(1) + '%';
    outMeterFill.style.backgroundColor = zone.color;

    renderReferenceTable(stroke, rpm);
  }

  inputRpmRange.addEventListener('input', function () {
    inputRpm.value = inputRpmRange.value;
    calculate();
  });

  inputRpm.addEventListener('input', function () {
    const val = parseFloat(inputRpm.value);
    if (Number.isFinite(val)) {
      inputRpmRange.value = Math.max(1000, Math.min(18000, val));
    }
    calculate();
  });

  inputStroke.addEventListener('input', calculate);

  document.getElementById('btn-reset').addEventListener('click', function () {
    inputStroke.value = '';
    inputRpm.value = '';
    inputRpmRange.value = '1000';
    setEmptyState();
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    calculate(true);
  });

  calculate(false);
})();

