import { SKILL_ALIASES } from './skills.js';

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function countMentions(text, aliases) {
  const ordered = aliases.slice().sort((a, b) => b.length - a.length);
  const pattern = ordered.map(escapeRegExp).join('|');
  const regex = new RegExp(
    '(?<![A-Za-z0-9+#.])(?:' + pattern + ')(?![A-Za-z0-9+#])',
    'gi'
  );
  const matches = text.match(regex);
  return matches === null ? 0 : matches.length;
}

export function extractSkills(text) {
  if (typeof text !== 'string') {
    throw new TypeError('text must be a string');
  }
  const found = [];
  for (const entry of Object.entries(SKILL_ALIASES)) {
    const mentions = countMentions(text, entry[1]);
    if (mentions > 0) found.push({ skill: entry[0], mentions: mentions });
  }
  found.sort((a, b) => {
    if (b.mentions !== a.mentions) return b.mentions - a.mentions;
    return a.skill.localeCompare(b.skill);
  });
  return found;
}

export function splitSentences(text) {
  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}

export function evidenceFor(text, skill) {
  const aliases = SKILL_ALIASES[skill];
  if (aliases === undefined) return [];
  return splitSentences(text)
    .filter((sentence) => countMentions(sentence, aliases) > 0)
    .slice(0, 3);
}

export function parseDocument(text, kind) {
  if (typeof text !== 'string' || text.trim().length === 0) {
    throw new TypeError(kind + ' text must be a non-empty string');
  }
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  const sections = lines
    .filter((line) => /^#{1,6}\s+/.test(line) || /^[A-Z][A-Za-z ]{2,30}:$/.test(line))
    .map((line) => line.replace(/^#{1,6}\s+/, '').replace(/:$/, ''));
  return {
    kind: kind,
    text: text,
    lines: lines,
    sections: sections,
    sentences: splitSentences(text),
    skills: extractSkills(text)
  };
}
