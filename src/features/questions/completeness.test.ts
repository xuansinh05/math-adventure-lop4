import { describe, expect, it } from 'vitest';
import type { PublicQuestion } from '../../../shared/types';
import { isResponseComplete } from './completeness';

const numeric: PublicQuestion = {
  id: 's01-q02',
  stageId: 1,
  level: 'nhan_biet',
  points: 10,
  position: 2,
  type: 'numeric',
  prompt: { text: 'Điền số' },
  fields: [{ id: 'v' }],
  topic: 'Số',
};

describe('isResponseComplete', () => {
  it('numeric cần điền đủ ô', () => {
    expect(isResponseComplete(numeric, { type: 'numeric', values: { v: '' } })).toBe(false);
    expect(isResponseComplete(numeric, { type: 'numeric', values: { v: '6000' } })).toBe(true);
  });
});
