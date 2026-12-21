# Contributing

## Setup

```bash
npm install
npm test
```

Node.js 18 or newer is required.

## Making a change

1. Pick an open issue or open one describing the problem.
2. Create a branch from `main`.
3. Add or update a test that demonstrates the behaviour.
4. Run `npm test`.
5. Open a pull request explaining the user-visible change and the test evidence.

## Skill dictionary changes

Add aliases in `src/skills.js`. Include a test using realistic resume or job-description text. Avoid aliases that commonly mean something else in ordinary prose.

## Review standards

- Scoring changes need a test with the expected numeric result.
- New runtime dependencies need a stated reason in the pull request.
- Network calls stay behind the interface in `src/llm.js`.
- Sample resumes and job descriptions must be synthetic or fully anonymised.

## Commit style

Use a short imperative subject, for example `Add GraphQL alias tests`.
