# Ecosystem Significance

## What it does

`resume-jd-qa` compares resume text with a job description. It extracts named skills, weights required skills above preferred skills, calculates weighted overlap and coverage, and returns missing skills ranked by weight. Each gap includes its requirement level, mention count, adjacent skills already present, and a plain-language rationale.

## Who it is for

- Job seekers checking whether a resume evidences the skills a posting names.
- Career coaches and resume reviewers who need a repeatable first pass.
- Developers building local career tools who need a small scoring library with a command-line interface.
- Contributors learning open-source practice through bounded dictionary, CLI, and test tasks.

## What it depends on

The core uses Node.js 18 or newer and the JavaScript standard library. Configuration validation uses `@akshaymanohar/envguard`, a separate MIT-licensed package maintained alongside this project and published on npm. Tests use Node's built-in test runner. No paid service is required, and the default analysis path makes no network call.

## Why it is not another wrapper

Scoring is deterministic dictionary extraction with explicit weights, not a prompt sent to a model. The same inputs produce the same score, coverage, ranking, and rationale, and the test suite asserts those values exactly. A language model can be attached through one adapter interface to add explanations, but it cannot change the score and is absent from the default path. Resume text remains local unless a host application deliberately supplies a network-backed adapter.

## Maintenance commitments

- Semantic versioning for the library and CLI.
- CI on Node.js 18, 20, and 22 for pushes and pull requests.
- Release notes for every published version.
- Issues with acceptance criteria, including small tasks sized for new contributors.
- Synthetic examples only; real resumes are never required for bug reports.

## Current status and limits

This is a new project. No download, dependent, or user count is claimed here beyond the one real dependency between resume-jd-qa and envguard. Dictionary extraction misses skills that have not been added yet and cannot judge depth of experience. A missing skill means the resume text did not evidence it; it does not prove the person lacks it. Results support human review and are not a hiring decision.
