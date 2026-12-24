import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  LEVELS,
  POINTS_BY_LEVEL,
  QuestionResponseSchema,
  ReviewIndexSchema,
  ReviewTopicSchema,
  StageFileSchema,
} from '../content/schema';
import { acceptedResponses, gradeQuestion } from '../shared/grading';
import { toPublicQuestion } from '../shared/public-question';
import { STAGES } from '../shared/stages';
import { PRIVATE_QUESTION_FIELDS } from '../shared/types';
import type { ChallengeQuestion, QuestionResponse, ReviewExercise } from '../shared/types';

export const QUESTIONS_PER_STAGE = 30;
export const LEVEL_COUNTS = { nhan_biet: 8, thong_hieu: 8, van_dung: 10, van_dung_cao: 4 } as const;
export const TOPIC_COUNT = 13;
export const LESSON_COUNT = 73;

export interface FileReport {
  file: string;
  items: number;
  errors: string[];
}

type Gradable = ChallengeQuestion | ReviewExercise;

/** Tạo một câu trả lời hợp lệ về hình dạng nhưng khác đáp án, để chắc chắn hàm chấm trả về Sai. */
export function makeWrongResponse(q: Gradable): QuestionResponse | null {
  const other = <T>(list: readonly T[], not: T) => list.find((x) => x !== not);
  switch (q.type) {
    case 'single_choice': {
      const id = other(q.options.map((o) => o.id), q.answer.optionId);
      return id ? { type: q.type, optionId: id } : null;
    }
    case 'multi_choice': {
      const chosen = new Set(q.answer.optionIds);
      const missing = q.options.find((o) => !chosen.has(o.id));
      const optionIds = missing ? [...q.answer.optionIds, missing.id] : q.answer.optionIds.slice(1);
      return optionIds.length > 0 ? { type: q.type, optionIds } : null;
    }
    case 'numeric': {
      const [key, value] = Object.entries(q.answer.values)[0] ?? [];
      if (key === undefined || value === undefined) return null;
      const digits = value.replace(/[\s.]/g, '');
      const wrong = /^\d+$/.test(digits) ? String(BigInt(digits) + 1n) : `${value}1`;
      return { type: q.type, values: { ...q.answer.values, [key]: wrong } };
    }
    case 'true_false': {
      const [key, value] = Object.entries(q.answer.values)[0] ?? [];
      if (key === undefined) return null;
      return { type: q.type, values: { ...q.answer.values, [key]: !value } };
    }
    case 'matching': {
      const [first, ...rest] = q.answer.pairs;
      if (!first) return null;
      const rightId = other(q.right.map((r) => r.id), first.rightId);
      return rightId ? { type: q.type, pairs: [{ leftId: first.leftId, rightId }, ...rest] } : null;
    }
    case 'classify': {
      const [key, group] = Object.entries(q.answer.assignment)[0] ?? [];
      const wrongGroup = other(q.groups.map((g) => g.id), group);
      if (key === undefined || !wrongGroup) return null;
      return { type: q.type, assignment: { ...q.answer.assignment, [key]: wrongGroup } };
    }
    case 'ordering': {
      const [a, b, ...rest] = q.answer.order;
      return a && b ? { type: q.type, order: [b, a, ...rest] } : null;
    }
    case 'fix_error': {
      const stepId = other(q.steps.map((s) => s.id), q.answer.stepId);
      return stepId ? { type: q.type, stepId, value: q.answer.value } : null;
    }
    case 'digit_cards': {
      const digits = [...q.answer.value];
      const i = digits.findIndex((d) => d !== digits[0]);
      if (i === -1) return null;
      [digits[0], digits[i]] = [digits[i] as string, digits[0] as string];
      return { type: q.type, value: digits.join('') };
    }
    case 'compare_sign': {
      const [key, sign] = Object.entries(q.answer.signs)[0] ?? [];
      if (key === undefined) return null;
      return { type: q.type, signs: { ...q.answer.signs, [key]: sign === '<' ? '>' : '<' } };
    }
  }
}

function collectKeys(value: unknown, keys = new Set<string>()): Set<string> {
  if (Array.isArray(value)) value.forEach((item) => collectKeys(item, keys));
  else if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      keys.add(key);
      collectKeys(child, keys);
    }
  }
  return keys;
}

/** Kiểm tra chấm điểm của một câu: đáp án đúng → Đúng, một câu trả lời sai → Sai. */
export function checkGrading(q: Gradable): string[] {
  const errors: string[] = [];
  for (const correct of acceptedResponses(q)) {
    if (!QuestionResponseSchema.safeParse(correct).success) errors.push(`${q.id}: đáp án không đúng hình dạng câu trả lời`);
    if (!gradeQuestion(q, correct)) errors.push(`${q.id}: nộp đáp án ${JSON.stringify(correct)} nhưng bị chấm Sai`);
  }
  const wrong = makeWrongResponse(q);
  if (!wrong) errors.push(`${q.id}: không tạo được câu trả lời sai (câu chỉ có một lựa chọn?)`);
  else if (!QuestionResponseSchema.safeParse(wrong).success) errors.push(`${q.id}: câu trả lời sai tự sinh không hợp lệ`);
  else if (gradeQuestion(q, wrong)) errors.push(`${q.id}: câu trả lời sai vẫn được chấm Đúng`);
  return errors;
}

const formatZodError = (error: { issues: ReadonlyArray<{ path: PropertyKey[]; message: string }> }) =>
  error.issues.slice(0, 10).map((i) => `schema ${i.path.join('.')}: ${i.message}`);

function readJson(path: string): unknown {
  return JSON.parse(readFileSync(path, 'utf8'));
}

export function checkStageData(data: unknown, file: string): FileReport {
  const parsed = StageFileSchema.safeParse(data);
  if (!parsed.success) return { file, items: 0, errors: formatZodError(parsed.error) };
  const stage = parsed.data;
  const errors: string[] = [];

  const expectedId = Number(/stage-(\d{2})\.json$/.exec(file)?.[1]);
  if (expectedId && expectedId !== stage.stageId) errors.push(`stageId ${stage.stageId} không khớp tên file`);
  const info = STAGES.find((s) => s.id === stage.stageId);
  if (info && info.badgeTitle !== stage.badgeTitle) errors.push(`badgeTitle khác shared/stages.ts ("${info.badgeTitle}")`);

  if (stage.questions.length !== QUESTIONS_PER_STAGE) {
    errors.push(`có ${stage.questions.length} câu, cần ${QUESTIONS_PER_STAGE}`);
  }
  for (const level of LEVELS) {
    const count = stage.questions.filter((q) => q.level === level).length;
    if (count !== LEVEL_COUNTS[level]) errors.push(`mức ${level} có ${count} câu, cần ${LEVEL_COUNTS[level]}`);
  }
  const positions = stage.questions.map((q) => q.position).sort((a, b) => a - b);
  if (!positions.every((p, i) => p === i + 1)) errors.push('position phải chạy liên tục từ 1');
  const byPosition = [...stage.questions].sort((a, b) => a.position - b.position);
  const levelRank = (q: ChallengeQuestion) => LEVELS.indexOf(q.level);
  if (!byPosition.every((q, i) => i === 0 || levelRank(byPosition[i - 1] as ChallengeQuestion) <= levelRank(q))) {
    errors.push('thứ tự câu phải theo mức Nhận biết → Thông hiểu → Vận dụng → Vận dụng cao');
  }

  for (const q of stage.questions) {
    if (q.points !== POINTS_BY_LEVEL[q.level]) errors.push(`${q.id}: điểm không khớp mức độ`);
    if (q.explanation.trim() === '') errors.push(`${q.id}: thiếu lời giải thích`);
    errors.push(...checkGrading(q));
    const leaked = PRIVATE_QUESTION_FIELDS.filter((key) => collectKeys(toPublicQuestion(q)).has(key));
    if (leaked.length > 0) errors.push(`${q.id}: bản công khai còn ${leaked.join(', ')}`);
  }
  return { file, items: stage.questions.length, errors };
}

export function checkReviewTopicData(data: unknown, file: string): FileReport {
  const parsed = ReviewTopicSchema.safeParse(data);
  if (!parsed.success) return { file, items: 0, errors: formatZodError(parsed.error) };
  const topic = parsed.data;
  const errors: string[] = [];
  const expectedId = Number(/topic-(\d{2})\.json$/.exec(file)?.[1]);
  if (expectedId && expectedId !== topic.topicId) errors.push(`topicId ${topic.topicId} không khớp tên file`);

  const ids = new Set<string>();
  let items = 0;
  for (const lesson of topic.lessons) {
    if (lesson.keyPoints.trim() === '') errors.push(`Bài ${lesson.lessonId}: thiếu kiến thức trọng tâm`);
    if (lesson.exercises.length === 0) errors.push(`Bài ${lesson.lessonId}: chưa có bài tập`);
    for (const ex of lesson.exercises) {
      items += 1;
      if (ids.has(ex.id)) errors.push(`${ex.id}: trùng id`);
      ids.add(ex.id);
      if (Number(ex.id.slice(1, 3)) !== lesson.lessonId) errors.push(`${ex.id}: tiền tố id không khớp Bài ${lesson.lessonId}`);
      if (ex.guide.trim() === '') errors.push(`${ex.id}: thiếu hướng dẫn`);
      errors.push(...checkGrading(ex));
    }
  }
  return { file, items, errors };
}

export function checkReviewIndexData(data: unknown, file: string, reviewDir: string): FileReport {
  const parsed = ReviewIndexSchema.safeParse(data);
  if (!parsed.success) return { file, items: 0, errors: formatZodError(parsed.error) };
  const errors: string[] = [];
  const topics = parsed.data.topics;
  const ids = topics.map((t) => t.topicId).sort((a, b) => a - b);
  if (ids.length !== TOPIC_COUNT || !ids.every((id, i) => id === i + 1)) {
    errors.push(`cần đủ ${TOPIC_COUNT} chủ đề, đánh số 1–${TOPIC_COUNT}`);
  }
  const total = topics.reduce((sum, t) => sum + t.lessonCount, 0);
  if (total !== LESSON_COUNT) errors.push(`tổng số bài là ${total}, cần ${LESSON_COUNT}`);
  for (const t of topics) {
    if (t.lastLesson - t.firstLesson + 1 !== t.lessonCount) errors.push(`chủ đề ${t.topicId}: lessonCount không khớp khoảng bài`);
    const topicFile = join(reviewDir, `topic-${String(t.topicId).padStart(2, '0')}.json`);
    if (t.available !== existsSync(topicFile)) {
      errors.push(`chủ đề ${t.topicId}: available=${t.available} nhưng file ${existsSync(topicFile) ? 'có' : 'không có'}`);
      continue;
    }
    if (!t.available) continue;
    const parsed = ReviewTopicSchema.safeParse(readJson(topicFile));
    const lessonIds = parsed.success ? parsed.data.lessons.map((l) => l.lessonId) : [];
    const expected = Array.from({ length: t.lessonCount }, (_, i) => t.firstLesson + i);
    if (lessonIds.join() !== expected.join()) {
      errors.push(`chủ đề ${t.topicId}: file cần đủ Bài ${t.firstLesson}–${t.lastLesson} theo thứ tự`);
    }
  }
  return { file, items: topics.length, errors };
}

/** Kiểm tra mọi file nội dung có mặt trong thư mục `content`. */
export function checkContent(contentDir: string): FileReport[] {
  const reports: FileReport[] = [];
  const stageDir = join(contentDir, 'stages');
  const reviewDir = join(contentDir, 'review');
  const list = (dir: string, pattern: RegExp) =>
    existsSync(dir) ? readdirSync(dir).filter((f) => pattern.test(f)).sort() : [];

  const safeRead = (path: string, file: string, check: (data: unknown) => FileReport) => {
    try {
      reports.push(check(readJson(path)));
    } catch (error) {
      reports.push({ file, items: 0, errors: [`không đọc được JSON: ${(error as Error).message}`] });
    }
  };

  for (const f of list(stageDir, /^stage-\d{2}\.json$/)) {
    const file = `stages/${f}`;
    safeRead(join(stageDir, f), file, (data) => checkStageData(data, file));
  }
  for (const f of list(reviewDir, /^topic-\d{2}\.json$/)) {
    const file = `review/${f}`;
    safeRead(join(reviewDir, f), file, (data) => checkReviewTopicData(data, file));
  }
  const indexPath = join(reviewDir, 'index.json');
  if (existsSync(indexPath)) {
    safeRead(indexPath, 'review/index.json', (data) => checkReviewIndexData(data, 'review/index.json', reviewDir));
  }
  return reports;
}

export const CONTENT_DIR = resolve(fileURLToPath(new URL('../content', import.meta.url)));

function main(): void {
  const reports = checkContent(CONTENT_DIR);
  let failed = 0;
  for (const r of reports) {
    const status = r.errors.length === 0 ? 'OK ' : 'LỖI';
    console.log(`${status} ${r.file} (${r.items} mục)`);
    for (const e of r.errors) console.log(`     - ${e}`);
    failed += r.errors.length;
  }
  if (reports.length === 0) console.log('Chưa có file nội dung nào.');
  console.log(failed === 0 ? `\nĐạt: ${reports.length} file.` : `\nCó ${failed} lỗi.`);
  process.exit(failed === 0 ? 0 : 1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
