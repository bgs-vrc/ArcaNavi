const DEFAULT_KEYS = {
  prevKey: 'z',
  nextKey: 'x',
  prevPageKey: 'a',
  nextPageKey: 's',
  scrollTopKey: 'q',
  writeKey: 'w',
  commentKey: 'c',
  likeKey: 'v',
  dislikeKey: 'f',
  bestKey: 'd'
};

const SHORTCUT_KEYS = Object.keys(DEFAULT_KEYS);

let isEnabled = true;
const shortcutKeys = { ...DEFAULT_KEYS };
const shortcutEnabled = SHORTCUT_KEYS.reduce((acc, key) => {
  acc[key] = true;
  return acc;
}, {});

chrome.runtime.sendMessage({ action: 'getKeys' }, (keys) => {
  if (!keys) return;

  isEnabled = keys.enabled !== false;

  SHORTCUT_KEYS.forEach((key) => {
    shortcutKeys[key] = keys[key]?.toLowerCase() || DEFAULT_KEYS[key];
    shortcutEnabled[key] = keys[`${key}Enabled`] !== false;
  });

  document.addEventListener('keydown', async (event) => {
    if (!isEnabled) return;

    const key = event.key.toLowerCase();
    const tag = event.target.tagName.toLowerCase();
    const active = document.activeElement;
    const onWritePage = location.href.includes('/write');

    const isCommenting =
      active?.classList.contains('reply-form-textarea') ||
      active?.closest('.reply-form-textarea-wrapper');

    if (event.altKey && key === shortcutKeys.writeKey) {
      if (!shortcutEnabled.writeKey) return;
      const submitBtn = document.querySelector('#submitBtn');
      if (submitBtn) submitBtn.click();
      return;
    }

    if (event.altKey && key === shortcutKeys.commentKey) {
      if (!shortcutEnabled.commentKey) return;
      const commentButton = document.getElementById('commentFormButton');
      if (commentButton) commentButton.click();
      return;
    }

    const isTyping = tag === 'input' || tag === 'textarea' || isCommenting || onWritePage;
    if (isTyping) return;

    if (key === shortcutKeys.scrollTopKey) {
      if (!shortcutEnabled.scrollTopKey) return;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (key === shortcutKeys.writeKey) {
      if (!shortcutEnabled.writeKey) return;
      const board = extractBoardFromUrl(location.href);
      if (board) location.href = `https://arca.live/b/${board}/write`;
      return;
    }

    if (key === shortcutKeys.commentKey) {
      if (!shortcutEnabled.commentKey) return;
      const replyTextarea = document.querySelector('textarea.reply-form-textarea');
      if (replyTextarea) {
        replyTextarea.scrollIntoView({ behavior: 'smooth', block: 'center' });
        requestAnimationFrame(() => {
          setTimeout(() => {
            ['mousedown', 'mouseup', 'click'].forEach(type => {
              replyTextarea.dispatchEvent(new MouseEvent(type, {
                bubbles: true, cancelable: true, view: window
              }));
            });
            replyTextarea.focus();
            replyTextarea.select?.();
          }, 100);
        });
      }
      return;
    }

    if (key === shortcutKeys.likeKey) {
      if (!shortcutEnabled.likeKey) return;
      const upBtn = document.querySelector('#rateUp');
      if (upBtn) upBtn.click();
      return;
    }

    if (key === shortcutKeys.dislikeKey) {
      if (!shortcutEnabled.dislikeKey) return;
      const downBtn = document.querySelector('#rateDown');
      if (downBtn) downBtn.click();
      return;
    }

    if (key === shortcutKeys.bestKey) {
      if (!shortcutEnabled.bestKey) return;
      const board = extractBoardFromUrl(location.href);
      if (!board) return;

      const url = new URL(location.href);
      const isBest = url.searchParams.get('mode') === 'best';

      if (isBest) {
        url.pathname = `/b/${board}`;
        url.searchParams.delete('mode');
        url.hash = '';
        location.href = url.toString();
      } else {
        location.href = `https://arca.live/b/${board}?mode=best`;
      }
      return;
    }

    if (
      (key === shortcutKeys.prevPageKey && shortcutEnabled.prevPageKey) ||
      (key === shortcutKeys.nextPageKey && shortcutEnabled.nextPageKey)
    ) {
      const currentPage = getCurrentPage();
      const newPage = key === shortcutKeys.prevPageKey ? currentPage - 1 : currentPage + 1;
      const board = extractBoardFromUrl(location.href);
      const isViewingPost = /\/b\/[^/]+\/\d+/.test(location.pathname);

      if (board && newPage >= 1) {
        if (isViewingPost) {
          location.href = `https://arca.live/b/${board}?p=${newPage}`;
        } else {
          location.href = updatePageParam(location.href, newPage);
        }
      }
      return;
    }

    if (
      (key === shortcutKeys.prevKey && shortcutEnabled.prevKey) ||
      (key === shortcutKeys.nextKey && shortcutEnabled.nextKey)
    ) {
      const rows = Array.from(document.querySelectorAll('.vrow.column, .vrow.hybrid'));
      const filteredRows = rows.filter(row => {
        const cls = row.className;
        return !cls.includes('notice') && !cls.includes('filtered') && !cls.includes('notice-unfilter');
      });

      const currentRow = filteredRows.find(row => row.classList.contains('active'));
      if (!currentRow) return;

      const currentIndex = filteredRows.indexOf(currentRow);
      let targetHref = null;

      const getHref = (row) => {
        if (row.matches('a.vrow.column')) {
          return row.getAttribute('href');
        } else {
          const link = row.querySelector('.vrow-inner a.hybrid-bottom');
          return link?.getAttribute('href') || null;
        }
      };

      const isDeleted = href => href && href.includes('#c_');

      if (key === shortcutKeys.prevKey && shortcutEnabled.prevKey) {
        for (let i = currentIndex - 1; i >= 0; i--) {
          const href = getHref(filteredRows[i]);
          if (href && !isDeleted(href)) {
            targetHref = href;
            break;
          }
        }

        if (!targetHref) {
          const currentPage = getCurrentPage();
          if (currentPage > 1) {
            location.href = updatePageParam(location.href, currentPage - 1) + '#last';
            return;
          } else {
            const isViewingPost = /\/b\/[^/]+\/\d+/.test(location.pathname);
            if (isViewingPost) {
              const board = extractBoardFromUrl(location.href);
              if (board) location.href = `https://arca.live/b/${board}?p=1`;
              return;
            }
          }
        }
      }

      if (key === shortcutKeys.nextKey && shortcutEnabled.nextKey) {
        for (let i = currentIndex + 1; i < filteredRows.length; i++) {
          const href = getHref(filteredRows[i]);
          if (href && !isDeleted(href)) {
            targetHref = href;
            break;
          }
        }

        if (!targetHref) {
          const nextPage = getCurrentPage() + 1;
          location.href = updatePageParam(location.href, nextPage) + '#first';
          return;
        }
      }

      if (targetHref) {
        location.href = "https://arca.live" + targetHref;
      }
      return;
    }
  });

  if (location.href.includes('/write')) {
    const titleInput = document.getElementById('inputTitle');
    if (titleInput) titleInput.focus();
  }

  handleHashNavigation();
});

// 실시간 상태 변경 감지
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'sync') return;

  if ('enabled' in changes) {
    isEnabled = changes.enabled.newValue !== false;
  }

  SHORTCUT_KEYS.forEach((key) => {
    if (key in changes) {
      shortcutKeys[key] = (changes[key].newValue || DEFAULT_KEYS[key]).toLowerCase();
    }
    const enabledKey = `${key}Enabled`;
    if (enabledKey in changes) {
      shortcutEnabled[key] = changes[enabledKey].newValue !== false;
    }
  });
});

function handleHashNavigation() {
  if (!isEnabled) return;
  const hash = location.hash;
  if (!hash || (!hash.includes('#first') && !hash.includes('#last'))) return;

  const rows = Array.from(document.querySelectorAll('.vrow.column, .vrow.hybrid'));
  const filteredRows = rows.filter(row => {
    const cls = row.className;
    return !cls.includes('notice') && !cls.includes('filtered') && !cls.includes('notice-unfilter');
  });

  const getHref = (row) => {
    if (row.matches('a.vrow.column')) {
      return row.getAttribute('href');
    } else {
      const link = row.querySelector('.vrow-inner a.hybrid-bottom');
      return link?.getAttribute('href') || null;
    }
  };

  const isDeleted = href => href && href.includes('#c_');

  if (hash.includes('#first') && shortcutEnabled.nextKey) {
    for (let i = 0; i < filteredRows.length; i++) {
      const href = getHref(filteredRows[i]);
      if (href && !isDeleted(href)) {
        location.href = "https://arca.live" + href;
        return;
      }
    }
  }

  if (hash.includes('#last') && shortcutEnabled.prevKey) {
    for (let i = filteredRows.length - 1; i >= 0; i--) {
      const href = getHref(filteredRows[i]);
      if (href && !isDeleted(href)) {
        location.href = "https://arca.live" + href;
        return;
      }
    }
  }
}

function getCurrentPage() {
  const urlParams = new URLSearchParams(window.location.search);
  return parseInt(urlParams.get('p') || '1', 10);
}

function updatePageParam(url, newPage) {
  const urlObj = new URL(url);
  urlObj.searchParams.set('p', newPage);
  urlObj.hash = '';
  return urlObj.toString();
}

function extractBoardFromUrl(url) {
  const match = url.match(/\/b\/([^/?#]+)/);
  return match ? match[1] : null;
}