const SHORTCUT_DEFAULTS = {
  prevKey: 'z',         // 이전 글
  nextKey: 'x',         // 다음 글
  prevPageKey: 'a',     // 이전 페이지
  nextPageKey: 's',     // 다음 페이지
  scrollTopKey: 'q',    // 맨 위로
  writeKey: 'w',        // 글쓰기 + 글작성
  commentKey: 'c',      // 댓글 + 댓글작성
  likeKey: 'v',         // 추천
  dislikeKey: 'f',      // 비추천
  bestKey: 'd'          // 개념글 페이지 이동
};

const SHORTCUT_KEYS = Object.keys(SHORTCUT_DEFAULTS);

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getKeys') {
    const storageKeys = [
      ...SHORTCUT_KEYS,
      ...SHORTCUT_KEYS.map((key) => `${key}Enabled`),
      'enabled' // 전체 활성화 상태
    ];

    chrome.storage.sync.get(storageKeys, (data) => {
      const response = {
        enabled: data.enabled !== false // 기본값 true
      };

      SHORTCUT_KEYS.forEach((key) => {
        response[key] = data[key] || SHORTCUT_DEFAULTS[key];
        response[`${key}Enabled`] = data[`${key}Enabled`] !== false; // 기본값 true
      });

      sendResponse(response);
    });
    return true; // async 응답
  }
});