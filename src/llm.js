export class FixtureLLM {
  constructor(responses) {
    this.responses = responses || {};
  }

  async explainGaps(gaps) {
    return gaps.map((gap) => ({
      skill: gap.skill,
      explanation:
        this.responses[gap.skill] !== undefined
          ? this.responses[gap.skill]
          : gap.rationale
    }));
  }

  async complete(prompt) {
    if (typeof prompt !== 'string' || prompt.length === 0) {
      throw new TypeError('prompt must be a non-empty string');
    }
    return 'Fixture response: ' + prompt.slice(0, 120);
  }
}

export class CallbackLLM {
  constructor(handler) {
    if (
      handler === null ||
      typeof handler !== 'object' ||
      typeof handler.explainGaps !== 'function' ||
      typeof handler.complete !== 'function'
    ) {
      throw new TypeError(
        'handler must provide explainGaps(gaps) and complete(prompt) functions'
      );
    }
    this.handler = handler;
  }

  async explainGaps(gaps) {
    return this.handler.explainGaps(gaps);
  }

  async complete(prompt) {
    return this.handler.complete(prompt);
  }
}

export function createLLMClient(options) {
  const settings = options || {};
  const mode = settings.mode || 'fixture';
  if (mode === 'fixture') return new FixtureLLM(settings.responses);
  if (mode === 'custom') return new CallbackLLM(settings.handler);
  throw new Error('Unknown LLM mode: ' + mode);
}
