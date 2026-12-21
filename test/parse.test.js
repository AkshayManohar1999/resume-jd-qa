import test from 'node:test';
import assert from 'node:assert/strict';
import { extractSkills, parseDocument } from '../src/index.js';

test('extractSkills resolves aliases to canonical names', () => {
  const skills = extractSkills('Built JS services with Node and Postgres.');
  assert.deepEqual(
    skills.map((entry) => entry.skill).sort(),
    ['JavaScript', 'Node.js', 'PostgreSQL']
  );
});

test('extractSkills does not match Java inside JavaScript', () => {
  const skills = extractSkills('JavaScript only.');
  assert.deepEqual(skills.map((entry) => entry.skill), ['JavaScript']);
});

test('parseDocument records headings and skills', () => {
  const parsed = parseDocument('# Experience\nBuilt React applications.', 'resume');
  assert.deepEqual(parsed.sections, ['Experience']);
  assert.deepEqual(parsed.skills.map((entry) => entry.skill), ['React']);
});

test('parseDocument rejects empty input', () => {
  assert.throws(() => parseDocument('   ', 'resume'), /non-empty string/);
});

test('extractSkills recognises Next.js but not bare next', () => {
  assert.deepEqual(
    extractSkills('Next.js and React').map((entry) => entry.skill).sort(),
    ['Next.js', 'React']
  );
  assert.deepEqual(
    extractSkills('Next steps with React').map((entry) => entry.skill),
    ['React']
  );
});
