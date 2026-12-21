import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze, extractRequiredSkills, rankGaps } from '../src/index.js';

test('rankGaps puts a required gap above a preferred gap', () => {
  const required = extractRequiredSkills('Required: React. Preferred: GraphQL.');
  const gaps = rankGaps(required, [{ skill: 'JavaScript', mentions: 2 }]);
  assert.deepEqual(gaps.map((gap) => gap.skill), ['React', 'GraphQL']);
});

test('rankGaps explains adjacent evidence already present', () => {
  const required = extractRequiredSkills('Required: React.');
  const gaps = rankGaps(required, [
    { skill: 'JavaScript', mentions: 1 },
    { skill: 'HTML', mentions: 1 }
  ]);
  assert.deepEqual(gaps[0].adjacentSkills, ['JavaScript', 'HTML']);
  assert.match(gaps[0].rationale, /Adjacent evidence already present/);
  assert.match(gaps[0].rationale, /experience is real/);
});

test('analyze ranks repeated required mentions first', async () => {
  const result = await analyze({
    resumeText: 'Built JavaScript applications.',
    jobDescriptionText:
      'Required: Kubernetes. Kubernetes operations required. Preferred: GraphQL.'
  });
  assert.deepEqual(result.gaps.map((gap) => gap.skill), ['Kubernetes', 'GraphQL']);
  assert.equal(result.gaps[0].mentions, 2);
});
