import { defineEnv } from '@akshaymanohar/envguard';

export const config = defineEnv({
  LOG_LEVEL: {
    default: 'info',
    validate: (v) => {
      if (!['debug', 'info', 'warn', 'error'].includes(v)) {
        throw new Error('must be one of: debug, info, warn, error');
      }
      return v;
    }
  },
  LLM_MODE: {
    default: 'fixture',
    choices: ['fixture', 'custom']
  },
  MAX_INPUT_BYTES: {
    default: 200000,
    type: 'number'
  }
});
