import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const cli = path.join(root, 'src', 'cli.js');
const resume = path.join(root, 'examples', 'resume.txt');
const jd = path.join(root, 'examples', 'jd.txt');

function run(args, env) {
  return new Promise((resolve) => {
    execFile(
      process.execPath,
      [cli].concat(args),
      { env: Object.assign({}, process.env, env || {}) },
      (error, stdout, stderr) => {
        resolve({
          code: error === null ? 0 : error.code,
          stdout: stdout,
          stderr: stderr
        });
      }
    );
  });
}

test('cli prints score, matched skills, and ranked gaps for the examples', async () => {
  const result = await run(['--resume', resume, '--jd', jd]);
  assert.equal(result.code, 0);
  assert.match(result.stdout, /Score: 89\.5/);
  assert.match(result.stdout, /Matched: React, TypeScript/);
  assert.match(result.stdout, /1\. GraphQL/);
});

test('cli exits 2 when arguments are missing', async () => {
  const result = await run([]);
  assert.equal(result.code, 2);
  assert.match(result.stderr, /Usage: resume-jd-qa/);
});

test('cli names an unknown flag and exits 2 without printing a result', async () => {
  for (const args of [
    ['--bogus'],
    ['--resume', resume, '--jd', jd, '--json', '--bogus']
  ]) {
    const result = await run(args);
    assert.equal(result.code, 2);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr.trim(), 'Unknown argument: --bogus');
  }
});

test('cli exits 1 when an input exceeds MAX_INPUT_BYTES', async () => {
  const result = await run(['--resume', resume, '--jd', jd], {
    MAX_INPUT_BYTES: '10'
  });
  assert.equal(result.code, 1);
  assert.match(result.stderr, /exceeds MAX_INPUT_BYTES \(10\)/);
});

test('cli exits 1 with aggregated errors on invalid configuration', async () => {
  const result = await run(['--resume', resume, '--jd', jd], {
    LOG_LEVEL: 'verbose'
  });
  assert.equal(result.code, 1);
  assert.match(result.stderr, /LOG_LEVEL: must be one of: debug, info, warn, error/);
});
