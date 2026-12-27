# Contributing

Thanks for considering a contribution!

## Development

1. Node.js >= 22 and a running DSH profile.
2. Link this directory into the profile (`Plugins → Add plugin` with the local directory) or load it via a development profile.
3. Run the tests before submitting a change:

```bash
npm test
```

## Guidelines

- Keep the Host/Client boundary: font scanning, validation and native settings writes live in `index.js`; UI-only state (favorites, presets, preview text) lives in `client.js`.
- Do not introduce CSS `!important` overrides or font-file serving; the plugin must stay aligned with DSH native font settings.
- All user-visible strings must be added to zh, en and ja dictionaries in `client.js` (keys must match) and to `locale/*.json` when metadata changes.
- Add/update tests in `test/` for behavior changes (Host routes, Client rendering, static/README checks).
- Update `CHANGELOG.md` (bilingual) for user-visible changes and keep `README` files in sync.
- Never commit tokens, personal paths or machine-specific font data.
- Keep commits focused; use `feat:`, `fix:`, `docs:`, `test:` or `chore:` prefixes.

## Reporting bugs

Please use the issue templates and include DSH version, OS and the relevant font family names. Do not include credentials or full user profile dumps.
