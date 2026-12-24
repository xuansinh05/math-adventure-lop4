import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { StageFileSchema } from '../content/schema';
import { toPublicQuestion } from '../shared/public-question';
import type { ChallengeQuestion } from '../shared/types';
import { createServerSupabase } from '../server/db';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const STAGES_DIR = join(ROOT, 'content/stages');

/** Hàng của bảng questions; không có cột is_hidden để không ghi đè lựa chọn ẩn/hiện của giáo viên. */
export function questionToRow(q: ChallengeQuestion) {
  return {
    id: q.id,
    stage_id: q.stageId,
    level: q.level,
    position: q.position,
    points: q.points,
    type: q.type,
    prompt: toPublicQuestion(q),
    answer: q.answer,
    explanation: q.explanation,
    explanation_source: q.explanationSource,
    topic: q.topic,
    sgk_lesson: q.sgkLesson ?? null,
    updated_at: new Date().toISOString(),
  };
}

export function loadStageQuestions(dir = STAGES_DIR): ChallengeQuestion[] {
  if (!existsSync(dir)) return [];
  const files = readdirSync(dir).filter((f) => /^stage-\d{2}\.json$/.test(f)).sort();
  return files.flatMap((file) => {
    const parsed = StageFileSchema.safeParse(JSON.parse(readFileSync(join(dir, file), 'utf8')));
    if (!parsed.success) throw new Error(`${file} không đúng schema: ${parsed.error.message}`);
    return parsed.data.questions;
  });
}

async function seedQuestions(): Promise<void> {
  const questions = loadStageQuestions();
  if (questions.length === 0) {
    console.log('db:seed – chưa có file content/stages/stage-*.json nào.');
    return;
  }
  const db = createServerSupabase();
  const { error } = await db.from('questions').upsert(questions.map(questionToRow), { onConflict: 'id' });
  if (error) throw new Error(`Nạp câu hỏi thất bại: ${error.message}`);
  const byStage = new Map<number, number>();
  for (const q of questions) byStage.set(q.stageId, (byStage.get(q.stageId) ?? 0) + 1);
  const summary = [...byStage].map(([stage, count]) => `Chặng ${stage}: ${count} câu`).join(', ');
  console.log(`db:seed – đã nạp ${questions.length} câu hỏi (${summary}).`);
}

async function main(): Promise<void> {
  const envFile = join(ROOT, '.env');
  if (existsSync(envFile)) process.loadEnvFile(envFile);
  await seedQuestions();
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
