# Security policy

## Supported versions

Only the latest published version of `dsh-font-picker` receives security fixes.

## Reporting a vulnerability

Please report security issues privately using GitHub's "Report a vulnerability" feature (Security advisories) on this repository. Do not open a public issue for exploitable problems.

Include a description, affected versions, reproduction steps and impact. We aim to acknowledge reports within a reasonable time.

## Scope and hardening

- The plugin exposes three local HTTP endpoints under `/dsh-font-picker/*`; the write endpoint rejects cross-origin requests (`Origin` check), validates installed font families and size ranges.
- Tokens and credentials are never stored in the repository; npm publishing uses staged publishing with human 2FA approval.
- Font scanning only reads configured local font directories and never executes font files.
