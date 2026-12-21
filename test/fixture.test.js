import test from 'node:test';
import assert from 'node:assert/strict';
import { FixtureLLM, analyze, createLLMClient } from '../src/index.js';

test('FixtureLLM returns configured explanations offline', async () => {
  const llm = new FixtureLLM({
    GraphQL: 'GraphQL is the only preferred gap in this fixture.'
  });
  const result = await analyze({
    resumeText: 'Built React applications in TypeScript.',
    jobDescriptionText: 'Required: React and TypeScript. Preferred: GraphQL.',
    llm: llm
  });
  assert.equal(result.gaps.length, 1);
  assert.equal(
    result.gaps[0].explanation,
    'GraphQL is the only preferred gap in this fixture.'
  );
});

test('FixtureLLM falls back to the deterministic rationale', async () => {
  const llm = createLLMClient({ mode: 'fixture' });
  const explanations = await llm.explainGaps([
    { skill: 'Docker', rationale: 'Docker is required.' }
  ]);
  assert.deepEqual(explanations, [
    { skill: 'Docker', explanation: 'Docker is required.' }
  ]);
});

test('createLLMClient rejects an unknown mode', () => {
  assert.throws(() => createLLMClient({ mode: 'network' }), /Unknown LLM mode: network/);
});

test('analyze rejects an adapter without explainGaps', async () => {
  await assert.rejects(
    analyze({
      resumeText: 'Built React applications.',
      jobDescriptionText: 'Required: React.',
      llm: {}
    }),
    /explainGaps/
  );
});
