import { describe, expect, it } from 'vitest';
import type { StageSummary } from '../../../shared/api';
import { getStage } from '../../../shared/stages';
import { blockedMessage, needsMoreCorrect, stageAriaLabel, statusText } from './stage-labels';

function summary(over: Partial<StageSummary>): StageSummary {
  return {
    id: 2,
    status: 'open',
    available: true,
    stars: 0,
    bestCorrect: 0,
    bestScore: 0,
    attemptCount: 0,
    questionCount: 30,
    passThreshold: 20,
    hasInProgress: false,
    ...over,
  };
}

const stage2 = getStage(2)!;

describe('nhãn chặng trên bản đồ', () => {
  it('mô tả trạng thái bằng chữ', () => {
    expect(statusText(summary({}))).toBe('đang mở');
    expect(statusText(summary({ status: 'completed' }))).toBe('đã hoàn thành');
    expect(statusText(summary({ status: 'locked' }))).toBe('chưa mở khóa');
    expect(statusText(summary({ status: 'locked', available: false }))).toBe('sắp mở');
  });

  it('aria-label đầy đủ, ghi rõ cần 20 câu đúng khi có sao nhưng chưa đạt', () => {
    expect(stageAriaLabel(stage2, summary({ stars: 1, hasInProgress: true }))).toBe(
      'Chặng 2: Góc kỳ diệu, đang mở, 1 sao, cần 20 câu đúng để hoàn thành, có lượt đang làm dở',
    );
    expect(needsMoreCorrect(summary({ status: 'completed', stars: 2 }))).toBe(false);
  });

  it('nhắc mở khóa khi bấm chặng bị khóa hoặc chưa có nội dung', () => {
    expect(blockedMessage(summary({ status: 'locked' }))).toBe('Hoàn thành Chặng 1 để mở khóa chặng này nhé!');
    expect(blockedMessage(summary({ status: 'locked', available: false }))).toBe(
      'Chặng 2 sắp mở. Em hoàn thành Chặng 1 trước nhé!',
    );
    expect(blockedMessage(summary({ available: false }))).toBe('Chặng 2 đang được chuẩn bị, em quay lại sau nhé!');
    expect(blockedMessage(summary({}))).toBeNull();
  });
});
