import type { StageSummary } from '../../../shared/api';
import type { StageInfo } from '../../../shared/stages';

export function statusText(summary: StageSummary): string {
  if (!summary.available && summary.status !== 'completed') return 'sắp mở';
  if (summary.status === 'completed') return 'đã hoàn thành';
  if (summary.status === 'open') return 'đang mở';
  return 'chưa mở khóa';
}

/** Có sao nhưng chưa đạt ngưỡng hoàn thành. */
export function needsMoreCorrect(summary: StageSummary): boolean {
  return summary.status === 'open' && summary.stars > 0;
}

export function stageAriaLabel(stage: StageInfo, summary: StageSummary): string {
  const parts = [`Chặng ${stage.id}: ${stage.displayName}`, statusText(summary), `${summary.stars} sao`];
  if (needsMoreCorrect(summary)) parts.push(`cần ${summary.passThreshold} câu đúng để hoàn thành`);
  if (summary.hasInProgress) parts.push('có lượt đang làm dở');
  return parts.join(', ');
}

/** Lời nhắc khi bấm vào chặng chưa vào được; null nếu vào được. */
export function blockedMessage(summary: StageSummary): string | null {
  if (summary.status === 'locked') {
    return summary.available
      ? `Hoàn thành Chặng ${summary.id - 1} để mở khóa chặng này nhé!`
      : `Chặng ${summary.id} sắp mở. Em hoàn thành Chặng ${summary.id - 1} trước nhé!`;
  }
  if (!summary.available) return `Chặng ${summary.id} đang được chuẩn bị, em quay lại sau nhé!`;
  return null;
}
