(() => {
  'use strict';

  const STORAGE_KEYS = {
    NAMES: 'acak_kelompok_names_v1',
    SETTINGS: 'acak_kelompok_settings_v1',
    HISTORY: 'acak_kelompok_history_v1',
    THEME: 'acak_kelompok_theme_v1',
    GENDERS: 'acak_kelompok_genders_v1',
  };

  const SAMPLE_GENDERS = {
    'andi pratama': 'L',
    'budi santoso': 'L',
    'citra lestari': 'P',
    'dewi anggraini': 'P',
    'eko wijaya': 'L',
    'fajar nugroho': 'L',
    'gita permata': 'P',
    'hendra kusuma': 'L',
    'indah sari': 'P',
    'joko susilo': 'L',
    'kartika putri': 'P',
    'lukman hakim': 'L',
  };

  const GROUP_COLORS = [
    '#4f46e5', '#059669', '#d97706', '#db2777',
    '#0284c7', '#7c3aed', '#dc2626', '#0d9488',
    '#ea580c', '#2563eb', '#65a30d', '#9333ea',
  ];

  const SAMPLE_NAMES = [
    'Andi Pratama',
    'Budi Santoso',
    'Citra Lestari',
    'Dewi Anggraini',
    'Eko Wijaya',
    'Fajar Nugroho',
    'Gita Permata',
    'Hendra Kusuma',
    'Indah Sari',
    'Joko Susilo',
    'Kartika Putri',
    'Lukman Hakim',
  ];

  const SAMPLE_TOPICS = [
    'Pendahuluan & Latar Belakang',
    'Rumusan Masalah & Tujuan',
    'Kajian Teori & Literatur',
    'Metodologi Penelitian',
    'Analisis & Pembahasan',
    'Kesimpulan & Saran',
  ];

  // DOM References
  const el = {
    namesInput: document.getElementById('names-input'),
    participantCount: document.getElementById('participant-count'),
    btnSample: document.getElementById('btn-sample'),
    btnEmptySample: document.getElementById('btn-empty-sample'),
    btnClear: document.getElementById('btn-clear'),
    btnDedupe: document.getElementById('btn-dedupe'),
    dupeCount: document.getElementById('dupe-count'),
    fileImport: document.getElementById('file-import'),
    validationMsg: document.getElementById('validation-msg'),

    segButtons: document.querySelectorAll('.seg-btn'),
    splitValueLabel: document.getElementById('split-value-label'),
    splitValue: document.getElementById('split-value'),
    btnDec: document.getElementById('btn-dec'),
    btnInc: document.getElementById('btn-inc'),
    splitPreview: document.getElementById('split-preview'),

    namingStyle: document.getElementById('naming-style'),
    customNamesWrap: document.getElementById('custom-names-wrap'),
    customNamesInput: document.getElementById('custom-names-input'),
    optLeader: document.getElementById('opt-leader'),
    optDedupe: document.getElementById('opt-dedupe'),
    optRandomTopics: document.getElementById('opt-random-topics'),
    topicsInputWrap: document.getElementById('topics-input-wrap'),
    btnSampleTopics: document.getElementById('btn-sample-topics'),
    topicsCount: document.getElementById('topics-count'),
    topicsInput: document.getElementById('topics-input'),
    topicsHelper: document.getElementById('topics-helper'),
    optBalanceGender: document.getElementById('opt-balance-gender'),
    genderTaggerWrap: document.getElementById('gender-tagger-wrap'),
    genderSummary: document.getElementById('gender-summary'),
    genderTaggerList: document.getElementById('gender-tagger-list'),
    btnGenerate: document.getElementById('btn-generate'),

    emptyState: document.getElementById('empty-state'),
    resultsView: document.getElementById('results-view'),
    sessionTitleInput: document.getElementById('session-title-input'),
    resultsSummary: document.getElementById('results-summary'),
    groupsGrid: document.getElementById('groups-grid'),

    btnReshuffle: document.getElementById('btn-reshuffle'),
    btnCopy: document.getElementById('btn-copy'),
    btnCsv: document.getElementById('btn-csv'),
    btnPrint: document.getElementById('btn-print'),

    btnTheme: document.getElementById('btn-theme'),
    btnHistory: document.getElementById('btn-history'),
    historyBadge: document.getElementById('history-badge'),
    historyModal: document.getElementById('history-modal'),
    btnCloseHistory: document.getElementById('btn-close-history'),
    btnClearHistory: document.getElementById('btn-clear-history'),
    historyList: document.getElementById('history-list'),

    modeTabs: document.querySelectorAll('.mode-tab'),
    groupConfigCard: document.getElementById('group-config-card'),
    groupResultsPanel: document.getElementById('group-results-panel'),
    spinConfigCard: document.getElementById('spin-config-card'),
    spinPanel: document.getElementById('spin-panel'),

    spinModeButtons: document.querySelectorAll('.spin-mode-btn'),
    spinGroupCountWrap: document.getElementById('spin-group-count-wrap'),
    spinGroupCount: document.getElementById('spin-group-count'),
    btnSpinGrpDec: document.getElementById('btn-spin-grp-dec'),
    btnSpinGrpInc: document.getElementById('btn-spin-grp-inc'),
    optSpinRemove: document.getElementById('opt-spin-remove'),
    optSpinSound: document.getElementById('opt-spin-sound'),
    btnSpinMain: document.getElementById('btn-spin-main'),
    btnSpinShuffle: document.getElementById('btn-spin-shuffle'),
    btnSpinReset: document.getElementById('btn-spin-reset'),

    spinCanvas: document.getElementById('spin-canvas'),
    btnSpinCenter: document.getElementById('btn-spin-center'),
    spinRemainingLabel: document.getElementById('spin-remaining-label'),
    spinNextTargetBadge: document.getElementById('spin-next-target-badge'),
    spinWinnerCard: document.getElementById('spin-winner-card'),
    spinWinnerName: document.getElementById('spin-winner-name'),
    spinWinnerGroup: document.getElementById('spin-winner-group'),
    btnWinnerRemove: document.getElementById('btn-winner-remove'),
    btnWinnerSpinAgain: document.getElementById('btn-winner-spin-again'),
    spinResultsTitle: document.getElementById('spin-results-title'),
    spinResultsDesc: document.getElementById('spin-results-desc'),
    btnSpinCopy: document.getElementById('btn-spin-copy'),
    btnSpinClearResults: document.getElementById('btn-spin-clear-results'),
    spinPickedEmpty: document.getElementById('spin-picked-empty'),
    spinPickedList: document.getElementById('spin-picked-list'),
    spinGroupsGrid: document.getElementById('spin-groups-grid'),

    toast: document.getElementById('toast'),
  };

  // App State
  let state = {
    appMode: 'groups',      // 'groups' | 'spin'
    splitMode: 'by-groups', // 'by-groups' | 'by-size'
    groups: [],             // [{ id, name, color, members: string[] }]
    hasLeader: true,
    genderMap: {},          // { [lowercaseName]: 'L' | 'P' }
    history: [],
    dragPayload: null,      // { fromGroupIdx, memberIdx }
    toastTimer: null,

    spinMode: 'pick',       // 'pick' | 'assign-groups'
    spinItems: [],
    spinPicked: [],
    spinGroups: [],
    spinTurnIndex: 0,
    spinRotation: 0,
    isSpinning: false,
    lastWinnerName: null,
    audioCtx: null,
  };

  // --- Utilities ---
  function getSecureRandomInt(maxExclusive) {
    if (maxExclusive <= 1) return 0;
    if (window.crypto && window.crypto.getRandomValues) {
      const range = 0x100000000;
      const limit = range - (range % maxExclusive);
      const buf = new Uint32Array(1);
      let rand;
      do {
        window.crypto.getRandomValues(buf);
        rand = buf[0];
      } while (rand >= limit);
      return rand % maxExclusive;
    }
    return Math.floor(Math.random() * maxExclusive);
  }

  function shuffleArray(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = getSecureRandomInt(i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function parseNameEntry(rawEntry) {
    const trimmed = String(rawEntry || '').trim();
    if (!trimmed) return null;

    const match = trimmed.match(/^(.*?)\s*(?:[\(\[]\s*(L|P|cowo|cowok|pria|laki|laki-laki|male|m|cewe|cewek|wanita|perempuan|female|f)\s*[\)\]]|\s[-|]\s*(L|P|cowo|cowok|pria|cewe|cewek|wanita|perempuan))\s*$/i);
    if (match) {
      const cleanName = match[1].trim();
      const rawTag = (match[2] || match[3] || '').toLowerCase();
      const isMale = ['l', 'cowo', 'cowok', 'pria', 'laki', 'laki-laki', 'male', 'm'].includes(rawTag);
      const isFemale = ['p', 'cewe', 'cewek', 'wanita', 'perempuan', 'female', 'f'].includes(rawTag);
      if (cleanName) {
        return {
          name: cleanName,
          gender: isMale ? 'L' : isFemale ? 'P' : '',
          hasInlineTag: isMale || isFemale,
        };
      }
    }
    return { name: trimmed, gender: '', hasInlineTag: false };
  }

  function parseNames(rawText) {
    if (!rawText) return [];
    return rawText
      .split(/[\r\n,;]+/)
      .map((name) => name.trim())
      .filter((name) => name.length > 0);
  }

  function getMemberName(member) {
    return typeof member === 'string' ? member : (member && member.name) || '';
  }

  function getMemberGender(member) {
    return typeof member === 'object' && member ? (member.gender || '') : '';
  }

  function findDuplicateCount(names) {
    const seen = new Set();
    let dupes = 0;
    for (const raw of names) {
      const parsed = parseNameEntry(raw);
      if (!parsed) continue;
      const key = parsed.name.toLowerCase();
      if (seen.has(key)) dupes++;
      else seen.add(key);
    }
    return dupes;
  }

  function deduplicateNames(names) {
    const seen = new Set();
    const unique = [];
    for (const raw of names) {
      const parsed = parseNameEntry(raw);
      if (!parsed) continue;
      const key = parsed.name.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(raw);
      }
    }
    return unique;
  }

  function indexToLetters(index) {
    let result = '';
    let n = index;
    do {
      result = String.fromCharCode(65 + (n % 26)) + result;
      n = Math.floor(n / 26) - 1;
    } while (n >= 0);
    return result;
  }

  function buildGroupName(index, style, customList) {
    if (style === 'letter') {
      return `Kelompok ${indexToLetters(index)}`;
    }
    if (style === 'custom' && customList[index]) {
      return customList[index];
    }
    return `Kelompok ${index + 1}`;
  }

  function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.remove('hidden');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      el.toast.classList.add('hidden');
    }, 2600);
  }

  function showValidation(message) {
    if (!message) {
      el.validationMsg.classList.add('hidden');
      el.validationMsg.textContent = '';
    } else {
      el.validationMsg.textContent = message;
      el.validationMsg.classList.remove('hidden');
    }
  }

  function formatTimestamp(isoString) {
    try {
      const date = new Date(isoString);
      return date.toLocaleString('id-ID', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  }

  // --- Persistence ---
  function saveSettings() {
    const settings = {
      splitMode: state.splitMode,
      splitValue: el.splitValue ? (Number(el.splitValue.value) || 4) : 4,
      namingStyle: el.namingStyle ? el.namingStyle.value : 'number',
      customNames: el.customNamesInput ? el.customNamesInput.value : '',
      optLeader: el.optLeader ? el.optLeader.checked : true,
      optDedupe: el.optDedupe ? el.optDedupe.checked : false,
      optBalanceGender: el.optBalanceGender ? el.optBalanceGender.checked : false,
      optRandomTopics: el.optRandomTopics ? el.optRandomTopics.checked : false,
      topicsText: el.topicsInput ? el.topicsInput.value : '',
    };
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }

  function saveGenderMap() {
    localStorage.setItem(STORAGE_KEYS.GENDERS, JSON.stringify(state.genderMap));
  }

  function loadPersistedState() {
    const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
    if (savedTheme === 'dark' || savedTheme === 'light') {
      document.documentElement.setAttribute('data-theme', savedTheme);
    }

    const savedNames = localStorage.getItem(STORAGE_KEYS.NAMES);
    if (savedNames) {
      el.namesInput.value = savedNames;
    }

    try {
      const rawSettings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (rawSettings) {
        const s = JSON.parse(rawSettings);
        if (s.splitMode === 'by-groups' || s.splitMode === 'by-size') {
          setSplitMode(s.splitMode, false);
        }
        if (s.splitValue && el.splitValue) el.splitValue.value = s.splitValue;
        if (s.namingStyle && el.namingStyle) el.namingStyle.value = s.namingStyle;
        if (typeof s.customNames === 'string' && el.customNamesInput) el.customNamesInput.value = s.customNames;
        if (typeof s.optLeader === 'boolean' && el.optLeader) el.optLeader.checked = s.optLeader;
        if (typeof s.optDedupe === 'boolean' && el.optDedupe) el.optDedupe.checked = s.optDedupe;
        if (el.optBalanceGender && typeof s.optBalanceGender === 'boolean') el.optBalanceGender.checked = s.optBalanceGender;
        if (el.optRandomTopics && typeof s.optRandomTopics === 'boolean') el.optRandomTopics.checked = s.optRandomTopics;
        if (el.topicsInput && typeof s.topicsText === 'string') el.topicsInput.value = s.topicsText;
      }
    } catch {
      // Ignore corrupt settings
    }

    try {
      const rawGenders = localStorage.getItem(STORAGE_KEYS.GENDERS);
      if (rawGenders) {
        const parsedGenders = JSON.parse(rawGenders);
        if (parsedGenders && typeof parsedGenders === 'object') {
          state.genderMap = parsedGenders;
        }
      }
    } catch {
      state.genderMap = {};
    }

    try {
      const rawHistory = localStorage.getItem(STORAGE_KEYS.HISTORY);
      if (rawHistory) {
        const parsed = JSON.parse(rawHistory);
        if (Array.isArray(parsed)) state.history = parsed;
      }
    } catch {
      state.history = [];
    }

    toggleCustomNamesField();
    toggleTopicsField();
    updateParticipantStats();
    updateHistoryBadge();
    resetSpinWheel(false);
  }

  // --- UI Sync ---
  function toggleCustomNamesField() {
    if (!el.namingStyle || !el.customNamesWrap) return;
    const isCustom = el.namingStyle.value === 'custom';
    el.customNamesWrap.classList.toggle('hidden', !isCustom);
  }

  function getTopicList() {
    return el.topicsInput ? parseNames(el.topicsInput.value) : [];
  }

  function toggleTopicsField() {
    if (!el.optRandomTopics || !el.topicsInputWrap) return;
    const enabled = el.optRandomTopics.checked;
    el.topicsInputWrap.classList.toggle('hidden', !enabled);
    updateTopicsStats();
  }

  function getEstimatedGroupCount(totalParticipants) {
    if (totalParticipants < 2) return 0;
    const val = el.splitValue ? Math.max(1, parseInt(el.splitValue.value, 10) || 1) : 1;
    let numGroups = state.splitMode === 'by-groups' ? val : Math.ceil(totalParticipants / val);
    if (numGroups > totalParticipants) numGroups = totalParticipants;
    return Math.max(1, numGroups);
  }

  function updateTopicsStats() {
    if (!el.topicsCount || !el.topicsHelper) return;
    const topics = getTopicList();
    el.topicsCount.textContent = `${topics.length} tema`;

    const estimatedGroups = getEstimatedGroupCount(getActiveParticipants().length);
    if (estimatedGroups > 0 && topics.length > 0 && topics.length < estimatedGroups) {
      el.topicsHelper.textContent = `Tema (${topics.length}) lebih sedikit dari perkiraan ${estimatedGroups} kelompok, tema akan dibagi bergilir.`;
    } else {
      el.topicsHelper.textContent = 'Setiap kelompok akan mendapatkan 1 tema materi secara acak.';
    }
  }

  function setSplitMode(mode, persist = true) {
    state.splitMode = mode;
    el.segButtons.forEach((btn) => {
      const active = btn.dataset.mode === mode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    if (el.splitValueLabel) {
      if (mode === 'by-groups') {
        el.splitValueLabel.textContent = 'Ingin dibagi menjadi berapa kelompok?';
      } else {
        el.splitValueLabel.textContent = 'Target jumlah anggota per kelompok?';
      }
    }

    updateSplitPreview();
    if (persist) saveSettings();
  }

  function getParticipantEntries() {
    const rawList = parseNames(el.namesInput.value);
    const filtered = (el.optDedupe && el.optDedupe.checked) ? deduplicateNames(rawList) : rawList;
    return filtered
      .map((raw) => {
        const parsed = parseNameEntry(raw);
        if (!parsed) return null;
        const key = parsed.name.toLowerCase();
        const gender = parsed.hasInlineTag ? parsed.gender : (state.genderMap[key] || '');
        if (parsed.hasInlineTag && parsed.gender) {
          state.genderMap[key] = parsed.gender;
        }
        return { name: parsed.name, gender };
      })
      .filter(Boolean);
  }

  function getActiveParticipants() {
    return getParticipantEntries().map((entry) => entry.name);
  }

  const NAMES_PLACEHOLDERS = {
    groups: 'Contoh:\nAndi Pratama (L)\nBudi Santoso (L)\nCitra Lestari (P)\nDewi Anggraini (P)\natau tulis nama saja lalu pilih L / P di bawah',
    spin: 'Contoh:\nAndi Pratama\nBudi Santoso\nCitra Lestari\nDewi Anggraini',
  };

  function renderGenderTagger(entries) {
    if (!el.genderTaggerWrap || !el.genderSummary || !el.genderTaggerList) return;
    const enabled = state.appMode === 'groups' && el.optBalanceGender && el.optBalanceGender.checked && entries.length > 0;
    el.genderTaggerWrap.classList.toggle('hidden', !enabled);
    if (!enabled) return;

    let countL = 0;
    let countP = 0;
    entries.forEach((e) => {
      if (e.gender === 'L') countL++;
      else if (e.gender === 'P') countP++;
    });
    el.genderSummary.textContent = `${countL} L • ${countP} P`;

    el.genderTaggerList.innerHTML = '';
    entries.forEach((entry) => {
      const key = entry.name.toLowerCase();
      const row = document.createElement('div');
      row.className = 'gender-tagger-row';

      const nameSpan = document.createElement('span');
      nameSpan.className = 'gender-tagger-name';
      nameSpan.textContent = entry.name;

      const btnGroup = document.createElement('div');
      btnGroup.className = 'gender-btn-group';

      const btnL = document.createElement('button');
      btnL.type = 'button';
      btnL.className = `gender-toggle-btn${entry.gender === 'L' ? ' active-L' : ''}`;
      btnL.textContent = 'L';
      btnL.title = 'Tandai Laki-laki / Cowo';
      btnL.addEventListener('click', () => {
        state.genderMap[key] = entry.gender === 'L' ? '' : 'L';
        saveGenderMap();
        renderGenderTagger(getParticipantEntries());
      });

      const btnP = document.createElement('button');
      btnP.type = 'button';
      btnP.className = `gender-toggle-btn${entry.gender === 'P' ? ' active-P' : ''}`;
      btnP.textContent = 'P';
      btnP.title = 'Tandai Perempuan / Cewe';
      btnP.addEventListener('click', () => {
        state.genderMap[key] = entry.gender === 'P' ? '' : 'P';
        saveGenderMap();
        renderGenderTagger(getParticipantEntries());
      });

      btnGroup.append(btnL, btnP);
      row.append(nameSpan, btnGroup);
      el.genderTaggerList.appendChild(row);
    });
  }

  function updateParticipantStats() {
    const rawList = parseNames(el.namesInput.value);
    const dupeCount = findDuplicateCount(rawList);
    const entries = getParticipantEntries();

    el.participantCount.textContent = `${entries.length} peserta`;
    el.dupeCount.textContent = String(dupeCount);
    el.btnDedupe.classList.toggle('hidden', dupeCount === 0);

    localStorage.setItem(STORAGE_KEYS.NAMES, el.namesInput.value);
    updateSplitPreview();
    renderGenderTagger(entries);

    if (!state.isSpinning) {
      state.spinItems = entries.map((e) => e.name);
      drawSpinWheel();
      updateSpinUI();
    }
  }

  function updateSplitPreview() {
    if (!el.splitValue || !el.splitPreview) return;
    const total = getActiveParticipants().length;
    const val = Math.max(1, parseInt(el.splitValue.value, 10) || 1);

    if (total < 2) {
      el.splitPreview.textContent = 'Masukkan minimal 2 peserta untuk melihat estimasi pembagian.';
      return;
    }

    let numGroups = state.splitMode === 'by-groups' ? val : Math.ceil(total / val);
    if (numGroups > total) numGroups = total;
    if (numGroups < 1) numGroups = 1;

    const baseSize = Math.floor(total / numGroups);
    const remainder = total % numGroups;

    if (remainder === 0) {
      el.splitPreview.textContent = `Estimasi: ${numGroups} kelompok, masing-masing ${baseSize} anggota.`;
    } else {
      el.splitPreview.textContent = `Estimasi: ${numGroups} kelompok (${remainder} kelompok isi ${baseSize + 1} orang, ${numGroups - remainder} kelompok isi ${baseSize} orang).`;
    }
    updateTopicsStats();
  }

  // --- Core Generation ---
  function distributeParticipants(entries, groupCount, balanceGender) {
    const buckets = Array.from({ length: groupCount }, () => []);
    const hasTaggedGender = entries.some((e) => e.gender === 'L' || e.gender === 'P');

    if (balanceGender && hasTaggedGender) {
      const males = shuffleArray(entries.filter((e) => e.gender === 'L'));
      const females = shuffleArray(entries.filter((e) => e.gender === 'P'));
      const others = shuffleArray(entries.filter((e) => e.gender !== 'L' && e.gender !== 'P'));

      // Continuous round-robin from a random starting group balances both gender ratios and total group sizes
      let cursor = getSecureRandomInt(groupCount);
      for (const bucketList of [males, females, others]) {
        for (const person of bucketList) {
          buckets[cursor].push(person);
          cursor = (cursor + 1) % groupCount;
        }
      }

      // Shuffle member order inside each group so Ketua selection is unbiased across genders
      return buckets.map((b) => shuffleArray(b));
    }

    const shuffled = shuffleArray(entries);
    shuffled.forEach((person, idx) => {
      buckets[idx % groupCount].push(person);
    });
    return buckets;
  }

  function generateGroups() {
    showValidation('');
    const participants = getParticipantEntries();

    if (participants.length < 2) {
      showValidation('Masukkan minimal 2 nama peserta untuk membuat kelompok.');
      el.namesInput.focus();
      return;
    }

    let requestedVal = parseInt(el.splitValue.value, 10);
    if (!Number.isFinite(requestedVal) || requestedVal < 1) {
      requestedVal = 2;
      el.splitValue.value = '2';
    }

    let groupCount = state.splitMode === 'by-groups'
      ? requestedVal
      : Math.ceil(participants.length / requestedVal);

    if (groupCount > participants.length) {
      groupCount = participants.length;
      showToast(`Jumlah kelompok disesuaikan ke ${groupCount} sesuai total peserta.`);
    }

    const namingStyle = el.namingStyle.value;
    const customNames = el.customNamesInput.value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    let shuffledTopics = [];
    if (el.optRandomTopics && el.optRandomTopics.checked) {
      const topics = getTopicList();
      if (topics.length === 0) {
        showValidation('Masukkan minimal 1 tema materi atau nonaktifkan opsi Acak Tema Materi.');
        if (el.topicsInput) el.topicsInput.focus();
        return;
      }
      shuffledTopics = shuffleArray(topics);
    }

    const distributed = distributeParticipants(participants, groupCount, el.optBalanceGender ? el.optBalanceGender.checked : false);

    const groups = Array.from({ length: groupCount }, (_, i) => ({
      id: `grp-${Date.now()}-${i}`,
      name: buildGroupName(i, namingStyle, customNames),
      color: GROUP_COLORS[i % GROUP_COLORS.length],
      topic: shuffledTopics.length > 0 ? shuffledTopics[i % shuffledTopics.length] : '',
      members: distributed[i],
    }));

    state.groups = groups;
    state.hasLeader = el.optLeader.checked;

    saveSettings();
    saveToHistory();
    renderGroups(true);
  }

  function renderGroups(animate = false) {
    if (state.groups.length === 0) {
      el.emptyState.classList.remove('hidden');
      el.resultsView.classList.add('hidden');
      return;
    }

    el.emptyState.classList.add('hidden');
    el.resultsView.classList.remove('hidden');

    const totalMembers = state.groups.reduce((sum, g) => sum + g.members.length, 0);
    const anyGenderTagged = state.groups.some((g) => g.members.some((m) => getMemberGender(m) !== ''));
    const anyTopicAssigned = state.groups.some((g) => Boolean(g.topic));
    el.resultsSummary.textContent = `${totalMembers} peserta terbagi ke dalam ${state.groups.length} kelompok${anyTopicAssigned ? ' • tema materi diacak' : ''}`;

    if (animate) {
      el.groupsGrid.classList.add('shuffling');
      setTimeout(() => {
        el.groupsGrid.classList.remove('shuffling');
      }, 180);
    }

    el.groupsGrid.innerHTML = '';

    state.groups.forEach((group, groupIdx) => {
      const card = document.createElement('article');
      card.className = 'group-card';
      card.dataset.groupIdx = String(groupIdx);
      if (animate) {
        card.style.animationDelay = `${Math.min(groupIdx * 40, 320)}ms`;
      } else {
        card.style.animation = 'none';
      }

      // Drop target handlers
      card.addEventListener('dragover', (e) => {
        e.preventDefault();
        card.classList.add('drag-over');
      });
      card.addEventListener('dragleave', () => {
        card.classList.remove('drag-over');
      });
      card.addEventListener('drop', (e) => {
        e.preventDefault();
        card.classList.remove('drag-over');
        handleDropOnGroup(groupIdx);
      });

      // Card Header
      const header = document.createElement('div');
      header.className = 'group-card-header';

      const nameWrap = document.createElement('div');
      nameWrap.className = 'group-name-wrap';

      const dot = document.createElement('span');
      dot.className = 'group-color-dot';
      dot.style.backgroundColor = group.color;

      const nameInput = document.createElement('input');
      nameInput.type = 'text';
      nameInput.className = 'group-name-input';
      nameInput.value = group.name;
      nameInput.setAttribute('aria-label', `Nama ${group.name}`);
      nameInput.addEventListener('input', (e) => {
        state.groups[groupIdx].name = e.target.value;
      });

      nameWrap.append(dot, nameInput);

      const badge = document.createElement('span');
      badge.className = 'group-size-badge';
      badge.textContent = `${group.members.length} org`;

      header.append(nameWrap, badge);

      // Member List
      const ul = document.createElement('ul');
      ul.className = 'member-list';

      let maleCount = 0;
      let femaleCount = 0;

      group.members.forEach((member, memberIdx) => {
        const memberName = getMemberName(member);
        const memberGender = getMemberGender(member);
        if (memberGender === 'L') maleCount++;
        else if (memberGender === 'P') femaleCount++;

        const li = document.createElement('li');
        li.className = 'member-item';
        li.draggable = true;

        li.addEventListener('dragstart', () => {
          state.dragPayload = { fromGroupIdx: groupIdx, memberIdx };
          li.classList.add('dragging');
        });
        li.addEventListener('dragend', () => {
          li.classList.remove('dragging');
          state.dragPayload = null;
          document.querySelectorAll('.group-card.drag-over').forEach((c) => c.classList.remove('drag-over'));
        });

        const left = document.createElement('div');
        left.className = 'member-left';

        const num = document.createElement('span');
        num.className = 'member-index';
        num.textContent = String(memberIdx + 1);

        const text = document.createElement('span');
        text.className = 'member-name';
        text.textContent = memberName;

        left.append(num, text);
        li.appendChild(left);

        const badgesWrap = document.createElement('div');
        badgesWrap.className = 'member-badges';

        if (memberGender) {
          const gBadge = document.createElement('span');
          gBadge.className = `gender-badge gender-badge-${memberGender}`;
          gBadge.textContent = memberGender;
          gBadge.title = memberGender === 'L' ? 'Laki-laki / Cowo' : 'Perempuan / Cewe';
          badgesWrap.appendChild(gBadge);
        }

        if (state.hasLeader && memberIdx === 0) {
          const leader = document.createElement('span');
          leader.className = 'leader-badge';
          leader.textContent = 'Ketua';
          badgesWrap.appendChild(leader);
        }

        if (badgesWrap.childNodes.length > 0) {
          li.appendChild(badgesWrap);
        }

        ul.appendChild(li);
      });

      card.append(header);

      if (group.topic) {
        const topicBar = document.createElement('div');
        topicBar.className = 'group-topic-bar';

        const topicLabel = document.createElement('span');
        topicLabel.className = 'group-topic-label';
        topicLabel.textContent = 'Tema';

        const topicText = document.createElement('span');
        topicText.className = 'group-topic-text';
        topicText.textContent = group.topic;

        topicBar.append(topicLabel, topicText);
        card.append(topicBar);
      }

      card.append(ul);

      if (anyGenderTagged) {
        const footer = document.createElement('div');
        footer.className = 'group-card-footer';
        footer.textContent = `Cowo (L): ${maleCount} • Cewe (P): ${femaleCount}`;
        card.appendChild(footer);
      }

      el.groupsGrid.appendChild(card);
    });
  }

  function handleDropOnGroup(targetGroupIdx) {
    if (!state.dragPayload) return;
    const { fromGroupIdx, memberIdx } = state.dragPayload;
    if (fromGroupIdx === targetGroupIdx) return;

    const sourceGroup = state.groups[fromGroupIdx];
    const targetGroup = state.groups[targetGroupIdx];
    if (!sourceGroup || !targetGroup) return;

    const [moved] = sourceGroup.members.splice(memberIdx, 1);
    if (moved !== undefined) {
      targetGroup.members.push(moved);
      renderGroups(false);
      showToast(`${getMemberName(moved)} dipindahkan ke ${targetGroup.name}`);
    }
  }

  // --- History ---
  function saveToHistory() {
    const entry = {
      id: Date.now(),
      title: el.sessionTitleInput.value.trim() || 'Hasil Pembagian Kelompok',
      createdAt: new Date().toISOString(),
      hasLeader: state.hasLeader,
      groups: state.groups.map((g) => ({
        id: g.id,
        name: g.name,
        color: g.color,
        topic: g.topic || '',
        members: g.members.map((m) => (typeof m === 'string' ? m : { ...m })),
      })),
    };

    state.history.unshift(entry);
    if (state.history.length > 15) {
      state.history = state.history.slice(0, 15);
    }

    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(state.history));
    updateHistoryBadge();
  }

  function updateHistoryBadge() {
    const count = state.history.length;
    el.historyBadge.textContent = String(count);
    el.historyBadge.classList.toggle('hidden', count === 0);
  }

  function renderHistoryList() {
    el.historyList.innerHTML = '';

    if (state.history.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'history-empty';
      empty.textContent = 'Belum ada riwayat pengacakan tersimpan.';
      el.historyList.appendChild(empty);
      return;
    }

    state.history.forEach((entry) => {
      const total = entry.groups.reduce((s, g) => s + g.members.length, 0);
      const item = document.createElement('div');
      item.className = 'history-item';

      const top = document.createElement('div');
      top.className = 'history-item-top';

      const title = document.createElement('span');
      title.className = 'history-item-title';
      title.textContent = entry.title;

      const time = document.createElement('span');
      time.className = 'history-item-time';
      time.textContent = formatTimestamp(entry.createdAt);

      top.append(title, time);

      const meta = document.createElement('div');
      meta.className = 'history-item-meta';
      const hasTopic = entry.groups.some((g) => Boolean(g.topic));
      meta.textContent = `${total} peserta • ${entry.groups.length} kelompok${hasTopic ? ' • tema materi' : ''}`;

      const restoreBtn = document.createElement('button');
      restoreBtn.type = 'button';
      restoreBtn.className = 'btn btn-secondary btn-sm';
      restoreBtn.textContent = 'Muat Ulang Hasil Ini';
      restoreBtn.addEventListener('click', () => {
        state.groups = entry.groups.map((g) => ({
          ...g,
          members: [...g.members],
        }));
        state.hasLeader = Boolean(entry.hasLeader);
        el.sessionTitleInput.value = entry.title;
        setAppMode('groups');
        renderGroups(true);
        closeHistoryModal();
        showToast('Riwayat pembagian dimuat kembali.');
      });

      item.append(top, meta, restoreBtn);
      el.historyList.appendChild(item);
    });
  }

  function openHistoryModal() {
    renderHistoryList();
    el.historyModal.classList.remove('hidden');
  }

  function closeHistoryModal() {
    el.historyModal.classList.add('hidden');
  }

  // --- Exports ---
  async function copyResultsText() {
    if (state.groups.length === 0) return;

    const title = el.sessionTitleInput.value.trim() || 'Hasil Pembagian Kelompok';
    const lines = [`*${title}*`, ''];

    state.groups.forEach((group) => {
      const name = group.name.trim() || 'Kelompok';
      lines.push(`*${name}* (${group.members.length} orang)`);
      if (group.topic) {
        lines.push(`Tema Materi: ${group.topic}`);
      }
      group.members.forEach((m, idx) => {
        const memberName = getMemberName(m);
        const g = getMemberGender(m);
        const gTag = g ? ` [${g}]` : '';
        const suffix = state.hasLeader && idx === 0 ? ' (Ketua)' : '';
        lines.push(`${idx + 1}. ${memberName}${gTag}${suffix}`);
      });
      lines.push('');
    });

    const formatted = lines.join('\n').trim();

    try {
      await navigator.clipboard.writeText(formatted);
      showToast('Hasil disalin! Siap ditempel ke WhatsApp atau chat.');
    } catch {
      const temp = document.createElement('textarea');
      temp.value = formatted;
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      document.body.removeChild(temp);
      showToast('Hasil disalin ke clipboard.');
    }
  }

  function escapeCsvCell(value) {
    const str = String(value ?? '');
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  function downloadCsv() {
    if (state.groups.length === 0) return;

    const hasGender = state.groups.some((g) => g.members.some((m) => getMemberGender(m) !== ''));
    const hasTopic = state.groups.some((g) => Boolean(g.topic));
    const headerRow = ['Kelompok'];
    if (hasTopic) headerRow.push('Tema Materi');
    headerRow.push('No', 'Nama Peserta');
    if (hasGender) headerRow.push('Gender');
    headerRow.push('Peran');
    const rows = [headerRow];

    state.groups.forEach((group) => {
      group.members.forEach((member, idx) => {
        const role = state.hasLeader && idx === 0 ? 'Ketua' : 'Anggota';
        const memberName = getMemberName(member);
        const memberGender = getMemberGender(member);
        const row = [group.name];
        if (hasTopic) row.push(group.topic || '-');
        row.push(idx + 1, memberName);
        if (hasGender) row.push(memberGender || '-');
        row.push(role);
        rows.push(row);
      });
    });

    const csvContent = '\uFEFF' + rows.map((r) => r.map(escapeCsvCell).join(',')).join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    const slug = (el.sessionTitleInput.value.trim() || 'kelompok-acak')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    link.href = url;
    link.download = `${slug || 'kelompok-acak'}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast('File CSV berhasil diunduh.');
  }

  // --- Spin Wheel ---
  function setAppMode(mode) {
    state.appMode = mode;
    el.modeTabs.forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.appMode === mode);
    });

    const isSpin = mode === 'spin';
    if (el.groupConfigCard) el.groupConfigCard.classList.toggle('hidden', isSpin);
    if (el.groupResultsPanel) el.groupResultsPanel.classList.toggle('hidden', isSpin);
    if (el.spinConfigCard) el.spinConfigCard.classList.toggle('hidden', !isSpin);
    if (el.spinPanel) el.spinPanel.classList.toggle('hidden', !isSpin);
    if (el.namesInput) el.namesInput.placeholder = isSpin ? NAMES_PLACEHOLDERS.spin : NAMES_PLACEHOLDERS.groups;
    renderGenderTagger(getParticipantEntries());

    if (isSpin) {
      drawSpinWheel();
      updateSpinUI();
    }
  }

  function setSpinMode(mode) {
    state.spinMode = mode;
    el.spinModeButtons.forEach((btn) => {
      const active = btn.dataset.spinMode === mode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    const isGroupMode = mode === 'assign-groups';
    el.spinGroupCountWrap.classList.toggle('hidden', !isGroupMode);
    if (isGroupMode && state.spinGroups.length === 0) {
      initSpinGroups();
    }
    updateSpinUI();
  }

  function initSpinGroups() {
    const count = Math.max(2, Math.min(20, parseInt(el.spinGroupCount.value, 10) || 4));
    el.spinGroupCount.value = String(count);
    state.spinGroups = Array.from({ length: count }, (_, i) => ({
      name: `Kelompok ${i + 1}`,
      color: GROUP_COLORS[i % GROUP_COLORS.length],
      members: [],
    }));
    state.spinTurnIndex = 0;
  }

  function resetSpinWheel(showMessage = true) {
    if (state.isSpinning) return;
    state.spinItems = getActiveParticipants();
    state.spinPicked = [];
    state.lastWinnerName = null;
    initSpinGroups();
    el.spinWinnerCard.classList.add('hidden');
    drawSpinWheel();
    updateSpinUI();
    if (showMessage) {
      showToast('Roda putar direset ke daftar peserta awal.');
    }
  }

  function ensureAudioContext() {
    if (!el.optSpinSound.checked) return null;
    try {
      if (!state.audioCtx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) state.audioCtx = new AudioCtx();
      }
      if (state.audioCtx && state.audioCtx.state === 'suspended') {
        state.audioCtx.resume();
      }
      return state.audioCtx;
    } catch {
      return null;
    }
  }

  function playTickSound() {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(660, ctx.currentTime);
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.03);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.032);
    } catch {
      // Ignore audio errors
    }
  }

  function playWinSound() {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    try {
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, idx) => {
        const start = ctx.currentTime + idx * 0.09;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.08, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.23);
      });
    } catch {
      // Ignore audio errors
    }
  }

  function getSpinIndexAtPointer(rotation, count) {
    if (count <= 0) return -1;
    const sliceAngle = (2 * Math.PI) / count;
    const rel = ((-Math.PI / 2 - rotation) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
    return Math.floor(rel / sliceAngle) % count;
  }

  function drawSpinWheel() {
    const canvas = el.spinCanvas;
    if (!canvas || !canvas.getContext) return;

    const size = 460;
    const dpr = window.devicePixelRatio || 1;
    if (canvas.width !== size * dpr || canvas.height !== size * dpr) {
      canvas.width = size * dpr;
      canvas.height = size * dpr;
    }

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    const cx = size / 2;
    const cy = size / 2;
    const radius = size / 2 - 10;
    const items = state.spinItems;

    if (items.length === 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
      ctx.fillStyle = '#e2e8f0';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#cbd5e1';
      ctx.stroke();

      ctx.fillStyle = '#64748b';
      ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Daftar peserta kosong', cx, cy - 64);
      return;
    }

    const sliceAngle = (2 * Math.PI) / items.length;
    const fontSize = items.length > 24 ? 10 : items.length > 14 ? 12 : 14;

    items.forEach((label, i) => {
      const startAngle = state.spinRotation + i * sliceAngle;
      const endAngle = startAngle + sliceAngle;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = GROUP_COLORS[i % GROUP_COLORS.length];
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.stroke();

      // Draw label radially
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(startAngle + sliceAngle / 2);
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", sans-serif`;

      const maxChars = items.length > 20 ? 11 : 16;
      const text = label.length > maxChars ? `${label.slice(0, maxChars - 1)}…` : label;
      ctx.fillText(text, radius - 18, 0);
      ctx.restore();
    });

    // Outer ring
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.stroke();
  }

  function startSpin() {
    if (state.isSpinning) return;

    if (state.spinItems.length === 0) {
      showToast('Tidak ada peserta tersisa di roda. Klik Reset Roda.');
      return;
    }

    if (state.spinItems.length === 1) {
      const onlyWinner = state.spinItems[0];
      completeSpin(onlyWinner, 0);
      return;
    }

    state.isSpinning = true;
    el.btnSpinMain.disabled = true;
    el.btnSpinCenter.disabled = true;
    el.spinWinnerCard.classList.add('hidden');
    ensureAudioContext();

    const count = state.spinItems.length;
    const sliceAngle = (2 * Math.PI) / count;
    const chosenIdx = getSecureRandomInt(count);

    // Aim safely inside chosen slice (avoiding slice boundaries)
    const jitter = ((getSecureRandomInt(640) - 320) / 1000) * sliceAngle;
    const localAngle = (chosenIdx + 0.5) * sliceAngle + jitter;
    const targetMod = ((-Math.PI / 2 - localAngle) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
    const currentMod = ((state.spinRotation % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    const deltaMod = (targetMod - currentMod + 2 * Math.PI) % (2 * Math.PI);

    const extraTurns = 5 + getSecureRandomInt(3);
    const startRotation = state.spinRotation;
    const totalDelta = extraTurns * 2 * Math.PI + deltaMod;
    const duration = 3800;
    const startTime = performance.now();
    let lastTickSlice = getSpinIndexAtPointer(startRotation, count);

    function frame(now) {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Ease out quartic for smooth deceleration
      const eased = 1 - Math.pow(1 - t, 4);
      state.spinRotation = startRotation + totalDelta * eased;

      const currentSlice = getSpinIndexAtPointer(state.spinRotation, count);
      if (currentSlice !== lastTickSlice) {
        lastTickSlice = currentSlice;
        playTickSound();
      }

      drawSpinWheel();

      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        state.isSpinning = false;
        el.btnSpinMain.disabled = false;
        el.btnSpinCenter.disabled = false;
        const finalIdx = getSpinIndexAtPointer(state.spinRotation, count);
        const winner = state.spinItems[finalIdx];
        completeSpin(winner, finalIdx);
      }
    }

    requestAnimationFrame(frame);
  }

  function completeSpin(winnerName, winnerIdx) {
    playWinSound();
    state.lastWinnerName = winnerName;
    el.spinWinnerName.textContent = winnerName;
    el.spinWinnerCard.classList.remove('hidden');

    if (state.spinMode === 'assign-groups') {
      if (state.spinGroups.length === 0) initSpinGroups();
      const targetGroup = state.spinGroups[state.spinTurnIndex % state.spinGroups.length];
      targetGroup.members.push(winnerName);
      state.spinTurnIndex = (state.spinTurnIndex + 1) % state.spinGroups.length;

      el.spinWinnerGroup.textContent = `Masuk ke ${targetGroup.name}`;
      el.spinWinnerGroup.classList.remove('hidden');
    } else {
      state.spinPicked.push(winnerName);
      el.spinWinnerGroup.classList.add('hidden');
    }

    const autoRemove = el.optSpinRemove.checked;
    if (autoRemove && winnerIdx >= 0 && winnerIdx < state.spinItems.length) {
      state.spinItems.splice(winnerIdx, 1);
      el.btnWinnerRemove.classList.add('hidden');
    } else {
      el.btnWinnerRemove.classList.toggle('hidden', state.spinItems.length === 0);
    }

    drawSpinWheel();
    updateSpinUI();
  }

  function updateSpinUI() {
    const remaining = state.spinItems.length;
    el.spinRemainingLabel.textContent = `${remaining} peserta tersisa di roda`;

    const isGroupMode = state.spinMode === 'assign-groups';
    if (isGroupMode && state.spinGroups.length > 0) {
      const nextGroup = state.spinGroups[state.spinTurnIndex % state.spinGroups.length];
      el.spinNextTargetBadge.textContent = `Giliran: ${nextGroup.name}`;
      el.spinNextTargetBadge.classList.remove('hidden');
      el.spinResultsTitle.textContent = 'Kelompok Hasil Spin';
      el.spinResultsDesc.textContent = 'Setiap nama yang terpilih otomatis masuk ke kelompok secara bergilir.';
    } else {
      el.spinNextTargetBadge.classList.add('hidden');
      el.spinResultsTitle.textContent = 'Daftar Nama Terpilih';
      el.spinResultsDesc.textContent = 'Hasil putaran tercatat di sini secara berurutan.';
    }

    if (isGroupMode) {
      const totalAssigned = state.spinGroups.reduce((s, g) => s + g.members.length, 0);
      el.spinPickedEmpty.classList.toggle('hidden', totalAssigned > 0);
      el.spinPickedList.classList.add('hidden');
      el.spinGroupsGrid.classList.toggle('hidden', totalAssigned === 0);
      renderSpinGroupsGrid();
    } else {
      el.spinGroupsGrid.classList.add('hidden');
      el.spinPickedEmpty.classList.toggle('hidden', state.spinPicked.length > 0);
      el.spinPickedList.classList.toggle('hidden', state.spinPicked.length === 0);
      renderSpinPickedList();
    }
  }

  function renderSpinPickedList() {
    el.spinPickedList.innerHTML = '';
    state.spinPicked.forEach((name, idx) => {
      const li = document.createElement('li');
      li.className = 'spin-picked-item';

      const num = document.createElement('span');
      num.className = 'spin-picked-num';
      num.textContent = String(idx + 1);

      const text = document.createElement('span');
      text.textContent = name;

      li.append(num, text);
      el.spinPickedList.appendChild(li);
    });
  }

  function renderSpinGroupsGrid() {
    el.spinGroupsGrid.innerHTML = '';
    state.spinGroups.forEach((group) => {
      const card = document.createElement('article');
      card.className = 'group-card';
      card.style.animation = 'none';

      const header = document.createElement('div');
      header.className = 'group-card-header';

      const wrap = document.createElement('div');
      wrap.className = 'group-name-wrap';

      const dot = document.createElement('span');
      dot.className = 'group-color-dot';
      dot.style.backgroundColor = group.color;

      const title = document.createElement('strong');
      title.style.fontSize = '0.94rem';
      title.textContent = group.name;

      wrap.append(dot, title);

      const badge = document.createElement('span');
      badge.className = 'group-size-badge';
      badge.textContent = `${group.members.length} org`;

      header.append(wrap, badge);

      const ul = document.createElement('ul');
      ul.className = 'member-list';

      group.members.forEach((member, idx) => {
        const li = document.createElement('li');
        li.className = 'member-item';
        li.style.cursor = 'default';

        const left = document.createElement('div');
        left.className = 'member-left';

        const num = document.createElement('span');
        num.className = 'member-index';
        num.textContent = String(idx + 1);

        const text = document.createElement('span');
        text.className = 'member-name';
        text.textContent = member;

        left.append(num, text);
        li.appendChild(left);
        ul.appendChild(li);
      });

      card.append(header);

      if (group.topic) {
        const topicBar = document.createElement('div');
        topicBar.className = 'group-topic-bar';

        const topicLabel = document.createElement('span');
        topicLabel.className = 'group-topic-label';
        topicLabel.textContent = 'Tema';

        const topicText = document.createElement('span');
        topicText.className = 'group-topic-text';
        topicText.textContent = group.topic;

        topicBar.append(topicLabel, topicText);
        card.append(topicBar);
      }

      card.append(ul);
      el.spinGroupsGrid.appendChild(card);
    });
  }

  async function copySpinResults() {
    let lines = [];
    if (state.spinMode === 'assign-groups') {
      const total = state.spinGroups.reduce((s, g) => s + g.members.length, 0);
      if (total === 0) return;
      lines.push('*Hasil Spin Kelompok*', '');
      state.spinGroups.forEach((g) => {
        lines.push(`*${g.name}* (${g.members.length} orang)`);
        g.members.forEach((m, idx) => lines.push(`${idx + 1}. ${m}`));
        lines.push('');
      });
    } else {
      if (state.spinPicked.length === 0) return;
      lines.push('*Hasil Roda Putar (Spin)*', '');
      state.spinPicked.forEach((m, idx) => lines.push(`${idx + 1}. ${m}`));
    }

    const formatted = lines.join('\n').trim();
    try {
      await navigator.clipboard.writeText(formatted);
      showToast('Hasil spin disalin ke clipboard.');
    } catch {
      showToast('Gagal menyalin hasil spin.');
    }
  }

  // --- Event Bindings ---
  function bindEvents() {
    el.namesInput.addEventListener('input', updateParticipantStats);
    if (el.optDedupe) {
      el.optDedupe.addEventListener('change', () => {
        updateParticipantStats();
        saveSettings();
      });
    }
    if (el.optBalanceGender) {
      el.optBalanceGender.addEventListener('change', () => {
        renderGenderTagger(getParticipantEntries());
        saveSettings();
      });
    }
    if (el.optLeader) {
      el.optLeader.addEventListener('change', saveSettings);
    }
    if (el.optRandomTopics) {
      el.optRandomTopics.addEventListener('change', () => {
        toggleTopicsField();
        saveSettings();
      });
    }
    if (el.topicsInput) {
      el.topicsInput.addEventListener('input', () => {
        updateTopicsStats();
        saveSettings();
      });
    }
    if (el.btnSampleTopics) {
      el.btnSampleTopics.addEventListener('click', () => {
        if (!el.topicsInput) return;
        el.topicsInput.value = SAMPLE_TOPICS.join('\n');
        updateTopicsStats();
        saveSettings();
        showValidation('');
        showToast('6 contoh tema materi dimasukkan.');
      });
    }

    el.btnSample.addEventListener('click', () => {
      Object.entries(SAMPLE_GENDERS).forEach(([k, v]) => {
        if (!state.genderMap[k]) state.genderMap[k] = v;
      });
      saveGenderMap();
      el.namesInput.value = SAMPLE_NAMES.join('\n');
      updateParticipantStats();
      showValidation('');
      showToast(state.appMode === 'spin'
        ? '12 nama contoh dimasukkan.'
        : '12 nama contoh (6 L, 6 P) dimasukkan.');
    });

    if (el.btnEmptySample) {
      el.btnEmptySample.addEventListener('click', () => {
        Object.entries(SAMPLE_GENDERS).forEach(([k, v]) => {
          if (!state.genderMap[k]) state.genderMap[k] = v;
        });
        saveGenderMap();
        el.namesInput.value = SAMPLE_NAMES.join('\n');
        updateParticipantStats();
        if (el.splitValue) el.splitValue.value = '4';
        setSplitMode('by-groups');
        generateGroups();
      });
    }

    el.btnClear.addEventListener('click', () => {
      el.namesInput.value = '';
      updateParticipantStats();
      showValidation('');
      el.namesInput.focus();
    });

    el.btnDedupe.addEventListener('click', () => {
      const unique = deduplicateNames(parseNames(el.namesInput.value));
      el.namesInput.value = unique.join('\n');
      updateParticipantStats();
      showToast('Nama duplikat berhasil dibersihkan.');
    });

    el.fileImport.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = () => {
        const text = String(reader.result || '');
        const imported = parseNames(text);
        if (imported.length === 0) {
          showToast('File tidak berisi daftar nama yang valid.');
          return;
        }
        el.namesInput.value = imported.join('\n');
        updateParticipantStats();
        showToast(`${imported.length} nama berhasil diimpor dari ${file.name}.`);
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    el.segButtons.forEach((btn) => {
      btn.addEventListener('click', () => setSplitMode(btn.dataset.mode));
    });

    if (el.btnDec && el.splitValue) {
      el.btnDec.addEventListener('click', () => {
        const current = parseInt(el.splitValue.value, 10) || 1;
        el.splitValue.value = String(Math.max(1, current - 1));
        updateSplitPreview();
        saveSettings();
      });
    }

    if (el.btnInc && el.splitValue) {
      el.btnInc.addEventListener('click', () => {
        const current = parseInt(el.splitValue.value, 10) || 1;
        el.splitValue.value = String(Math.min(100, current + 1));
        updateSplitPreview();
        saveSettings();
      });
    }

    if (el.splitValue) {
      el.splitValue.addEventListener('input', () => {
        updateSplitPreview();
        saveSettings();
      });
    }

    if (el.namingStyle) {
      el.namingStyle.addEventListener('change', () => {
        toggleCustomNamesField();
        saveSettings();
      });
    }

    if (el.customNamesInput) {
      el.customNamesInput.addEventListener('input', saveSettings);
    }

    if (el.btnGenerate) el.btnGenerate.addEventListener('click', generateGroups);
    if (el.btnReshuffle) el.btnReshuffle.addEventListener('click', generateGroups);
    if (el.btnCopy) el.btnCopy.addEventListener('click', copyResultsText);
    if (el.btnCsv) el.btnCsv.addEventListener('click', downloadCsv);
    if (el.btnPrint) el.btnPrint.addEventListener('click', () => window.print());

    el.btnTheme.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      const next = current === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem(STORAGE_KEYS.THEME, next);
    });

    el.btnHistory.addEventListener('click', openHistoryModal);
    el.btnCloseHistory.addEventListener('click', closeHistoryModal);
    el.historyModal.addEventListener('click', (e) => {
      if (e.target === el.historyModal) closeHistoryModal();
    });
    el.btnClearHistory.addEventListener('click', () => {
      state.history = [];
      localStorage.removeItem(STORAGE_KEYS.HISTORY);
      updateHistoryBadge();
      renderHistoryList();
      showToast('Semua riwayat pengacakan dihapus.');
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !el.historyModal.classList.contains('hidden')) {
        closeHistoryModal();
      }
    });

    // Mode Navigation & Spin Events
    el.modeTabs.forEach((tab) => {
      tab.addEventListener('click', () => setAppMode(tab.dataset.appMode));
    });

    el.spinModeButtons.forEach((btn) => {
      btn.addEventListener('click', () => setSpinMode(btn.dataset.spinMode));
    });

    el.btnSpinGrpDec.addEventListener('click', () => {
      if (state.isSpinning) return;
      const cur = parseInt(el.spinGroupCount.value, 10) || 4;
      el.spinGroupCount.value = String(Math.max(2, cur - 1));
      initSpinGroups();
      updateSpinUI();
    });

    el.btnSpinGrpInc.addEventListener('click', () => {
      if (state.isSpinning) return;
      const cur = parseInt(el.spinGroupCount.value, 10) || 4;
      el.spinGroupCount.value = String(Math.min(20, cur + 1));
      initSpinGroups();
      updateSpinUI();
    });

    el.spinGroupCount.addEventListener('change', () => {
      if (state.isSpinning) return;
      initSpinGroups();
      updateSpinUI();
    });

    el.btnSpinMain.addEventListener('click', startSpin);
    el.btnSpinCenter.addEventListener('click', startSpin);
    el.btnWinnerSpinAgain.addEventListener('click', startSpin);

    el.btnWinnerRemove.addEventListener('click', () => {
      if (!state.lastWinnerName) return;
      const idx = state.spinItems.indexOf(state.lastWinnerName);
      if (idx !== -1) {
        state.spinItems.splice(idx, 1);
        drawSpinWheel();
        updateSpinUI();
        el.btnWinnerRemove.classList.add('hidden');
        showToast(`${state.lastWinnerName} dikeluarkan dari roda.`);
      }
    });

    el.btnSpinShuffle.addEventListener('click', () => {
      if (state.isSpinning || state.spinItems.length < 2) return;
      state.spinItems = shuffleArray(state.spinItems);
      drawSpinWheel();
      showToast('Urutan nama di roda diacak.');
    });

    el.btnSpinReset.addEventListener('click', () => resetSpinWheel(true));

    el.btnSpinClearResults.addEventListener('click', () => {
      if (state.isSpinning) return;
      state.spinPicked = [];
      initSpinGroups();
      el.spinWinnerCard.classList.add('hidden');
      updateSpinUI();
      showToast('Hasil spin dibersihkan.');
    });

    el.btnSpinCopy.addEventListener('click', copySpinResults);
  }

  // =========================================================
  // App Usage Reviews (Display at bottom + Send to Developer)
  // =========================================================
  const REVIEWS_STORAGE_KEY = 'acakKelompok_reviews_v1';
  // Isi endpoint Formspree / webhook / API Anda di sini agar ulasan otomatis terkirim ke developer.
  // Contoh: 'https://formspree.io/f/xxxxxxx'
  const DEVELOPER_REVIEW_ENDPOINT = 'https://script.google.com/macros/s/AKfycbymgz6AlBwS30iB-yyGOKY1NKCq1ul9xUM2I_P_CVme75WiyVM9jqrTZjZ50XlZyT62/exec';
  // Email developer fallback jika endpoint belum diisi (kosongkan jika tidak ingin membuka aplikasi email).
  const DEVELOPER_EMAIL = '';

  function initReviews() {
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

    if (!form || !listEl || !starsContainer) return;

    let selectedRating = 5;

    function loadReviews() {
      try {
        const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }

    function saveReviews(reviews) {
      try {
        localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(reviews));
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

    function renderReviews() {
      const reviews = loadReviews();
      listEl.innerHTML = '';

      if (reviews.length === 0) {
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
        text.textContent = item.comment;

        const date = document.createElement('span');
        date.className = 'review-date';
        date.textContent = item.dateLabel || '';

        card.appendChild(top);
        card.appendChild(text);
        card.appendChild(date);
        listEl.appendChild(card);
      });
    }

    async function sendToDeveloper(review) {
      if (DEVELOPER_REVIEW_ENDPOINT) {
        try {
          const isAppsScript = DEVELOPER_REVIEW_ENDPOINT.includes('script.google.com');
          await fetch(DEVELOPER_REVIEW_ENDPOINT, {
            method: 'POST',
            headers: {
              'Content-Type': isAppsScript ? 'text/plain;charset=utf-8' : 'application/json',
              Accept: 'application/json'
            },
            body: JSON.stringify({
              app: 'AcakKelompok',
              name: review.name,
              rating: review.rating,
              comment: review.comment,
              createdAt: review.createdAt
            })
          });
          return true;
        } catch {
          return false;
        }
      }

      if (DEVELOPER_EMAIL) {
        const subject = encodeURIComponent(`[AcakKelompok] Ulasan Baru (${review.rating}/5)`);
        const body = encodeURIComponent(
          `Nama: ${review.name}\nRating: ${review.rating}/5\nUlasan:\n${review.comment}\n\nWaktu: ${review.dateLabel}`
        );
        window.open(`mailto:${DEVELOPER_EMAIL}?subject=${subject}&body=${body}`, '_blank');
      }
      return true;
    }

    toggleBtn.addEventListener('click', () => {
      const isHidden = form.classList.toggle('hidden');
      if (!isHidden) {
        commentInput.focus();
      }
    });

    cancelBtn.addEventListener('click', () => {
      form.classList.add('hidden');
    });

    starsContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('.star-btn');
      if (!btn) return;
      updateStarButtons(Number(btn.dataset.rating) || 5);
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const comment = commentInput.value.trim();
      if (!comment) {
        showToast('Mohon isi ulasan terlebih dahulu.');
        commentInput.focus();
        return;
      }

      const now = new Date();
      const newReview = {
        id: Date.now(),
        name: nameInput.value.trim() || 'Pengguna',
        rating: selectedRating,
        comment,
        createdAt: now.toISOString(),
        dateLabel: now.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
      };

      const reviews = loadReviews();
      reviews.unshift(newReview);
      saveReviews(reviews.slice(0, 50));
      renderReviews();

      form.reset();
      updateStarButtons(5);
      form.classList.add('hidden');

      await sendToDeveloper(newReview);
      showToast('Terima kasih! Ulasan Anda telah ditampilkan dan dikirim ke developer.');
    });

    updateStarButtons(5);
    renderReviews();
  }

  function initPresets() {
    const presetSelect = document.getElementById('preset-select');
    const btnSave = document.getElementById('btn-save-preset');
    const btnDelete = document.getElementById('btn-delete-preset');
    if (!presetSelect || !btnSave || !btnDelete || !el.namesInput) return;

    const PRESET_KEY = 'acak_kelompok_presets_v1';
    const loadPresets = () => {
      try {
        return JSON.parse(localStorage.getItem(PRESET_KEY) || '{}');
      } catch {
        return {};
      }
    };
    const savePresets = (data) => localStorage.setItem(PRESET_KEY, JSON.stringify(data));

    const renderOptions = (selectedName = '') => {
      const presets = loadPresets();
      presetSelect.innerHTML = '<option value="">-- Pilih Preset Tersimpan --</option>';
      Object.keys(presets).sort().forEach((name) => {
        const opt = document.createElement('option');
        opt.value = name;
        opt.textContent = name;
        if (name === selectedName) opt.selected = true;
        presetSelect.appendChild(opt);
      });
      btnDelete.classList.toggle('hidden', !presetSelect.value);
    };

    presetSelect.addEventListener('change', () => {
      const name = presetSelect.value;
      btnDelete.classList.toggle('hidden', !name);
      if (!name) return;
      const presets = loadPresets();
      if (typeof presets[name] === 'string') {
        el.namesInput.value = presets[name];
        el.namesInput.dispatchEvent(new Event('input', { bubbles: true }));
        showToast(`Preset "${name}" dimuat`);
      }
    });

    btnSave.addEventListener('click', () => {
      const content = el.namesInput.value.trim();
      if (!content) {
        showToast('Masukkan daftar nama terlebih dahulu sebelum menyimpan preset.');
        return;
      }
      const name = window.prompt('Masukkan nama preset (misal: Kelas 10A, Tim Proyek):');
      if (!name || !name.trim()) return;
      const cleanName = name.trim();
      const presets = loadPresets();
      presets[cleanName] = content;
      savePresets(presets);
      renderOptions(cleanName);
      showToast(`Preset "${cleanName}" disimpan`);
    });

    btnDelete.addEventListener('click', () => {
      const name = presetSelect.value;
      if (!name) return;
      if (!window.confirm(`Hapus preset "${name}"?`)) return;
      const presets = loadPresets();
      delete presets[name];
      savePresets(presets);
      renderOptions();
      showToast(`Preset "${name}" dihapus`);
    });

    renderOptions();
  }

  function initPresentationMode() {
    const btn = document.getElementById('btn-presentation-mode');
    if (!btn) return;

    const updateState = () => {
      const isFs = Boolean(document.fullscreenElement);
      document.body.classList.toggle('presentation-mode', isFs);
      const label = btn.querySelector('span');
      if (label) label.textContent = isFs ? 'Keluar Presentasi' : 'Mode Presentasi';
    };

    btn.addEventListener('click', async () => {
      try {
        if (!document.fullscreenElement) {
          await document.documentElement.requestFullscreen();
        } else {
          await document.exitFullscreen();
        }
      } catch {
        // Fallback jika fullscreen diblokir browser
        document.body.classList.toggle('presentation-mode');
      }
    });

    document.addEventListener('fullscreenchange', updateState);
  }

  // Initialize
  loadPersistedState();
  bindEvents();
  if (window.location.hash === '#spin' || window.location.pathname.toLowerCase().includes('spin.html')) {
    setAppMode('spin');
  }
  initPresets();
  initPresentationMode();
  initReviews();
})();
