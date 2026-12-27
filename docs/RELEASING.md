# Releasing dsh-font-picker

## Versioning

- Fixes: PATCH; new features: MINOR; breaking settings/API changes: MAJOR.
- Update `package.json` `version` and add a Chinese `## x.y.z` section to `CHANGELOG.md`. The release workflow extracts exactly that section as the GitHub Release notes.
- Keep `engines.dsh` aligned with the oldest DSH version you actually verified.

## Local checks

```bash
npm test
node --test "test/*.test.mjs"
```

## GitHub release

Push `main` and a tag `vX.Y.Z`, then either:

- create a Release from the tag in the GitHub UI (notes: paste the CHANGELOG section), or
- run the **release** workflow manually (`Actions → release → Run workflow`) with the version input; it checks `package.json`, runs tests, pushes the tag and creates the Release.

## npm publish (staged)

npm staged publishing is the recommended flow; it does not need a bypass-2FA token:

```bash
npm stage publish --registry=https://registry.npmjs.org
```

Then approve the staged version in **npmjs.com → Staged Packages** (or `npm stage approve <stage-id>`), which requires one 2FA confirmation. The version becomes publicly available only after approval.

For the GitHub release workflow, add a repository secret `NPM_TOKEN` holding a granular token with read/write access for `dsh-font-picker` and **without** bypass-2FA; leave it unset if you prefer publishing manually. Never commit tokens or paste them into issues/chat.

## After publishing

- Check Actions is green on all platforms;
- `npm view dsh-font-picker version --registry=https://registry.npmjs.org`
- Update the GitHub Release notes if needed.
