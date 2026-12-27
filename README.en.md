# dsh-font-picker

[![npm version](https://img.shields.io/npm/v/dsh-font-picker.svg)](https://www.npmjs.com/package/dsh-font-picker) [![npm downloads](https://img.shields.io/npm/dm/dsh-font-picker.svg)](https://www.npmjs.com/package/dsh-font-picker)

English | [简体中文](README.md) | [日本語](README.ja.md)

**Font Center** for DeepSeek Harness (DSH): open it from the sidebar `Aa` icon, browse installed fonts, choose fonts and save reusable typography presets. When Claude Style is detected, it manages its three **prose / interface / code** font families directly; otherwise it uses DSH's native **text/UI** and **code** roles. Terminal fonts follow the interface font, or prose when interface is default. All changes go to native/theme font settings — no CSS overrides, no font files served, no telemetry.

## Features

- **Prose / interface / code fonts**: when Claude Style is detected, three role cards read and write its `fontProse` / `fontUi` / `fontCode` lists; otherwise the plugin uses DSH's native text/UI and code roles. Text size is 10–22px and code size 10–16px (native settings); terminal fonts prefer the interface font and fall back to prose. Terminal size stays managed by DSH.
- **Clean three-card UI**: role cards at the top preview each font (DeepSeek / Explore the unknown) and show its current font; click a card, then choose from the font library below. Header, cards, More settings and the font library share one centered content width, and the font list scrolls with the page instead of a nested scroll box. Sizes, custom preview text and presets live in the collapsed "More settings" panel. Size sliders move the native thumb and update the value label immediately while dragging, without resetting the thumb or re-rendering the font library mid-drag; they write on release, or after a ~100ms pause for keyboard input. Role cards have no dropdown arrow — clicking the whole card selects the target role, and the active role's in-use font is pinned first in the library.
- **Typography presets**: Default / Reading / Coding / Compact show their text/code sizes and rationale. In Claude Style mode, Reading sets a serif prose font, sans-serif interface font and monospace code font separately. Candidate fonts are matched in a cross-platform order (Windows / macOS / Linux), with generic-family fallback; a missing font is never written to settings or used to clear the current choice. Save custom presets, rename/delete them, or export/import JSON.
- **Accents and motion**: four named accent themes (Match DSH / Celadon / Amber / Berry) show their names beside the dots with the active one highlighted, alongside gentle hover/selection/notice transitions, panel entrance animation, skeleton shimmer and reduced-motion support.
- **Installed font discovery**: parses the `name` table and OS/2 weight of TTF / OTF / TTC files; shows the real family name, localized name (e.g. `LXGW WenKai（霞鹜文楷）`), weights and source; scans in parallel and caches results for 2 minutes.
- **Availability checks**: canvas measurement with a Windows font-registry fallback, so invalid family names are not written; a stale selection is flagged with one-click reset.
- **Quality of life**: search, source filters (all / favorites / system / user / custom), font favorites (☆), recent picks, role-card font previews and custom preview text, zh / en / ja UI, keyboard and screen-reader support, narrow-screen layout.
- **Cross-platform**: scans Windows, macOS and Linux font directories; Windows additionally reads the font registry.
- **DSH 0.4 ready**: verified on DSH 0.4.0-rc.1; native font-setting fields and theme services remain compatible.

## Requirements

- DSH ≥ 0.2.2 (native font settings; `engines.dsh` is declared)
- Web profile (the desktop app ships the Web UI)
- Windows / macOS / Linux; CI runs the tests on all three platforms
- Optional: the [dsh-claude-style](https://github.com/Nwflower/dsh-claude-style) theme; when enabled the plugin manages its prose / interface / code fonts directly

## Installation

### Option 1: local directory (recommended)

1. Download the source archive from GitHub Releases, or `git clone` and unpack it;
2. In DSH open **Plugins → Add plugin** and select the plugin directory (the one containing `package.json`);
3. Refresh the page — the sidebar shows `Aa`.

### Option 2: npm

Package name `dsh-font-picker`. If your DSH plugin installer accepts npm install specs, install `dsh-font-picker@latest` directly; otherwise run `npm pack`, unpack the tarball and use Option 1.

## Usage

1. Click `Aa` in the sidebar to open **Font Center**. At the top you see three font cards (prose, interface, code) or two (text/UI, code), depending on whether Claude Style is detected; each card previews its font and shows its current font.
2. Click a card to select the role, then search / filter / favorite (☆) and click a font in the library below. The accent-coloured hint and “Reset” apply to the active role.
3. Expand the collapsed “More settings” panel to adjust text/code sizes (immediate feedback while dragging), enter custom preview text, apply or save presets, read “Why these presets”, or save/import/export preset JSON.
4. Terminal font: in Claude Style three-font mode it follows the interface font, or prose when interface is default; in native mode it follows text/UI. Terminal font size stays at the DSH setting.
5. Use “Accent” in the header to switch the palette; “Reset all” restores the fonts and sizes managed by the current environment.

## Claude Style and other themes

- Without Claude Style, the plugin writes DSH's native `ui-theme` settings (`textFontFamily` / `codeFontFamily` / `terminalFontFamily`).
- When Claude Style's settings entry is detected, the plugin reads and writes its `fontProse` / `fontUi` / `fontCode` lists so prose, interface and code fonts work independently; it also clears the native text fallback and keeps the terminal font in sync with interface first.
- Other themes that override font variables may hide these settings; select their host-following mode or adjust fonts inside that theme as well.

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
- Reading is limited to local font directories. Writing changes DSH's `textFontFamily` / `codeFontFamily` / `fontSize` / `codeFontSize` and syncs `terminalFontFamily`; when Claude Style is detected it also writes its `fontProse` / `fontUi` / `fontCode` font lists. Terminal font size remains managed by native DSH settings and is not changed by this UI.
- The write endpoint rejects cross-origin requests; family names must exist in the local font list, except the generic fallback families used by built-in presets (`serif` / `sans-serif` / `monospace`); size ranges are validated on both Host and Client.
- Custom presets, favorites, recent picks, preview text and the accent theme live in browser `localStorage` (UI preferences only).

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
