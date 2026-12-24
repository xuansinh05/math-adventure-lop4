import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { PublicQuestionOf } from '../../../../shared/types';
import { ChoiceQuestion } from './ChoiceQuestion';

const question: PublicQuestionOf<'single_choice'> = {
  id: 's01-q30',
  stageId: 1,
  level: 'van_dung_cao',
  points: 50,
  position: 30,
  type: 'single_choice',
  prompt: { text: 'Chọn đáp án' },
  options: [
    { id: 'a', text: '850 quyển' },
    { id: 'b', text: '950 quyển' },
  ],
  topic: 'Tổng hợp',
};

describe('ChoiceQuestion', () => {
  it('thêm chữ cái và chọn được bằng bàn phím', async () => {
    const onChange = vi.fn();
    render(<ChoiceQuestion question={question} value={null} onChange={onChange} />);
    expect(screen.getByText('A')).toBeInTheDocument();
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledWith({ type: 'single_choice', optionId: 'a' });
  });
});
