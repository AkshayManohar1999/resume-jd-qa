import { parseDocument, evidenceFor } from './parse.js';
import { extractRequiredSkills, rankGaps, scoreOverlap } from './score.js';

export async function analyze(input) {
  if (input === null || typeof input !== 'object') {
    throw new TypeError('input must be an object');
  }
  const resume = parseDocument(input.resumeText, 'resume');
  const jobDescription = parseDocument(input.jobDescriptionText, 'job description');
  const requiredSkills = extractRequiredSkills(jobDescription.text);
  const overlap = scoreOverlap(requiredSkills, resume.skills);
  const gaps = rankGaps(requiredSkills, resume.skills);
  const matched = overlap.matched.map((entry) => ({
    skill: entry.skill,
    requirement: entry.requirement,
    mentions: entry.mentions,
    weight: entry.weight,
    evidence: evidenceFor(resume.text, entry.skill)
  }));

  if (input.llm !== undefined && input.llm !== null) {
    if (typeof input.llm.explainGaps !== 'function') {
      throw new TypeError('llm must provide explainGaps(gaps)');
    }
    const explanations = await input.llm.explainGaps(gaps);
    if (!Array.isArray(explanations)) {
      throw new TypeError('llm.explainGaps must return an array');
    }
    const bySkill = new Map(
      explanations.map((entry) => [entry.skill, entry.explanation])
    );
    for (const gap of gaps) {
      if (bySkill.has(gap.skill)) gap.explanation = bySkill.get(gap.skill);
    }
  }

  return {
    score: overlap.score,
    coverage: overlap.coverage,
    matchedWeight: overlap.matchedWeight,
    totalWeight: overlap.totalWeight,
    requiredSkills: requiredSkills,
    resumeSkills: resume.skills,
    matched: matched,
    gaps: gaps,
    summary:
      'Matched ' +
      matched.length +
      ' of ' +
      requiredSkills.length +
      ' named skills with a weighted score of ' +
      overlap.score +
      '.'
  };
}
