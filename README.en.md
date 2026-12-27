# dsh-font-picker

[![npm version](https://img.shields.io/npm/v/dsh-font-picker.svg)](https://www.npmjs.com/package/dsh-font-picker) [![npm downloads](https://img.shields.io/npm/dm/dsh-font-picker.svg)](https://www.npmjs.com/package/dsh-font-picker)

English | [简体中文](README.md) | [日本語](README.ja.md)

**Font Center** for DeepSeek Harness (DSH): open it from the sidebar `Aa` icon, browse installed fonts, manage the **font family and size** for text / code / terminal, and save reusable typography presets. All changes are written to DSH's **native font settings** (Settings → General → Fonts) — no CSS overrides, no font files served, no telemetry.

## Features

- **Fonts and sizes**: independent family and size per role (text 10–22px, code 10–16px, terminal 10–20px), fully in sync with the native settings.
- **Typography presets**: built-in Default / Reading / Coding / Compact presets apply all three roles at once; save the current combination as a named preset, delete it, or export/import presets as JSON.
- **Installed font discovery**: parses the `name` table and OS/2 weight of TTF / OTF / TTC files; shows the real family name, localized name (e.g. `LXGW WenKai（霞鹜文楷）`), weights and source; scans in parallel and caches results for 2 minutes.
- **Availability checks**: canvas measurement with a Windows font-registry fallback, so invalid family names are not written; a stale selection is flagged with one-click reset.
- **Quality of life**: search, source filters (all / favorites / system / user / custom), font favorites (☆), recent picks, custom preview text with live preview, zh / en / ja UI, keyboard and screen-reader support, narrow-screen layout.
- **Cross-platform**: scans Windows, macOS and Linux font directories; Windows additionally reads the font registry.
- **DSH 0.4 ready**: verified on DSH 0.4.0-rc.1; native font-setting fields and theme services remain compatible.

## Requirements

- DSH ≥ 0.2.2 (native font settings; `engines.dsh` is declared)
- Web profile (the desktop app ships the Web UI)
- Windows / macOS / Linux; CI runs the tests on all three platforms

## Installation

### Option 1: local directory (recommended)

1. Download the source archive from GitHub Releases, or `git clone` and unpack it;
2. In DSH open **Plugins → Add plugin** and select the plugin directory (the one containing `package.json`);
3. Refresh the page — the sidebar shows `Aa`.

### Option 2: npm

Package name `dsh-font-picker`. If your DSH plugin installer accepts npm install specs, install `dsh-font-picker@latest` directly; otherwise run `npm pack`, unpack the tarball and use Option 1.

## Usage

1. Click `Aa` in the sidebar to open **Font Center**.
2. The three role cards (Text / UI, Code, Terminal) show the current family and size: click a card to select that role, drag the slider to change the size, and click Reset to restore that role's defaults.
3. Under "Typography presets", apply a built-in preset in one click, or enter a name and click "Save current as preset"; custom presets can be applied, deleted, exported and imported as JSON.
4. Enter your own preview text; the list and preview area render it live in each font.
5. In the font list, search / filter / favorite (☆) / click a row to apply it to the current role; "Recent" shows the last six picks.
6. The same settings are visible and editable in Settings → General → Fonts.

## Configuration

Edit `cordis.patch.yml` in the plugin package (reload DSH after changing it):

```yaml
- insert:
    - id: font-picker
      name: dsh-font-picker
      config:
        scanSystemFonts: true   # scan the platform font directories
        extraFontDirs: []       # extra absolute directories to scan
```

## Platform font directories

| Platform | Scanned directories |
| --- | --- |
| Windows | `%WINDIR%\Fonts`, `%LOCALAPPDATA%\Microsoft\Windows\Fonts` |
| macOS | `/System/Library/Fonts`, `/System/Library/Fonts/Supplemental`, `/Library/Fonts`, `~/Library/Fonts` |
| Linux | `~/.fonts`, `~/.local/share/fonts`, `/usr/local/share/fonts`, `/usr/share/fonts` (recursive) |

## Security and privacy

- Only three `/dsh-font-picker/*` endpoints on the local loopback HTTP server; no network access, no telemetry.
- Reading is limited to local font directories; writing only changes DSH's `textFontFamily` / `codeFontFamily` / `terminalFontFamily` and `fontSize` / `codeFontSize` / `terminalFontSize`.
- The write endpoint rejects cross-origin requests; family names must exist in the local font list and size ranges are validated on both Host and Client.
- Custom presets, favorites, recent picks and preview text live in browser `localStorage` (UI preferences only).

## Development

```bash
npm test
# same as
node --test "test/*.test.mjs"
```

Layout: Host half `index.js` (font scanning / settings writes / routes), Client half `client.js` (sidebar entry and Font Center page); `test/` covers the HTTP contract, page rendering and package integrity; see [.github/workflows/ci.yml](.github/workflows/ci.yml), [docs/RELEASING.md](docs/RELEASING.md), [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).

## Documentation

- [CHANGELOG](CHANGELOG.md)
- Plugin detail document: [docs/DETAIL.md](docs/DETAIL.md)

## License

[MIT](LICENSE)

---

[![](https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)
