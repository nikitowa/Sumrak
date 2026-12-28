# Engine files changed by Sumrak

Sumrak 4 is built on the official files of Firefox ESR 153.9.0. Most of the engine is untouched. This folder holds the engine source files that Sumrak changes, as the Mozilla Public License 2.0 requires.

Each version has its own folder, for example `4.0.1`:

- `omni` and `browser-omni`: the changed files as they ship in that version, with their original paths inside the engine's `omni.ja` and `browser/omni.ja`.
- `changes.diff`: the same changes compared with the original files.

These files are under the [Mozilla Public License 2.0](https://mozilla.org/MPL/2.0/). The rest of the engine's source code: [mozilla-esr153](https://hg.mozilla.org/releases/mozilla-esr153). Translations: [firefox-l10n](https://github.com/mozilla-l10n/firefox-l10n).

Besides these files, Sumrak replaces the Firefox name, icons and logos with its own and adds its own files. Those are not part of the engine and are not covered by this folder.

Sumrak is not affiliated with Mozilla or endorsed by it.
