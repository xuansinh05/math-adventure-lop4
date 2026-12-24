import { Hono } from 'hono';
import type { BadgeId } from '../../shared/rules/badges';
import type { MeResponse } from '../../shared/api';
import { totalStars, totalXp } from '../../shared/rules/scoring';
import { requireStudent, type AppEnv } from '../context';
import { currentStageId, loadStudentProgress } from '../progress-view';
import { toProfile } from './student';

export function createMeRoutes() {
  return new Hono<AppEnv>().get('/', requireStudent, async (c) => {
    const student = c.get('student');
    const { repo } = c.get('deps');
    const [{ progress, stages }, badges] = await Promise.all([
      loadStudentProgress(repo, student.id),
      repo.listBadges(student.id),
    ]);
    const list = [...progress.values()];
    const body: MeResponse = {
      student: toProfile(student),
      xp: totalXp(list),
      stars: totalStars(list),
      badges: badges.map((b) => ({ id: b.badgeId as BadgeId, earnedAt: b.earnedAt.toISOString() })),
      stages,
      completedCount: stages.filter((s) => s.status === 'completed').length,
      currentStageId: currentStageId(stages),
    };
    c.header('Cache-Control', 'no-store');
    return c.json(body);
  });
}
