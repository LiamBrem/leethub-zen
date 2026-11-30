/* Firefox's browser API returns promises. The upstream code uses both callbacks
 * and promises through chrome.*; this adapter preserves both call styles. */
(function () {
  'use strict';

  const api = globalThis.browser;
  if (!api?.runtime || !api?.storage) {
    throw new Error('Firefox WebExtension API is unavailable');
  }

  let lastError = null;
  const call = (operation, callback, fallback) => {
    const result = Promise.resolve().then(operation);
    if (typeof callback !== 'function') return result;
    return result.then(
      value => {
        callback(value);
        return value;
      },
      error => {
        lastError = error;
        try {
          callback(fallback);
        } finally {
          lastError = null;
        }
        return fallback;
      },
    );
  };

  const storageArea = area => ({
    get: (keys, callback) => call(() => area.get(keys), callback, {}),
    set: (items, callback) => call(() => area.set(items), callback),
  });

  globalThis.leethubApi = {
    runtime: {
      getURL: path => api.runtime.getURL(path),
      sendMessage: (message, callback) => call(() => api.runtime.sendMessage(message), callback),
      onMessage: api.runtime.onMessage,
      get lastError() {
        return lastError;
      },
    },
    tabs: {
      create: (options, callback) => call(() => api.tabs.create(options), callback),
      query: (options, callback) => call(() => api.tabs.query(options), callback, []),
      remove: (tabId, callback) => call(() => api.tabs.remove(tabId), callback),
    },
    storage: {
      local: storageArea(api.storage.local),
      sync: storageArea(api.storage.sync),
    },
  };
})();
