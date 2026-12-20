(function () {
  'use strict';

  const REVIEWS_STORAGE_KEY = 'acakKelompok_reviews_v1';
  const FIREBASE_APP_CDN = 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js';
  const FIREBASE_FIRESTORE_CDN = 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore-compat.js';

  function getApiBase() {
    return ((window.APP_CONFIG && window.APP_CONFIG.API_BASE_URL) || '').replace(/\/+$/, '');
  }

  function hasLocalOrRemoteApi() {
    if (getApiBase()) return true;
    const host = window.location.hostname;
    return host === 'localhost' || host === '127.0.0.1';
  }

  function hasValidFirebaseConfig(cfg) {
    return Boolean(cfg && cfg.apiKey && cfg.projectId && cfg.appId);
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${src}"]`);
      if (existing) {
        if (existing.dataset.loaded === '1') {
          resolve();
          return;
        }
        existing.addEventListener('load', resolve, { once: true });
        existing.addEventListener('error', reject, { once: true });
        return;
      }
      const script = document.createElement('script');
      script.src = src;
      script.async = true;
      script.addEventListener('load', () => {
        script.dataset.loaded = '1';
        resolve();
      });
      script.addEventListener('error', () => reject(new Error(`Gagal memuat ${src}`)));
      document.head.appendChild(script);
    });
  }

  async function resolveFirebaseConfig() {
    const localCfg = window.APP_CONFIG && window.APP_CONFIG.FIREBASE;
    if (hasValidFirebaseConfig(localCfg)) {
      return localCfg;
    }

    if (!hasLocalOrRemoteApi()) return null;

    try {
      const res = await fetch(`${getApiBase()}/api/config`, { cache: 'no-store' });
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) return null;
      const data = await res.json();
      if (hasValidFirebaseConfig(data.firebaseConfig)) {
        return data.firebaseConfig;
      }
    } catch {
      // Abaikan jika server lokal tidak aktif (mis. GitHub Pages)
    }
    return null;
  }

  async function initFirestoreClient() {
    const fbConfig = await resolveFirebaseConfig();
    if (!fbConfig) return null;

    await loadScript(FIREBASE_APP_CDN);
    await loadScript(FIREBASE_FIRESTORE_CDN);

    if (!window.firebase) return null;
    if (!window.firebase.apps.length) {
      window.firebase.initializeApp(fbConfig);
    }
    return window.firebase.firestore();
  }

  function initReviews(options = {}) {
    const toggleBtn = document.getElementById('btn-toggle-review-form');
    const form = document.getElementById('review-form');
    const cancelBtn = document.getElementById('btn-cancel-review');
    const nameInput = document.getElementById('review-name');
    const commentInput = document.getElementById('review-comment');
    const starsContainer = document.getElementById('review-stars');
    const listEl = document.getElementById('reviews-list');
    const emptyEl = document.getElementById('reviews-empty');
    const summaryBadge = document.getElementById('reviews-summary-badge');
    const avgScoreEl = document.getElementById('reviews-avg-score');
    const totalCountEl = document.getElementById('reviews-total-count');
    const submitBtn = document.getElementById('btn-submit-review');

    if (!toggleBtn || !form || !listEl || !emptyEl || !starsContainer) return;

    const notify = typeof options.showToast === 'function'
      ? options.showToast
      : (msg) => {
          const toastEl = document.getElementById('toast');
          if (!toastEl) return;
          toastEl.textContent = msg;
          toastEl.classList.remove('hidden');
          clearTimeout(window.__acakReviewToastTimer);
          window.__acakReviewToastTimer = setTimeout(() => toastEl.classList.add('hidden'), 3000);
        };

    let selectedRating = 5;
    let firestoreDb = null;

    function loadLocalReviews() {
      try {
        const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }

    function saveLocalReviews(reviews) {
      try {
        localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(reviews.slice(0, 50)));
      } catch {
        // Ignore storage quota errors
      }
    }

    function updateStarButtons(rating) {
      selectedRating = rating;
      starsContainer.querySelectorAll('.star-btn').forEach((btn) => {
        const val = Number(btn.dataset.rating);
        btn.classList.toggle('active', val <= rating);
      });
    }

    function renderReviews(reviews) {
      listEl.innerHTML = '';

      if (!reviews || reviews.length === 0) {
        emptyEl.classList.remove('hidden');
        listEl.classList.add('hidden');
        summaryBadge.classList.add('hidden');
        return;
      }

      emptyEl.classList.add('hidden');
      listEl.classList.remove('hidden');
      summaryBadge.classList.remove('hidden');

      const totalRating = reviews.reduce((sum, item) => sum + (Number(item.rating) || 5), 0);
      avgScoreEl.textContent = (totalRating / reviews.length).toFixed(1);
      totalCountEl.textContent = `(${reviews.length})`;

      reviews.forEach((item) => {
        const card = document.createElement('article');
        card.className = 'review-card';

        const top = document.createElement('div');
        top.className = 'review-card-top';

        const author = document.createElement('span');
        author.className = 'review-author';
        author.textContent = item.name || 'Pengguna';

        const stars = document.createElement('span');
        stars.className = 'review-stars-display';
        const r = Math.min(5, Math.max(1, Number(item.rating) || 5));
        stars.textContent = '★'.repeat(r) + '☆'.repeat(5 - r);
        stars.setAttribute('aria-label', `${r} dari 5 bintang`);

        top.appendChild(author);
        top.appendChild(stars);

        const text = document.createElement('p');
        text.className = 'review-text';
        text.textContent = item.comment || '';

        const date = document.createElement('span');
        date.className = 'review-date';
        date.textContent = item.dateLabel || '';

        card.appendChild(top);
        card.appendChild(text);
        card.appendChild(date);
        listEl.appendChild(card);
      });
    }

    async function notifyDeveloperWebhook(review) {
      const directEndpoint = ((window.APP_CONFIG && window.APP_CONFIG.REVIEW_ENDPOINT) || '').trim();
      if (directEndpoint) {
        try {
          const isAppsScript = directEndpoint.includes('script.google.com');
          await fetch(directEndpoint, {
            method: 'POST',
            headers: {
              'Content-Type': isAppsScript ? 'text/plain;charset=utf-8' : 'application/json',
              Accept: 'application/json',
            },
            body: JSON.stringify({
              app: 'AcakKelompok',
              name: review.name,
              rating: review.rating,
              comment: review.comment,
              createdAt: review.createdAt,
            }),
          });
          return;
        } catch {
          // Abaikan jika gagal mengirim webhook langsung
        }
      }

      if (!hasLocalOrRemoteApi()) return;

      try {
        await fetch(`${getApiBase()}/api/reviews`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name: review.name,
            rating: review.rating,
            comment: review.comment,
            createdAt: review.createdAt,
          }),
        });
      } catch {
        // Opsional: abaikan jika berjalan di hosting statis
      }
    }

    toggleBtn.addEventListener('click', () => {
      const isHidden = form.classList.toggle('hidden');
      if (!isHidden) commentInput.focus();
    });

    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        form.classList.add('hidden');
      });
    }

    starsContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('.star-btn');
      if (!btn) return;
      updateStarButtons(Number(btn.dataset.rating) || 5);
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const comment = commentInput.value.trim();
      if (!comment) {
        notify('Mohon isi ulasan terlebih dahulu.');
        commentInput.focus();
        return;
      }

      const now = new Date();
      const cleanName = (nameInput.value.trim() || 'Pengguna').slice(0, 60);
      const newReview = {
        app: 'AcakKelompok',
        name: cleanName,
        rating: Math.min(5, Math.max(1, Number(selectedRating) || 5)),
        comment: comment.slice(0, 500),
        createdAt: now.toISOString(),
        createdAtMs: now.getTime(),
        dateLabel: now.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
      };

      if (submitBtn) submitBtn.disabled = true;

      let savedToCloud = false;
      try {
        if (firestoreDb) {
          await firestoreDb.collection('reviews').add(newReview);
          savedToCloud = true;
        }
      } catch (err) {
        console.error('Gagal menyimpan ulasan ke Firebase:', err);
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }

      if (!savedToCloud) {
        const local = loadLocalReviews();
        local.unshift(newReview);
        saveLocalReviews(local);
        renderReviews(local);
      }

      form.reset();
      updateStarButtons(5);
      form.classList.add('hidden');

      notifyDeveloperWebhook(newReview);
      notify(
        savedToCloud
          ? 'Terima kasih! Ulasan Anda sudah tersimpan dan tampil untuk semua pengguna.'
          : 'Ulasan disimpan secara lokal (konfigurasi Firebase belum aktif).'
      );
    });

    updateStarButtons(5);
    renderReviews(loadLocalReviews());

    initFirestoreClient()
      .then((db) => {
        if (!db) return;
        firestoreDb = db;
        db.collection('reviews')
          .orderBy('createdAtMs', 'desc')
          .limit(50)
          .onSnapshot(
            (snapshot) => {
              const cloudReviews = [];
              snapshot.forEach((doc) => {
                cloudReviews.push({ id: doc.id, ...doc.data() });
              });
              saveLocalReviews(cloudReviews);
              renderReviews(cloudReviews);
            },
            (err) => {
              console.error('Gagal memuat ulasan Firebase:', err);
            }
          );
      })
      .catch((err) => {
        console.error('Inisialisasi Firebase gagal:', err);
      });
  }

  window.initAcakReviews = initReviews;
})();

