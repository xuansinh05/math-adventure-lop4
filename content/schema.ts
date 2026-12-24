import { z } from 'zod';

// ---------------------------------------------------------------------------
// Khối dùng chung
// ---------------------------------------------------------------------------

export const LEVELS = ['nhan_biet', 'thong_hieu', 'van_dung', 'van_dung_cao'] as const;
export const LevelSchema = z.enum(LEVELS);

/** Điểm theo mức độ: Nhận biết 10, Thông hiểu 20, Vận dụng 30, Vận dụng cao 50. */
export const POINTS_BY_LEVEL = {
  nhan_biet: 10,
  thong_hieu: 20,
  van_dung: 30,
  van_dung_cao: 50,
} as const satisfies Record<(typeof LEVELS)[number], number>;
export const PointsSchema = z.literal([10, 20, 30, 50]);

export const QUESTION_TYPES = [
  'single_choice',
  'multi_choice',
  'numeric',
  'true_false',
  'matching',
  'classify',
  'ordering',
  'fix_error',
  'digit_cards',
  'compare_sign',
] as const;
export const QuestionTypeSchema = z.enum(QUESTION_TYPES);

const Id = z.string().min(1).max(40);
const Text = z.string().min(1);

/** Dữ liệu để vẽ hình SVG bằng code; `kind` là tên thành phần trong src/figures. */
export const FigureSchema = z.object({
  kind: z.string().min(1),
  props: z.record(z.string(), z.unknown()),
  alt: z.string().min(1).optional(),
});

export const PromptSchema = z.object({
  text: Text,
  /** Đoạn dẫn nhiều dòng (bài toán có lời văn, bảng số liệu dạng chữ...). */
  context: z.string().min(1).optional(),
});

const LabeledItem = z.object({ id: Id, text: Text, figure: FigureSchema.optional() });

export const CompareSignSchema = z.enum(['<', '>', '=']);

// ---------------------------------------------------------------------------
// Đáp án (cũng là hình dạng câu trả lời học sinh gửi lên)
// ---------------------------------------------------------------------------

export const AnswerShapes = {
  single_choice: { optionId: Id },
  multi_choice: { optionIds: z.array(Id).min(1) },
  /** Mỗi ô một giá trị dạng chuỗi chuẩn hóa, ví dụ "6000", "3/4". */
  numeric: { values: z.record(Id, z.string().min(1)) },
  true_false: { values: z.record(Id, z.boolean()) },
  matching: { pairs: z.array(z.object({ leftId: Id, rightId: Id })).min(1) },
  classify: { assignment: z.record(Id, Id) },
  ordering: { order: z.array(Id).min(2) },
  /** `value`: số đúng (chế độ numeric) hoặc id phương án đúng (chế độ choice). */
  fix_error: { stepId: Id, value: z.string().min(1) },
  /** Số tạo thành, viết liền các chữ số, ví dụ "4320". */
  digit_cards: { value: z.string().regex(/^\d+$/) },
  compare_sign: { signs: z.record(Id, CompareSignSchema) },
} as const;

// ---------------------------------------------------------------------------
// Phần công khai của từng dạng (gửi xuống trình duyệt được)
// ---------------------------------------------------------------------------

const BodyShapes = {
  single_choice: { options: z.array(LabeledItem).min(2) },
  multi_choice: { options: z.array(LabeledItem).min(2) },
  numeric: {
    fields: z
      .array(
        z.object({
          id: Id,
          /** Nhãn của ô, ví dụ "Hàng nghìn" hoặc "Bước 1". */
          label: z.string().min(1).optional(),
          prefix: z.string().min(1).optional(),
          suffix: z.string().min(1).optional(),
        }),
      )
      .min(1),
  },
  true_false: { statements: z.array(z.object({ id: Id, text: Text })).min(1) },
  matching: {
    left: z.array(LabeledItem).min(2),
    right: z.array(LabeledItem).min(2),
  },
  classify: {
    items: z.array(LabeledItem).min(2),
    groups: z.array(z.object({ id: Id, label: Text })).min(2),
  },
  ordering: {
    items: z.array(LabeledItem).min(2),
    /** Ví dụ "Từ bé đến lớn". */
    orderLabel: z.string().min(1).optional(),
  },
  fix_error: {
    steps: z.array(z.object({ id: Id, text: Text })).min(2),
    correction: z.discriminatedUnion('mode', [
      z.object({ mode: z.literal('numeric'), label: z.string().min(1).optional() }),
      z.object({ mode: z.literal('choice'), options: z.array(LabeledItem).min(2) }),
    ]),
  },
  digit_cards: {
    cards: z.array(z.object({ id: Id, digit: z.string().regex(/^\d$/) })).min(2),
    slots: z.number().int().min(1).max(12),
  },
  compare_sign: {
    pairs: z.array(z.object({ id: Id, left: Text, right: Text })).min(1),
  },
} as const;

// ---------------------------------------------------------------------------
// Câu Thử thách
// ---------------------------------------------------------------------------

export const QUESTION_ID_PATTERN = /^s(0[1-9]|1[01])-q\d{2}$/;

const ChallengeBase = {
  id: z.string().regex(QUESTION_ID_PATTERN, 'id phải có dạng s01-q07'),
  stageId: z.number().int().min(1).max(11),
  level: LevelSchema,
  points: PointsSchema,
  position: z.number().int().min(1),
  prompt: PromptSchema,
  figure: FigureSchema.optional(),
  explanation: Text,
  explanationSource: z.enum(['original', 'draft']),
  topic: Text,
  sgkLesson: z.string().min(1).optional(),
};

function challengeVariant<T extends (typeof QUESTION_TYPES)[number]>(type: T) {
  return z.object({
    ...ChallengeBase,
    type: z.literal(type),
    ...BodyShapes[type],
    answer: z.object(AnswerShapes[type]),
  });
}

/**
 * Đáp án `digit_cards` có thể kèm các số khác cũng được chấp nhận (tài liệu gốc ghi
 * "Hệ thống chấp nhận cả hai kết quả"). Chỉ có trong đáp án, không có trong câu trả lời.
 */
const DigitCardsAnswer = z.object({ ...AnswerShapes.digit_cards, alsoAccept: z.array(z.string().regex(/^\d+$/)).optional() });

export const ChallengeQuestionSchema = z
  .discriminatedUnion('type', [
    challengeVariant('single_choice'),
    challengeVariant('multi_choice'),
    challengeVariant('numeric'),
    challengeVariant('true_false'),
    challengeVariant('matching'),
    challengeVariant('classify'),
    challengeVariant('ordering'),
    challengeVariant('fix_error'),
    challengeVariant('digit_cards').extend({ answer: DigitCardsAnswer }),
    challengeVariant('compare_sign'),
  ])
  .superRefine((q, ctx) => {
    if (q.points !== POINTS_BY_LEVEL[q.level]) {
      ctx.addIssue({ code: 'custom', path: ['points'], message: `Mức ${q.level} phải có ${POINTS_BY_LEVEL[q.level]} điểm` });
    }
    if (Number(q.id.slice(1, 3)) !== q.stageId) {
      ctx.addIssue({ code: 'custom', path: ['id'], message: 'Tiền tố id không khớp stageId' });
    }
    checkAnswerReferences(q, ctx);
  });

// ---------------------------------------------------------------------------
// Bài tập Ôn luyện (chấm ở trình duyệt, có thêm hướng dẫn)
// ---------------------------------------------------------------------------

export const EXERCISE_ID_PATTERN = /^b\d{2}-e\d{2}$/;

const ExerciseBase = {
  id: z.string().regex(EXERCISE_ID_PATTERN, 'id phải có dạng b01-e02'),
  prompt: PromptSchema,
  figure: FigureSchema.optional(),
  /** Hướng dẫn ngắn, chỉ hiện sau khi học sinh trả lời. */
  guide: Text,
};

function exerciseVariant<T extends (typeof QUESTION_TYPES)[number]>(type: T) {
  return z.object({
    ...ExerciseBase,
    type: z.literal(type),
    ...BodyShapes[type],
    answer: z.object(AnswerShapes[type]),
  });
}

export const ReviewExerciseSchema = z
  .discriminatedUnion('type', [
    exerciseVariant('single_choice'),
    exerciseVariant('multi_choice'),
    exerciseVariant('numeric'),
    exerciseVariant('true_false'),
    exerciseVariant('matching'),
    exerciseVariant('classify'),
    exerciseVariant('ordering'),
    exerciseVariant('fix_error'),
    exerciseVariant('digit_cards').extend({ answer: DigitCardsAnswer }),
    exerciseVariant('compare_sign'),
  ])
  .superRefine((q, ctx) => checkAnswerReferences(q, ctx));

// ---------------------------------------------------------------------------
// Câu trả lời học sinh gửi lên (API nộp câu kiểm tra bằng schema này)
// ---------------------------------------------------------------------------

function responseVariant<T extends (typeof QUESTION_TYPES)[number]>(type: T) {
  return z.object({ type: z.literal(type), ...AnswerShapes[type] });
}

export const QuestionResponseSchema = z.discriminatedUnion('type', [
  responseVariant('single_choice'),
  responseVariant('multi_choice'),
  responseVariant('numeric'),
  responseVariant('true_false'),
  responseVariant('matching'),
  responseVariant('classify'),
  responseVariant('ordering'),
  responseVariant('fix_error'),
  responseVariant('digit_cards'),
  responseVariant('compare_sign'),
]);

// ---------------------------------------------------------------------------
// File nội dung
// ---------------------------------------------------------------------------

/** content/stages/stage-NN.json */
export const StageFileSchema = z
  .object({
    stageId: z.number().int().min(1).max(11),
    title: Text,
    badgeTitle: Text,
    intro: Text,
    questions: z.array(ChallengeQuestionSchema).min(1),
  })
  .superRefine((stage, ctx) => {
    const ids = new Set<string>();
    const positions = new Set<number>();
    stage.questions.forEach((q, i) => {
      if (q.stageId !== stage.stageId) {
        ctx.addIssue({ code: 'custom', path: ['questions', i, 'stageId'], message: 'stageId khác với chặng' });
      }
      if (ids.has(q.id)) ctx.addIssue({ code: 'custom', path: ['questions', i, 'id'], message: `Trùng id ${q.id}` });
      if (positions.has(q.position)) {
        ctx.addIssue({ code: 'custom', path: ['questions', i, 'position'], message: `Trùng position ${q.position}` });
      }
      ids.add(q.id);
      positions.add(q.position);
    });
  });

export const ReviewLessonSchema = z.object({
  lessonId: z.number().int().min(1).max(73),
  title: Text,
  /** Markdown, công thức viết bằng LaTeX trong $...$. */
  keyPoints: Text,
  exercises: z.array(ReviewExerciseSchema),
});

/** content/review/topic-NN.json */
export const ReviewTopicSchema = z.object({
  topicId: z.number().int().min(1).max(13),
  title: Text,
  lessons: z.array(ReviewLessonSchema).min(1),
});

/** content/review/index.json: thư viện 13 chủ đề, kể cả chủ đề chưa có nội dung. */
export const ReviewIndexSchema = z.object({
  topics: z
    .array(
      z.object({
        topicId: z.number().int().min(1).max(13),
        title: Text,
        /** Bài SGK đầu và cuối của chủ đề, ví dụ Bài 1–6. */
        firstLesson: z.number().int().min(1).max(73),
        lastLesson: z.number().int().min(1).max(73),
        lessonCount: z.number().int().min(1),
        /** Đã có file topic-NN.json để học sinh làm. */
        available: z.boolean(),
      }),
    )
    .min(1),
});

// ---------------------------------------------------------------------------
// Kiểm tra id trong đáp án trỏ đúng tới phần tử có trong câu hỏi
// ---------------------------------------------------------------------------

type AnyQuestion = z.infer<typeof ChallengeQuestionSchema> | z.infer<typeof ReviewExerciseSchema>;
type RefineCtx = { addIssue: (issue: { code: 'custom'; path: PropertyKey[]; message: string }) => void };

function checkAnswerReferences(q: AnyQuestion, ctx: RefineCtx): void {
  const fail = (message: string) => ctx.addIssue({ code: 'custom', path: ['answer'], message });
  const ids = (items: ReadonlyArray<{ id: string }>) => new Set(items.map((item) => item.id));
  const unique = (items: ReadonlyArray<{ id: string }>, what: string) => {
    if (ids(items).size !== items.length) fail(`Trùng id trong ${what}`);
  };
  const sameKeys = (keys: string[], expected: Set<string>, what: string) => {
    if (keys.length !== expected.size || !keys.every((k) => expected.has(k))) {
      fail(`Đáp án phải có đúng một giá trị cho mỗi ${what}`);
    }
  };

  switch (q.type) {
    case 'single_choice':
      unique(q.options, 'options');
      if (!ids(q.options).has(q.answer.optionId)) fail('optionId không có trong options');
      break;
    case 'multi_choice': {
      unique(q.options, 'options');
      const optionIds = ids(q.options);
      if (!q.answer.optionIds.every((id) => optionIds.has(id))) fail('optionIds có id không tồn tại');
      if (new Set(q.answer.optionIds).size !== q.answer.optionIds.length) fail('optionIds bị trùng');
      break;
    }
    case 'numeric':
      unique(q.fields, 'fields');
      sameKeys(Object.keys(q.answer.values), ids(q.fields), 'ô nhập');
      break;
    case 'true_false':
      unique(q.statements, 'statements');
      sameKeys(Object.keys(q.answer.values), ids(q.statements), 'phát biểu');
      break;
    case 'matching': {
      unique(q.left, 'left');
      unique(q.right, 'right');
      const left = ids(q.left);
      const right = ids(q.right);
      if (!q.answer.pairs.every((p) => left.has(p.leftId) && right.has(p.rightId))) {
        fail('pairs có id không tồn tại');
      }
      sameKeys(q.answer.pairs.map((p) => p.leftId), left, 'mục cột trái');
      break;
    }
    case 'classify': {
      unique(q.items, 'items');
      unique(q.groups, 'groups');
      const groups = ids(q.groups);
      sameKeys(Object.keys(q.answer.assignment), ids(q.items), 'thẻ');
      if (!Object.values(q.answer.assignment).every((g) => groups.has(g))) fail('assignment có nhóm không tồn tại');
      break;
    }
    case 'ordering':
      unique(q.items, 'items');
      if (new Set(q.answer.order).size !== q.answer.order.length) fail('order bị trùng');
      sameKeys(q.answer.order, ids(q.items), 'thẻ');
      break;
    case 'fix_error':
      unique(q.steps, 'steps');
      if (!ids(q.steps).has(q.answer.stepId)) fail('stepId không có trong steps');
      if (q.correction.mode === 'choice' && !ids(q.correction.options).has(q.answer.value)) {
        fail('value phải là id một phương án sửa');
      }
      break;
    case 'digit_cards': {
      unique(q.cards, 'cards');
      for (const value of [q.answer.value, ...(q.answer.alsoAccept ?? [])]) {
        if (value.length !== q.slots) fail('Số chữ số của đáp án phải bằng số ô');
        const pool = q.cards.map((c) => c.digit);
        for (const digit of value) {
          const at = pool.indexOf(digit);
          if (at === -1) {
            fail(`Không đủ thẻ chữ số ${digit} để tạo đáp án ${value}`);
            break;
          }
          pool.splice(at, 1);
        }
      }
      break;
    }
    case 'compare_sign':
      unique(q.pairs, 'pairs');
      sameKeys(Object.keys(q.answer.signs), ids(q.pairs), 'cặp so sánh');
      break;
  }
}
