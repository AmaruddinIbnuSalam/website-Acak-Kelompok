(function () {
  'use strict';

  const trigger = document.getElementById('btn-mobile-more');
  const backdrop = document.getElementById('mobile-sheet-backdrop');
  const closeBtn = document.getElementById('btn-close-sheet');

  if (!trigger || !backdrop) return;

  function openSheet() {
    backdrop.classList.remove('hidden');
    trigger.setAttribute('aria-expanded', 'true');
    if (closeBtn) closeBtn.focus();
  }

  function closeSheet() {
    backdrop.classList.add('hidden');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.focus();
  }

  trigger.addEventListener('click', openSheet);

  if (closeBtn) {
    closeBtn.addEventListener('click', closeSheet);
  }

  backdrop.addEventListener('click', function (e) {
    if (e.target === backdrop) closeSheet();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !backdrop.classList.contains('hidden')) {
      closeSheet();
    }
  });
})();

