import { Lock, Play, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import type { StageDetailResponse } from '../../../shared/api';
import { Button, Dialog } from '../../components/ui';

export function StageActions({ detail }: { detail: StageDetailResponse }) {
  const navigate = useNavigate();
  const [confirmRestart, setConfirmRestart] = useState(false);
  const { stage, inProgress } = detail;
  const quizPath = `/chang/${stage.id}/lam-bai`;

  if (!stage.available) {
    return (
      <p className="flex items-center gap-2 rounded-lg bg-surface-sunken px-4 py-3 text-lg font-semibold text-ink">
        <Lock className="size-5" aria-hidden="true" /> Chặng này sắp mở. Em quay lại sau nhé!
      </p>
    );
  }

  const playIcon = <Play className="size-6 fill-current" aria-hidden="true" />;

  if (inProgress) {
    return (
      <div className="flex flex-col gap-3">
        <Button variant="adventure" size="lg" icon={playIcon} className="w-full rounded-pill" onClick={() => navigate(quizPath)}>
          LÀM TIẾP · Câu {Math.min(inProgress.answeredCount + 1, inProgress.totalCount)}/{inProgress.totalCount}
        </Button>
        <Button
          variant="secondary"
          size="lg"
          icon={<RotateCcw className="size-5" aria-hidden="true" />}
          onClick={() => setConfirmRestart(true)}
        >
          LÀM LẠI TỪ ĐẦU
        </Button>
        <Dialog
          open={confirmRestart}
          onClose={() => setConfirmRestart(false)}
          title="Làm lại từ đầu?"
          description={`Lượt đang làm dở (${inProgress.answeredCount}/${inProgress.totalCount} câu) sẽ bị hủy và không được tính. Em có chắc không?`}
          actions={
            <>
              <Button variant="ghost" onClick={() => setConfirmRestart(false)}>
                Không, làm tiếp
              </Button>
              <Button variant="adventure" onClick={() => navigate(`${quizPath}?lam-lai=1`)}>
                Làm lại từ đầu
              </Button>
            </>
          }
        />
      </div>
    );
  }

  const replay = stage.attemptCount > 0;
  return (
    <Button
      variant="adventure"
      size="lg"
      icon={replay ? <RotateCcw className="size-6" aria-hidden="true" /> : playIcon}
      className="w-full rounded-pill sm:w-auto sm:min-w-80"
      onClick={() => navigate(quizPath)}
    >
      {replay ? 'LÀM LẠI' : 'BẮT ĐẦU THỬ THÁCH'}
    </Button>
  );
}
