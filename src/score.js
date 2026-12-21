import { ADJACENT_SKILLS, SKILL_ALIASES } from './skills.js';
import { countMentions, extractSkills } from './parse.js';

function requirementFor(jobDescriptionText, skill) {
  const aliases = SKILL_ALIASES[skill];
  const lines = jobDescriptionText
    .split(/\r?\n|(?<=[.!?])\s+/)
    .filter((line) => countMentions(line, aliases) > 0);
  let preferred = false;
  for (const line of lines) {
    if (/\b(required|must|essential|minimum)\b/i.test(line)) return 'required';
    if (/\b(preferred|nice to have|bonus|plus)\b/i.test(line)) preferred = true;
  }
  return preferred ? 'preferred' : 'mentioned';
}

export function extractRequiredSkills(jobDescriptionText) {
  return extractSkills(jobDescriptionText)
    .map((entry) => {
      const requirement = requirementFor(jobDescriptionText, entry.skill);
      let weight = 1 + Math.min(entry.mentions - 1, 3) * 0.25;
      if (requirement === 'required') weight += 1;
      if (requirement === 'preferred') weight -= 0.5;
      weight = Math.max(0.5, Math.round(weight * 100) / 100);
      return {
        skill: entry.skill,
        mentions: entry.mentions,
        requirement: requirement,
        weight: weight
      };
    })
    .sort((a, b) => {
      if (b.weight !== a.weight) return b.weight - a.weight;
      return a.skill.localeCompare(b.skill);
    });
}

function resumeSkillSet(resumeSkills) {
  return new Set(
    resumeSkills.map((entry) => (typeof entry === 'string' ? entry : entry.skill))
  );
}

export function scoreOverlap(requiredSkills, resumeSkills) {
  const present = resumeSkillSet(resumeSkills);
  const matched = requiredSkills.filter((entry) => present.has(entry.skill));
  const missing = requiredSkills.filter((entry) => !present.has(entry.skill));
  const totalWeight = requiredSkills.reduce((sum, entry) => sum + entry.weight, 0);
  const matchedWeight = matched.reduce((sum, entry) => sum + entry.weight, 0);
  return {
    score: totalWeight === 0 ? 0 : Math.round((matchedWeight / totalWeight) * 1000) / 10,
    coverage:
      requiredSkills.length === 0
        ? 0
        : Math.round((matched.length / requiredSkills.length) * 1000) / 10,
    matched: matched,
    missing: missing,
    matchedWeight: Math.round(matchedWeight * 100) / 100,
    totalWeight: Math.round(totalWeight * 100) / 100
  };
}

export function rankGaps(requiredSkills, resumeSkills) {
  const present = resumeSkillSet(resumeSkills);
  const missing = requiredSkills.filter((entry) => !present.has(entry.skill));
  return missing
    .slice()
    .sort((a, b) => {
      if (b.weight !== a.weight) return b.weight - a.weight;
      if (b.mentions !== a.mentions) return b.mentions - a.mentions;
      return a.skill.localeCompare(b.skill);
    })
    .map((entry) => {
      const adjacent = (ADJACENT_SKILLS[entry.skill] || []).filter((skill) =>
        present.has(skill)
      );
      const mentionWord = entry.mentions === 1 ? 'time' : 'times';
      let rationale =
        entry.skill +
        ' is ' +
        entry.requirement +
        ' and mentioned ' +
        entry.mentions +
        ' ' +
        mentionWord +
        ' in the job description.';
      if (adjacent.length > 0) {
        rationale += ' Adjacent evidence already present: ' + adjacent.join(', ') + '.';
      } else {
        rationale += ' No adjacent skill from the dictionary was found.';
      }
      rationale +=
        ' Add evidence only where the experience is real; otherwise treat this as a learning target.';
      return {
        skill: entry.skill,
        requirement: entry.requirement,
        mentions: entry.mentions,
        weight: entry.weight,
        adjacentSkills: adjacent,
        rationale: rationale
      };
    });
}
