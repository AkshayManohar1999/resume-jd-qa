# Changelog

## 0.1.0

- Initial release.
- Deterministic skill extraction, weighted overlap scoring, coverage, and ranked gaps with per-gap rationale.
- Offline fixture language-model adapter behind a single interface; no network call in the default path.
- CLI with text and JSON output, synthetic examples, and exit codes 0, 1, and 2 for success, input/configuration errors, and missing arguments.
- Configuration validated through `@akshaymanohar/envguard`.
- Test suite covering the parser, scorer, gap ranking, offline fixture path, and CLI.
- CI on Node.js 18, 20, and 22.
