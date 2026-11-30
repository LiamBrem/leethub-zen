import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const destination = path.join(root, 'build', 'firefox');

fs.rmSync(destination, { recursive: true, force: true });
fs.mkdirSync(destination, { recursive: true });
fs.copyFileSync(path.join(root, 'manifest-firefox.json'), path.join(destination, 'manifest.json'));
fs.copyFileSync(path.join(root, 'LICENSE'), path.join(destination, 'LICENSE'));
fs.mkdirSync(path.join(destination, 'assets'), { recursive: true });
for (const filename of ['thumbnail.png', 'thumbnail-16.png', 'thumbnail-48.png']) {
  fs.copyFileSync(path.join(root, 'assets', filename), path.join(destination, 'assets', filename));
}
fs.cpSync(path.join(root, 'src'), path.join(destination, 'src'), { recursive: true });

const firefoxScripts = [
  'authorize.js',
  'background.js',
  'leetcode.js',
  'oauth2.js',
  'popup.js',
  'welcome.js',
];
for (const filename of firefoxScripts) {
  const target = path.join(destination, 'src', 'js', filename);
  const source = fs.readFileSync(target, 'utf8');
  fs.writeFileSync(target, source.replaceAll('chrome.', 'leethubApi.'));
}

for (const filename of ['popup.html', 'welcome.html']) {
  const target = path.join(destination, 'src', 'html', filename);
  const source = fs.readFileSync(target, 'utf8');
  const injected = source.replace(
    '<head>',
    '<head>\n    <script src="../js/firefox-api.js"></script>',
  );
  if (injected === source) throw new Error(`Could not add Firefox API to ${filename}`);
  fs.writeFileSync(target, injected);
}

console.log(`Built Firefox extension in ${destination}`);
