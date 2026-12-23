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

  const form = document.getElementById('dcr-form');
  const inputBore = document.getElementById('input-bore');
  const inputStroke = document.getElementById('input-stroke');
  const inputRod = document.getElementById('input-rod');
  const inputIvc = document.getElementById('input-ivc');
  const inputBuret = document.getElementById('input-buret');
  const inputSparkplug = document.getElementById('input-sparkplug');
  const sparkplugOpts = document.querySelectorAll('.sparkplug-opt');
  const formError = document.getElementById('form-error');

  const outDcr = document.getElementById('out-dcr');
  const outZoneBadge = document.getElementById('out-zone-badge');
  const outInterpretation = document.getElementById('out-interpretation');
  const outMeterFill = document.getElementById('out-meter-fill');
  const outScr = document.getElementById('out-scr');
  const outEffStroke = document.getElementById('out-eff-stroke');
  const outVsDyn = document.getElementById('out-vs-dyn');
  const outVc = document.getElementById('out-vc');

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
    outDcr.textContent = '—';
    outScr.textContent = '—';
    outEffStroke.textContent = '—';
    outVsDyn.textContent = '—';
    outVc.textContent = '—';
    outZoneBadge.textContent = 'Menunggu Input';
    outZoneBadge.className = 'auto-status-badge auto-status-info';
    outInterpretation.textContent = 'Masukkan parameter mesin dan sudut tutup klep masuk (In Close) untuk menghitung kompresi dinamis.';
    outMeterFill.style.width = '0%';
  }

  function getDcrAdvice(dcr) {
    if (dcr < 7.0) {
      return {
        badge: 'Rendah (Aman Harian)',
        statusClass: 'auto-status-safe',
        color: 'var(--auto-secondary)',
        text: 'Kompresi dinamis rendah; mesin mudah dinyalakan dan aman dengan BBM oktan 90, namun torsi putaran bawah terasa lebih kalem.'
      };
    }
    if (dcr <= 8.2) {
      return {
        badge: 'Optimal (Harian & Sport)',
        statusClass: 'auto-status-info',
        color: 'var(--auto-accent)',
        text: 'Rentang ideal untuk motor harian bertenaga hingga sport. Gunakan BBM oktan 92–95 untuk pembakaran yang bersih.'
      };
    }
    if (dcr <= 9.0) {
      return {
        badge: 'Tinggi (RON 98 / Race)',
        statusClass: 'auto-status-warn',
        color: 'var(--auto-orange)',
        text: 'Kompresi dinamis tinggi untuk performa balap atau bore up agresif. Wajib oktan 98 dan kurva pengapian yang presisi.'
      };
    }
    return {
      badge: 'Ekstrem (Risiko Detonasi)',
      statusClass: 'auto-status-danger',
      color: 'var(--danger)',
      text: 'Kompresi dinamis sangat tinggi (> 9.0). Berisiko tinggi ngelitik/detonasi pada BBM pompa; pertimbangkan noken as dengan IVC lebih besar atau bahan bakar balap.'
    };
  }

  function calculate(fromSubmit) {
    clearError();

    const requiredFields = [inputBore, inputStroke, inputRod, inputIvc, inputBuret];
    const hasEmpty = requiredFields.some(function (el) { return el.value.trim() === ''; });
    if (hasEmpty) {
      if (fromSubmit) {
        showError('Lengkapi seluruh parameter utama (Bore, Stroke, Panjang Stang, IVC, dan Buret).');
      } else {
        setEmptyState();
      }
      return;
    }

    const bore = parseFloat(inputBore.value);
    const stroke = parseFloat(inputStroke.value);
    const rod = parseFloat(inputRod.value);
    const ivc = parseFloat(inputIvc.value);
    const buret = parseFloat(inputBuret.value);
    const sparkplug = inputSparkplug.value.trim() === '' ? 0 : parseFloat(inputSparkplug.value);

    if (!Number.isFinite(bore) || bore <= 0 || !Number.isFinite(stroke) || stroke <= 0) {
      showError('Bore dan Stroke harus lebih dari 0 mm.');
      return;
    }

    const r = stroke / 2;
    if (!Number.isFinite(rod) || rod <= r) {
      showError('Panjang Stang (L) harus lebih besar dari setengah Stroke (' + r.toFixed(1) + ' mm).');
      return;
    }

    if (!Number.isFinite(ivc) || ivc <= 0 || ivc >= 180) {
      showError('Sudut In Close harus berada di antara 1° hingga 179°.');
      return;
    }

    if (!Number.isFinite(buret) || buret <= 0 || !Number.isFinite(sparkplug) || sparkplug < 0) {
      showError('Volume Buret harus lebih dari 0 cc dan Drat Busi tidak boleh negatif.');
      return;
    }

    const vc = buret - sparkplug;
    if (vc <= 0) {
      showError('Volume Ruang Bakar (Vc) harus lebih dari 0 cc setelah dikurangi Drat Busi.');
      return;
    }

    // Crank-slider piston distance from TDC at IVC (theta measured from TDC)
    const thetaRad = ((180 - ivc) * Math.PI) / 180;
    const sinTheta = Math.sin(thetaRad);
    const effStroke = r * (1 - Math.cos(thetaRad)) + rod - Math.sqrt(rod * rod - r * r * sinTheta * sinTheta);

    const boreCm = bore / 10;
    const areaCm2 = (Math.PI / 4) * boreCm * boreCm;
    const vsStatic = areaCm2 * (stroke / 10);
    const vsDyn = areaCm2 * (effStroke / 10);

    const scr = (vsStatic + vc) / vc;
    const dcr = (vsDyn + vc) / vc;
    const advice = getDcrAdvice(dcr);

    outDcr.textContent = dcr.toFixed(2);
    outScr.textContent = scr.toFixed(2) + ' : 1';
    outEffStroke.textContent = effStroke.toFixed(2) + ' mm';
    outVsDyn.textContent = vsDyn.toFixed(2) + ' cc';
    outVc.textContent = vc.toFixed(2) + ' cc';

    outZoneBadge.textContent = advice.badge;
    outZoneBadge.className = 'auto-status-badge ' + advice.statusClass;
    outInterpretation.textContent = advice.text;

    const pct = Math.max(0, Math.min(100, ((dcr - 6) / (9.8 - 6)) * 100));
    outMeterFill.style.width = pct.toFixed(1) + '%';
    outMeterFill.style.backgroundColor = advice.color;
  }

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
    [inputBore, inputStroke, inputRod, inputIvc, inputBuret, inputSparkplug].forEach(function (el) {
      el.value = '';
    });
    syncSparkplugOptState();
    setEmptyState();
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    calculate(true);
  });

  [inputBore, inputStroke, inputRod, inputIvc, inputBuret, inputSparkplug].forEach(function (el) {
    el.addEventListener('input', function () {
      if (el === inputSparkplug) syncSparkplugOptState();
      calculate(false);
    });
  });

  calculate(false);
})();

