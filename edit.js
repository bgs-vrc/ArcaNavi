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
      if (input) {
        input.value = data[key] || getDefaultKey(key);
      }

      const isKeyEnabled = data[`${key}Enabled`] !== false;
      const keyToggle = document.getElementById(`${key}Toggle`);
      if (keyToggle) {
        keyToggle.checked = isKeyEnabled;
      }
      updateShortcutRowState(key, isKeyEnabled);
    });

    const toggle = document.getElementById('enabledToggle');
    const isMasterEnabled = data.enabled !== false;
    if (toggle) {
      toggle.checked = isMasterEnabled;
    }
    updateMasterState(isMasterEnabled);
  });

  const masterToggle = document.getElementById('enabledToggle');
  if (masterToggle) {
    masterToggle.addEventListener('change', (e) => {
      updateMasterState(e.target.checked);
    });
  }

  SHORTCUT_KEYS.forEach((key) => {
    const keyToggle = document.getElementById(`${key}Toggle`);
    if (keyToggle) {
      keyToggle.addEventListener('change', (e) => {
        updateShortcutRowState(key, e.target.checked);
      });
    }

    const input = document.getElementById(`${key}Input`);
    if (input) input.addEventListener('focus', () => input.select());
  });

  document.getElementById('saveButton').addEventListener('click', () => {
    const newData = {};
    const used = new Set();

    for (const key of SHORTCUT_KEYS) {
      const input = document.getElementById(`${key}Input`);
      const value = input.value.trim().toLowerCase();
      if (!/^[a-z0-9]$/.test(value)) {
        alert('영문 또는 숫자 한 글자로만 설정 가능합니다.');
        return;
      }
      if (used.has(value)) {
        alert('모든 단축키는 서로 달라야 합니다.');
        return;
      }
      used.add(value);
      newData[key] = value;

      const keyToggle = document.getElementById(`${key}Toggle`);
      newData[`${key}Enabled`] = keyToggle ? keyToggle.checked : true;
    }

    if (masterToggle) {
      newData.enabled = masterToggle.checked;
    }

    chrome.storage.sync.set(newData, () => {
      alert('단축키가 저장되었습니다.');
      window.location.href = 'default.html';
    });
  });

  document.getElementById('cancelButton').addEventListener('click', () => {
    window.location.href = 'default.html';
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