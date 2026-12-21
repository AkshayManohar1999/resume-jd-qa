# resume-jd-qa

`resume-jd-qa` compares a resume with a job description, extracts the skills named in the job description, scores weighted overlap, and returns ranked gaps with a rationale for each gap.

The default path is deterministic and offline. Resume and job-description text stays on the local machine. An optional language-model adapter can add explanations, but scoring never requires a network call or a paid service.

## Requirements

- Node.js 18 or newer
- npm

## Install

```bash
npm install
```

## Command line

```bash
node src/cli.js --resume examples/resume.txt --jd examples/jd.txt
```

JSON output:

```bash
node src/cli.js --resume examples/resume.txt --jd examples/jd.txt --json
```

Example output:

```text
Score: 89.5
Coverage: 66.7%
Matched: React, TypeScript
Gaps:
1. GraphQL — GraphQL is preferred and mentioned 1 time in the job description. No adjacent skill from the dictionary was found. Add evidence only where the experience is real; otherwise treat this as a learning target.
```

### Second example: a missing preferred skill

This synthetic resume mentions Python, while the job description requires Python and lists Docker as preferred.

```bash
node src/cli.js --resume examples/resume-preferred-gap.txt --jd examples/jd-preferred-gap.txt
```

```text
Score: 80
Coverage: 50%
Matched: Python
Gaps:
1. Docker — Docker is preferred and mentioned 1 time in the job description. No adjacent skill from the dictionary was found. Add evidence only where the experience is real; otherwise treat this as a learning target.
```

The resume names one of the two skills (50% coverage). The gap singles out Docker as preferred, not required.

## Library

```js
import { analyze } from './src/index.js';

const result = await analyze({
  resumeText: 'Built React and TypeScript applications.',
  jobDescriptionText: 'Required: React and TypeScript. Preferred: GraphQL.'
});

console.log(result.score);
console.log(result.gaps);
```

## How scoring works

Each skill found in the job description receives a weight based on whether the surrounding line marks it required, preferred, or neither, and how often it is mentioned, with repeated mentions capped. The score is matched weight divided by total required-skill weight, expressed as a percentage. Coverage is the unweighted share of named skills present in the resume.

A gap means the skill was not found in the resume text. It does not prove the candidate lacks the skill. Add evidence only for experience that is real; otherwise treat the gap as a learning or clarification target.

## Configuration

Configuration is validated at startup through [`@akshaymanohar/envguard`](https://www.npmjs.com/package/@akshaymanohar/envguard). Copy `.env.example` values into your shell environment as needed:

- `LOG_LEVEL`: `debug`, `info`, `warn`, or `error`
- `LLM_MODE`: `fixture` or `custom`
- `MAX_INPUT_BYTES`: maximum size for each input file

Invalid configuration prints every problem and exits with code 1. Missing CLI arguments exit with code 2.

## Development

```bash
npm test
```

Tests use Node's built-in test runner and run offline.

## Contributing

See `CONTRIBUTING.md`. Small, tested changes are welcome, especially new skill aliases backed by a failing-then-passing test.

## Licence

MIT. See `LICENSE`.
