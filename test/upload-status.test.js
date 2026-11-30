import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = fs.readFileSync(path.join(root, 'src/js/leetcode.js'), 'utf8');
const uploadSource = source.slice(
  source.indexOf('const upload = ('),
  source.indexOf('const getAndInitializeStats ='),
);

function makeUpload(fetchResponse, storageSet) {
  const warnings = [];
  const context = vm.createContext({
    basePath: 'LeetCode',
    difficulty: 'Easy',
    constructGitHubPath: () => 'https://api.github.com/example',
    fetch: async () => fetchResponse,
    getAndInitializeStats: async () => ({ shas: { 'two-sum': {} } }),
    chrome: { storage: { local: { set: storageSet } } },
    console: { log() {}, warn: (...args) => warnings.push(args) },
  });
  vm.runInContext(`${uploadSource}\nglobalThis.testUpload = upload;`, context);
  return { upload: context.testUpload, warnings };
}

test('confirmed GitHub commit remains successful when local stats fail', async () => {
  const { upload, warnings } = makeUpload(
    { status: 201, json: async () => ({ content: { sha: 'abc123' } }) },
    async () => {
      throw new Error('storage unavailable');
    },
  );
  const result = await upload('token', 'owner/repo', 'code', 'two-sum', 'two-sum.js');
  assert.equal(result.content.sha, 'abc123');
  assert.equal(warnings.length, 1);
});

test('failed GitHub upload still rejects', async () => {
  const { upload } = makeUpload({ status: 500 }, async () => {});
  await assert.rejects(upload('token', 'owner/repo', 'code', 'two-sum', 'two-sum.js'), /500/);
});
