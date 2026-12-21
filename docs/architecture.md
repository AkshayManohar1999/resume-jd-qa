# Architecture

## Data flow

```text
resume text ───────┐
                   ├─ parse ─ extract skills ─ score overlap ─ rank gaps ─ result
job description ───┘                                      │
                                                          └─ optional LLM explanations
```

## Modules

- `src/skills.js` owns canonical skill names, aliases, and adjacent-skill relationships.
- `src/parse.js` validates input, splits lines and sentences, detects simple headings, counts alias mentions, and finds evidence sentences.
- `src/score.js` derives required skills and weights from the job description, calculates weighted score and coverage, and ranks missing skills.
- `src/analyze.js` composes parsing and scoring and merges optional explanations into gaps.
- `src/llm.js` defines the only language-model boundary. `FixtureLLM` is deterministic and offline. `CallbackLLM` accepts a host-supplied adapter.
- `src/config.js` validates process configuration through `@akshaymanohar/envguard`.
- `src/cli.js` reads local files, enforces the configured input-size limit, and prints text or JSON.

## Design choices

### Deterministic core

Extraction and scoring use the skill dictionary and explicit weights. The same inputs produce the same result, which makes regressions testable with exact assertions.

### Local by default

The core has no network code. A host application that wants model-generated explanations supplies an adapter and owns credentials, transport, and retention.

### Explainable gaps

Every gap carries its requirement level, mention count, weight, adjacent skills already present, and a plain-language rationale. A score without reasons is not actionable.

### Known limits

Dictionary extraction misses skills absent from `src/skills.js` and cannot judge depth of experience. Negated mentions, such as “no Kubernetes required”, are not interpreted. Results are a review aid, not a hiring decision.
