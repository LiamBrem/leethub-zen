# LeetHub for Zen: local test build

This is an unsigned, private Firefox/Zen port of LeetHub 3.0. Version 0.0.16.3
fixes the red checkmark caused by uploading the same solution twice. It starts from
[raphaelheinz/LeetHub-3.0](https://github.com/raphaelheinz/LeetHub-3.0) at
`5a98f8f41c8e7248304fcd6da1f8f1ab67dccc58` (version 0.0.16) and uses the
Firefox packaging approach in
[NamanS4ini/LeetHub-3.0](https://github.com/NamanS4ini/LeetHub-3.0) at
`62db2d777bdb9992db62316f01f4671cdb104738` as a reference.

## What changed

- Added a Firefox Manifest V2 build with a unique add-on ID and permissions for
  LeetCode and GitHub.
- Kept the newer upstream submission interceptor. Its cross-context events now
  carry strings so Firefox's content-script isolation can read them.
- Added a small adapter for upstream code that mixes callback and Promise
  WebExtension API calls.
- Made GitHub authorization wait for the callback URL, and close the actual
  authorization tab after success.
- Marked the solution upload successful after GitHub confirms its commit, even
  if a separate metadata update fails. Such failures are logged as warnings.
- Stopped a second, unintended GitHub upload after a successful commit. This
  duplicate request returned HTTP 422 and turned the checkmark red.

## Test in Zen

If an older version is already loaded, unzip the new archive over the same
folder, replace its files, then click **Reload** for LeetHub on the
`about:debugging` page. This keeps the existing temporary add-on and its Zen
settings. If that folder is gone, remove the old temporary add-on and follow
the fresh-install steps below.

1. Unzip `leethub-zen-unsigned-0.0.16.3.zip` to a folder.
2. In Zen, open `about:debugging#/runtime/this-firefox` and select **Load
   Temporary Add-on**. Choose the `manifest.json` inside the unzipped folder.
3. Disable any other LeetHub add-on while testing to avoid duplicate commits.
4. Open the LeetHub for Zen extension, authorize GitHub, and link your existing
   solutions repository. Zen has separate extension storage from Chrome, so
   this setup needs to be done once in Zen.
5. Submit an accepted problem at `leetcode.com`. Wait for LeetHub's spinner to
   finish, then check the chosen GitHub repository for the new commit.

If authorization or syncing fails, open the extension's **Inspect** view from
`about:debugging` and copy the error text. Do not include your access token or
OAuth code in a screenshot or message.

Temporary add-ons disappear when Zen restarts. This package has not been signed
and has not yet been verified with a live GitHub/LeetCode account.

## Build from source

From the source directory, run `npm ci`, `npm run build:firefox`, and
`npm run test:firefox`. The unpacked extension is in `build/firefox`.

## Keep it installed

Once the live test passes, submit the unsigned ZIP to the
[Mozilla Add-ons Developer Hub](https://addons.mozilla.org/developers/) using
**On your own** distribution. Mozilla signs it without a public add-on listing.
Download the signed `.xpi` and install it in Zen from a file. Use this source
archive if Mozilla requests source code during signing. Every updated build
needs a new version number and a new signing submission; keep the same add-on
ID to preserve its local data.

## Checks performed

- JavaScript syntax checks passed.
- Adapter test passed.
- ESLint passed for changed JavaScript files.
- `web-ext lint` reported 0 errors, 23 warnings, and 1 notice. The warnings
  come from upstream's fixed spinner HTML and its bundled Semantic UI library.
- A separate Zen runtime launch could not be verified because its debugging
  connection was refused in this environment. The live test above remains.
