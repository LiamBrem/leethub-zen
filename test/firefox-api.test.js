import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const adapter = fs.readFileSync(path.join(root, 'src/js/firefox-api.js'), 'utf8');

test('Firefox adapter supports callback and Promise storage calls', async () => {
  const values = { token: 'example' };
  const area = {
    get: async key => ({ [key]: values[key] }),
    set: async items => Object.assign(values, items),
  };
  const context = vm.createContext({
    browser: {
      runtime: {
        getURL: path => `moz-extension://test/${path}`,
        sendMessage: async message => message,
        onMessage: { addListener() {} },
      },
      tabs: {
        create: async options => ({ id: 1, ...options }),
        query: async () => [{ id: 1 }],
        remove: async () => {},
      },
      storage: { local: area, sync: area },
    },
  });

  vm.runInContext(adapter, context);
  const api = context.leethubApi;

  assert.equal((await api.storage.local.get('token')).token, 'example');
  let callbackValue;
  await api.storage.local.get('token', result => {
    callbackValue = result.token;
  });
  assert.equal(callbackValue, 'example');
  await api.storage.local.set({ token: 'updated' });
  assert.equal((await api.storage.sync.get('token')).token, 'updated');
  let openedTab;
  await api.tabs.create({ url: 'https://example.com' }, tab => {
    openedTab = tab.id;
  });
  assert.equal(openedTab, 1);
});
