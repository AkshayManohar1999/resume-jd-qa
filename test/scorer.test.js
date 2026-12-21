import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze, extractRequiredSkills, scoreOverlap } from '../src/index.js';

const jobDescription =
  'Required: React and TypeScript. React experience required. Preferred: GraphQL.';

test('extractRequiredSkills weights required skills above preferred skills', () => {
  const required = extractRequiredSkills(jobDescription);
  assert.deepEqual(
    required.map((entry) => [entry.skill, entry.weight]),
    [
      ['React', 2.25],
      ['TypeScript', 2],
      ['GraphQL', 0.5]
    ]
  );
});

test('scoreOverlap returns weighted score and unweighted coverage', () => {
  const required = extractRequiredSkills(jobDescription);
  const result = scoreOverlap(required, [
    { skill: 'React', mentions: 1 },
    { skill: 'TypeScript', mentions: 1 }
  ]);
  assert.equal(result.score, 89.5);
  assert.equal(result.coverage, 66.7);
  assert.deepEqual(result.missing.map((entry) => entry.skill), ['GraphQL']);
});

test('analyze returns matched evidence and a summary', async () => {
  const result = await analyze({
    resumeText: 'Built React applications in TypeScript.',
    jobDescriptionText: jobDescription
  });
  assert.equal(result.score, 89.5);
  assert.equal(result.matched.length, 2);
  assert.match(result.matched[0].evidence[0], /React/);
  assert.match(result.summary, /Matched 2 of 3/);
});

test('analyze scores zero when no named skill matches', async () => {
  const result = await analyze({
    resumeText: 'Managed retail schedules and inventory.',
    jobDescriptionText: 'Required: Kubernetes and Docker.'
  });
  assert.equal(result.score, 0);
  assert.equal(result.coverage, 0);
  assert.equal(result.gaps.length, 2);
});
