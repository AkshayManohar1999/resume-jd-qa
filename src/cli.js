#!/usr/bin/env node

import { readFile } from 'node:fs/promises';
import { analyze } from './analyze.js';
import { createLLMClient } from './llm.js';

let config;
try {
  const loaded = await import('./config.js');
  config = loaded.config;
} catch (error) {
  if (error && error.name === 'EnvValidationError' && Array.isArray(error.errors)) {
    console.error(error.errors.join('\n'));
    process.exit(1);
  }
  throw error;
}

function parseArgs(argv) {
  const args = { json: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--json') {
      args.json = true;
    } else if (arg === '--resume') {
      args.resume = argv[i + 1];
      i += 1;
    } else if (arg === '--jd') {
      args.jd = argv[i + 1];
      i += 1;
    } else {
      return { error: 'Unknown argument: ' + arg };
    }
  }
  return args;
}

async function readLimited(path, label) {
  const buffer = await readFile(path);
  const limit = Number(config.MAX_INPUT_BYTES);
  if (buffer.byteLength > limit) {
    throw new Error(label + ' exceeds MAX_INPUT_BYTES (' + limit + ')');
  }
  return buffer.toString('utf8');
}

const args = parseArgs(process.argv.slice(2));

if (args.error) {
  console.error(args.error);
  process.exitCode = 2;
} else if (args.resume === undefined || args.jd === undefined) {
  console.error(
    'Usage: resume-jd-qa --resume examples/resume.txt --jd examples/jd.txt [--json]'
  );
  process.exitCode = 2;
} else {
  try {
    const resumeText = await readLimited(args.resume, 'Resume');
    const jobDescriptionText = await readLimited(args.jd, 'Job description');
    const llm =
      config.LLM_MODE === 'fixture' ? createLLMClient({ mode: 'fixture' }) : null;
    const result = await analyze({
      resumeText: resumeText,
      jobDescriptionText: jobDescriptionText,
      llm: llm
    });
    if (args.json) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      console.log('Score: ' + result.score);
      console.log('Coverage: ' + result.coverage + '%');
      console.log(
        'Matched: ' +
          (result.matched.length === 0
            ? 'none'
            : result.matched.map((entry) => entry.skill).join(', '))
      );
      console.log('Gaps:');
      if (result.gaps.length === 0) console.log('none');
      result.gaps.forEach((gap, index) => {
        console.log(index + 1 + '. ' + gap.skill + ' — ' + gap.rationale);
      });
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
