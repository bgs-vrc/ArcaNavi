const SHORTCUT_KEYS = [
  'prevKey', 'nextKey', 'prevPageKey', 'nextPageKey', 'scrollTopKey',
  'writeKey', 'commentKey',
  'likeKey', 'dislikeKey', 'bestKey'
];

function updateShortcutRowState(key, isEnabled) {
  const row = document.querySelector(`.shortcut-row[data-shortcut="${key}"]`);
  if (row) {
    row.classList.toggle('disabled', !isEnabled);
  }
  const hint = document.querySelector(`.alt-hint[data-shortcut-hint="${key}"]`);
  if (hint) {
    hint.classList.toggle('disabled', !isEnabled);
  }
}

function updateMasterState(isEnabled) {
  const content = document.querySelector('.content');
  if (content) {
    content.classList.toggle('all-disabled', !isEnabled);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const storageKeys = [
    ...SHORTCUT_KEYS,
    ...SHORTCUT_KEYS.map((key) => `${key}Enabled`),
    'enabled'
  ];

  chrome.storage.sync.get(storageKeys, (data) => {
    SHORTCUT_KEYS.forEach((key) => {
      const input = document.getElementById(`${key}Input`);
      if (input) input.value = data[key] || getDefaultKey(key);

      const isKeyEnabled = data[`${key}Enabled`] !== false; // 기본값 true
      const keyToggle = document.getElementById(`${key}Toggle`);
      if (keyToggle) {
        keyToggle.checked = isKeyEnabled;
      }
      updateShortcutRowState(key, isKeyEnabled);
    });

    // 전체 토글 상태 로드
    const toggle = document.getElementById('enabledToggle');
    const isMasterEnabled = data.enabled !== false; // 기본값은 true
    if (toggle) {
      toggle.checked = isMasterEnabled;
    }
    updateMasterState(isMasterEnabled);
  });

  // 전체 토글 상태 변경 시 자동 저장
  const masterToggle = document.getElementById('enabledToggle');
  if (masterToggle) {
    masterToggle.addEventListener('change', (e) => {
      const checked = e.target.checked;
      chrome.storage.sync.set({ enabled: checked });
      updateMasterState(checked);
    });
  }

  // 개별 단축키 토글 상태 변경 시 자동 저장
  SHORTCUT_KEYS.forEach((key) => {
    const keyToggle = document.getElementById(`${key}Toggle`);
    if (keyToggle) {
      keyToggle.addEventListener('change', (e) => {
        const checked = e.target.checked;
        chrome.storage.sync.set({ [`${key}Enabled`]: checked });
        updateShortcutRowState(key, checked);
      });
    }
  });

  document.getElementById('editButton').addEventListener('click', () => {
    window.location.href = 'edit.html';
  });
});

function getDefaultKey(key) {
  const defaults = {
    prevKey: 'z', nextKey: 'x', prevPageKey: 'a', nextPageKey: 's',
    scrollTopKey: 'q', writeKey: 'w',
    commentKey: 'c',
    likeKey: 'v', dislikeKey: 'f', bestKey: 'd'
  };
  return defaults[key] || '';
}