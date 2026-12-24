-- MATH ADVENTURE: lược đồ dữ liệu V1 (spec mục 10).
-- Mọi truy cập dữ liệu đi qua máy chủ bằng secret key (vai trò service_role, bỏ qua RLS).
-- RLS được bật cho mọi bảng và KHÔNG có policy nào, nên khóa công khai (anon/authenticated) bị chặn hoàn toàn.

create extension if not exists pgcrypto;

-- Học sinh ---------------------------------------------------------------
create table public.students (
  id               uuid primary key default gen_random_uuid(),
  full_name        text not null check (char_length(full_name) between 1 and 100),
  name_key         text not null check (char_length(name_key) between 1 and 100),
  class_name       text not null check (char_length(class_name) between 1 and 20),
  class_key        text not null check (char_length(class_key) between 1 and 20),
  pin_hash         text not null,
  failed_pin_count integer not null default 0 check (failed_pin_count >= 0),
  locked_until     timestamptz,
  created_at       timestamptz not null default now(),
  last_seen_at     timestamptz
);
create index students_class_name_key_idx on public.students (class_key, name_key);

-- Giáo viên (tài khoản Supabase Auth) ------------------------------------
create table public.teachers (
  user_id      uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 100),
  created_at   timestamptz not null default now()
);

-- Câu hỏi Thử thách -------------------------------------------------------
create table public.questions (
  id                 text primary key check (id ~ '^s(0[1-9]|1[01])-q[0-9]{2}$'),
  stage_id           smallint not null check (stage_id between 1 and 11),
  level              text not null check (level in ('nhan_biet', 'thong_hieu', 'van_dung', 'van_dung_cao')),
  position           smallint not null check (position >= 1),
  points             smallint not null check (points in (10, 20, 30, 50)),
  type               text not null check (type in (
                       'single_choice', 'multi_choice', 'numeric', 'true_false', 'matching',
                       'classify', 'ordering', 'fix_error', 'digit_cards', 'compare_sign')),
  -- Phần công khai của câu hỏi (đề bài, phương án, hình) – không chứa đáp án.
  prompt             jsonb not null,
  answer             jsonb not null,
  explanation        text not null,
  explanation_source text not null default 'draft' check (explanation_source in ('original', 'draft')),
  topic              text,
  sgk_lesson         text,
  is_hidden          boolean not null default false,
  updated_at         timestamptz not null default now(),
  unique (stage_id, position)
);
create index questions_stage_visible_idx on public.questions (stage_id, position) where not is_hidden;

-- Lượt làm bài -----------------------------------------------------------
create table public.attempts (
  id            uuid primary key default gen_random_uuid(),
  student_id    uuid not null references public.students (id) on delete cascade,
  stage_id      smallint not null check (stage_id between 1 and 11),
  status        text not null default 'in_progress' check (status in ('in_progress', 'finished', 'abandoned')),
  question_ids  text[] not null check (cardinality(question_ids) >= 1),
  started_at    timestamptz not null default now(),
  finished_at   timestamptz,
  correct_count integer not null default 0 check (correct_count >= 0),
  total_count   integer not null check (total_count >= 1),
  score         integer not null default 0 check (score >= 0),
  stars         smallint not null default 0 check (stars between 0 and 3),
  passed        boolean not null default false,
  check ((status = 'finished') = (finished_at is not null) or status = 'abandoned')
);
create index attempts_student_stage_idx on public.attempts (student_id, stage_id);
create index attempts_student_started_idx on public.attempts (student_id, started_at desc);
create index attempts_finished_at_idx on public.attempts (finished_at) where status = 'finished';
-- Mỗi học sinh chỉ có tối đa một lượt dang dở cho mỗi chặng.
create unique index attempts_one_in_progress_idx
  on public.attempts (student_id, stage_id) where status = 'in_progress';

create table public.attempt_answers (
  attempt_id  uuid not null references public.attempts (id) on delete cascade,
  question_id text not null references public.questions (id) on delete restrict,
  response    jsonb not null,
  is_correct  boolean not null,
  points      integer not null default 0 check (points >= 0),
  answered_at timestamptz not null default now(),
  primary key (attempt_id, question_id)
);
create index attempt_answers_question_idx on public.attempt_answers (question_id);

-- Tiến độ theo chặng (tính lại khi kết thúc lượt) -------------------------
create table public.stage_progress (
  student_id    uuid not null references public.students (id) on delete cascade,
  stage_id      smallint not null check (stage_id between 1 and 11),
  unlocked      boolean not null default false,
  unlocked_by   text check (unlocked_by in ('auto', 'teacher')),
  completed     boolean not null default false,
  best_score    integer not null default 0 check (best_score >= 0),
  best_correct  integer not null default 0 check (best_correct >= 0),
  best_stars    smallint not null default 0 check (best_stars between 0 and 3),
  best_time_sec integer check (best_time_sec >= 0),
  attempt_count integer not null default 0 check (attempt_count >= 0),
  updated_at    timestamptz not null default now(),
  primary key (student_id, stage_id)
);
create index stage_progress_stage_completed_idx on public.stage_progress (stage_id) where completed;

-- Huy hiệu -----------------------------------------------------------------
create table public.student_badges (
  student_id uuid not null references public.students (id) on delete cascade,
  badge_id   text not null check (char_length(badge_id) between 1 and 64),
  earned_at  timestamptz not null default now(),
  primary key (student_id, badge_id)
);

-- Ôn luyện ---------------------------------------------------------------
create table public.review_progress (
  student_id   uuid not null references public.students (id) on delete cascade,
  lesson_id    smallint not null check (lesson_id between 1 and 73),
  completed_at timestamptz not null default now(),
  primary key (student_id, lesson_id)
);

-- Bảo mật: bật RLS, không policy, thu hồi quyền của khóa công khai ---------
alter table public.students        enable row level security;
alter table public.teachers        enable row level security;
alter table public.questions       enable row level security;
alter table public.attempts        enable row level security;
alter table public.attempt_answers enable row level security;
alter table public.stage_progress  enable row level security;
alter table public.student_badges  enable row level security;
alter table public.review_progress enable row level security;

revoke all on table
  public.students, public.teachers, public.questions, public.attempts,
  public.attempt_answers, public.stage_progress, public.student_badges, public.review_progress
from anon, authenticated;
