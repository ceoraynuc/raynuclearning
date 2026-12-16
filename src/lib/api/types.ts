// Types for the Raynuc Learning API (/api/v1). Mirrors docs/openapi.yaml in
// ceoraynuc/backendatraynuc and the responses observed from the running API.

export type Ref = { id: number; name: string; slug?: string };

export type Plan = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  currency: string;
  duration_days: number;
  is_free: boolean;
  limits: {
    daily_practice_questions: number | null;
    daily_adaptive_tests: number | null;
    daily_ai_requests: number | null;
    mocks: string;
    library: string;
    events: string;
  };
  features: string[];
};

export type User = {
  id: number;
  name: string;
  email: string;
  email_verified: boolean;
  role: "student" | "editor" | "admin";
  phone: string | null;
  city: string | null;
  class_level: string | null;
  target_universities: string[];
  avatar_url: string | null;
  streak: { current: number; longest: number; last_active_on: string | null };
  plan: { slug: string; name: string; is_pro: boolean };
  subscription: { plan: string; ends_at: string; starts_at?: string; status?: string } | null;
  created_at: string;
  /** Target entry-test date (YYYY-MM-DD), set in onboarding. */
  test_date?: string | null;
  onboarded_at?: string | null;
  /** What the student is preparing for (university, field, subjects, round), set in setup. */
  prep?: PrepProfile | null;
};

/** One university the student is preparing for. */
export type PrepTarget = {
  /** Entry test slug, e.g. "nust-net". */
  test: string;
  /** Field or programme, e.g. "Engineering". */
  field: string | null;
  /** Subject slugs to study. */
  subjects: string[];
  /** Round or series they're applying in, e.g. "Series 2". */
  round: string | null;
  /** Test date for that round (YYYY-MM-DD). */
  test_date: string | null;
};
export type PrepProfile = { targets: PrepTarget[]; active: number };

export type LoggedIn = { user: User; token?: string; token_type?: string };

export type Stats = {
  questions: number;
  subjects: number;
  topics: number;
  entry_tests: number;
  mocks: number;
  library_items: number;
  flashcard_decks: number;
  upcoming_events: number;
  generated_at?: string;
};

export type EntryTest = {
  id: number;
  name: string;
  short_name: string;
  slug: string;
  university: string;
  description: string | null;
  duration_minutes: number;
  total_mcqs: number;
  marks_per_correct: number;
  negative_marking: number;
  mocks_count?: number;
  /** Official logo, uploaded by an admin. */
  logo_url?: string | null;
  /** Fields of study this test admits to, set by an admin (falls back to aggregate formula programmes). */
  fields?: { name: string; subjects?: string[] }[] | null;
  /** Rounds or series with their test dates, set by an admin. */
  rounds?: { name: string; test_date: string | null }[] | null;
};

export type PatternSection = {
  id: number;
  name: string;
  subject: Ref | null;
  mcq_count: number;
  duration_minutes: number | null;
  marks_per_correct: number | null;
  negative_marking: number | null;
};

export type EntryTestDetail = EntryTest & {
  sections: PatternSection[];
  official_url: string | null;
  source_urls: string[];
  pattern_confidence: "high" | "medium" | "low" | string;
  notes: string | null;
  pattern_updated_at: string | null;
  subjects: (Ref & { questions_count: number })[];
  mocks: { id: number; title: string; slug: string; is_pro: boolean; duration_minutes: number; questions_count: number }[];
  aggregate_formulas: { slug: string; program: string }[];
};

export type Topic = { id: number; name: string; slug: string; questions_count: number };
export type Subject = {
  id: number;
  name: string;
  slug: string;
  icon: string | null;
  description: string | null;
  questions_count: number;
  topics: Topic[];
};

export type Option = { key: string; text: string };

export type Question = {
  id: number;
  stem: string;
  options: Option[];
  difficulty: "easy" | "medium" | "hard" | string;
  has_latex: boolean;
  image_url: string | null;
  tags?: string[];
  subject: Ref;
  topic: Ref;
  correct_option?: string;
  explanation?: string;
};

export type AttemptItem = {
  position: number;
  section: { id: number; name: string; duration_minutes: number | null } | null;
  question: Question;
  selected_option: string | null;
  is_correct: boolean | null;
  flagged: boolean;
  time_spent_seconds: number;
};

export type SectionScore = { correct: number; wrong: number; skipped: number; score: number; max: number };

export type Attempt = {
  id: number;
  mode: "practice" | "adaptive" | "mock" | "event";
  status: "in_progress" | "submitted";
  title: string;
  entry_test: { id: number; short_name: string; slug: string } | null;
  mock_id: number | null;
  event_id: number | null;
  started_at: string;
  expires_at: string | null;
  submitted_at: string | null;
  server_time: string;
  duration_seconds: number | null;
  total_questions: number;
  correct_count: number;
  wrong_count: number;
  skipped_count: number;
  score: number | null;
  max_score: number | null;
  accuracy: number | null;
  percentile: number | null;
  sections: Record<string, SectionScore> | null;
  items?: AttemptItem[];
};

export type AnswerResult = {
  question_id: number;
  selected_option: string | null;
  flagged: boolean;
  feedback: { is_correct: boolean; correct_option: string; explanation: string | null } | null;
};

export type Mock = {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  entry_test: { id: number; short_name: string; slug: string } | null;
  duration_minutes: number;
  questions_count: number;
  is_pro: boolean;
  locked: boolean;
};

export type MockDetail = Omit<Mock, "entry_test"> & {
  entry_test: (EntryTest & { sections?: PatternSection[] }) | null;
  attempts_count: number;
  my_best: Partial<Attempt> | null;
};

export type EventItem = {
  id: number;
  type: "prepathon" | "mockathon";
  title: string;
  slug: string;
  description: string | null;
  status: "upcoming" | "live" | "finished";
  entry_test: { id: number; short_name: string; slug: string } | null;
  registration_opens_at: string | null;
  registration_closes_at: string | null;
  registration_open: boolean;
  starts_at: string;
  ends_at: string;
  duration_minutes: number;
  max_participants: number | null;
  registrations_count: number;
  is_pro_only: boolean;
  registered: boolean;
  my_registration?: { attempt_id: number | null; score: number | null; rank: number | null } | null;
  /** Set only after the event has finished: replay its paper via api.startMock(slug). */
  replay_mock?: { slug: string; title: string; duration_minutes: number } | null;
  questions_count?: number;
};

export type LeaderboardRow = {
  rank: number | null;
  name: string;
  city: string | null;
  score: number | null;
  duration_seconds: number | null;
  is_me: boolean;
};
export type Leaderboard = {
  event: { id: number; title: string; status: EventItem["status"] };
  participants_finished: number;
  rows: LeaderboardRow[];
};

export type LibraryType = "note" | "slide" | "lecture" | "formula_sheet" | "past_paper";
export type LibraryItem = {
  id: number;
  type: LibraryType;
  title: string;
  slug: string;
  description: string | null;
  subject: Ref | null;
  topic: Ref | null;
  entry_test: { id: number; short_name: string; slug: string } | null;
  year: number | null;
  access: "free" | "pro";
  locked: boolean;
  has_file: boolean;
  has_video: boolean;
  is_sample: boolean;
  body?: string | null;
  video_url?: string | null;
  file_url?: string | null;
};

export type Paginated<T> = {
  data: T[];
  meta?: { current_page: number; last_page: number; total: number; [k: string]: unknown };
};

export type FlashcardDeck = {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  subject: string | null;
  cards_count: number;
  access: "free" | "pro";
  locked: boolean;
  is_sample: boolean;
};
export type Flashcard = { id: number; front: string; back: string; example: string | null };

export type AggregateFormula = {
  slug: string;
  university: string;
  program: string;
  entry_test: { short_name: string; slug: string } | null;
  components: { key: string; label: string; weight: number; max_marks: number | null }[];
  source_url: string | null;
  confidence: string;
  notes: string | null;
};
export type AggregateResult = {
  aggregate: number;
  breakdown: { key: string; label: string; weight: number; contribution: number }[];
  formula: string;
};

export type Faq = { id: number; question: string; answer: string; category: string | null };
export type Announcement = { id: number; title: string; body: string; level: string; link_url: string | null };
export type Settings = {
  site_name: string;
  contact_email: string | null;
  whatsapp: string | null;
  socials: { label?: string; url: string }[] | string[];
  ai_enabled: boolean;
};

export type LimitUsage = { allowed: boolean; limit: number | null; used: number; remaining: number | null };

export type Overview = {
  questions_answered: number;
  correct: number;
  accuracy: number;
  avg_time_per_question_seconds: number;
  mocks_taken: number;
  adaptive_tests_taken: number;
  streak: { current: number; longest: number };
  weak_topics: TopicStat[];
  limits: {
    daily_practice_questions: LimitUsage;
    daily_adaptive_tests: LimitUsage;
    daily_ai_requests: LimitUsage;
    mocks: string;
    library: string;
    events: string;
  };
};
export type SubjectStat = { subject: Ref; attempted: number; correct: number; accuracy: number; avg_time_seconds: number };
export type TopicStat = {
  topic: Ref;
  subject: Ref;
  attempted: number;
  correct: number;
  accuracy: number;
  mastery: number;
  avg_time_seconds: number;
  last_attempted_at: string | null;
};
export type History = {
  exams: { attempt_id: number; mode: string; title: string; date: string; score: number; max_score: number; percent: number; percentile: number | null }[];
  daily: { date: string; answered: number; correct: number; accuracy: number; avg_time_seconds: number }[];
};
export type StudyNext = {
  reason: string;
  items: {
    topic: Ref;
    subject: Ref;
    accuracy: number | null;
    attempted: number;
    why: string;
    resources: { type: string; title: string; slug: string; locked?: boolean }[];
    practice: { topic_id: number; count: number };
  }[];
};

export type Subscription = {
  plan: Plan;
  subscription: { id: number; status: string; starts_at: string; ends_at: string | null; days_left: number | null } | null;
  usage: Overview["limits"];
};
export type Payment = {
  id: number;
  plan: string;
  amount: number;
  currency?: string;
  method: string;
  reference: string;
  status: "pending" | "approved" | "rejected";
  rejection_reason?: string | null;
  admin_note?: string | null;
  created_at: string;
  reviewed_at?: string | null;
  [k: string]: unknown;
};
export type PaymentMethods = {
  manual: {
    method: "jazzcash" | "easypaisa" | "bank_transfer";
    account: { title?: string; number?: string; account_name?: string; instructions?: string } | null;
  }[];
  gateway: { available: boolean; name: string };
};
export type Quote = {
  plan: string;
  price: number;
  amount: number;
  currency: string;
  coupon: { code: string; type: string; value: number } | null;
};

export type AiReply = {
  reply: string;
  driver: string;
  model: string;
  usage: { limit: number | null; remaining: number | null };
  exam_mode?: boolean;
};
export type AiUsage = { enabled: boolean; driver: string; today: LimitUsage };

export type Bookmark = { id: number; question: Question; note: string | null; created_at: string };

export type ApiErrorBody = { message: string; error?: { code: string; details?: Record<string, unknown> } };

// ---------------------------------------------------------------- Day planner + habits
// Contract: backendatraynuc PlannerController / HabitController (docs/openapi.yaml, tags Planner + Habits).
// Dates are the student's local "YYYY-MM-DD", times "HH:MM", weekdays 0..6 with 0 = Sunday.

export const BLOCK_TYPES = ["study", "practice", "test", "revision", "break", "class", "prayer", "other"] as const;
export type BlockType = (typeof BLOCK_TYPES)[number];
export const BLOCK_COLORS = ["blue", "green", "orange", "pink", "purple", "teal", "yellow", "gray"] as const;
export type BlockColor = (typeof BLOCK_COLORS)[number];
export type BlockRepeat = "none" | "daily" | "weekdays" | "custom";
export type BlockStatus = "planned" | "done" | "skipped";

export type PlannerBlock = {
  id: number;
  title: string;
  type: BlockType;
  start_date: string;
  start_time: string;
  end_time: string;
  subject: Ref | null;
  topic: Ref | null;
  description: string | null;
  color: BlockColor | null;
  repeat: BlockRepeat;
  repeat_days: number[];
  repeat_until: string | null;
  reminder_minutes: number | null;
  created_at: string | null;
};
export type PlannerOccurrence = PlannerBlock & { date: string; status: BlockStatus; minutes: number };
export type PlannerBlockInput = {
  title: string;
  type: BlockType;
  start_date: string;
  start_time: string;
  end_time: string;
  subject_id?: number | null;
  topic_id?: number | null;
  description?: string | null;
  color?: BlockColor | null;
  repeat?: BlockRepeat;
  repeat_days?: number[];
  repeat_until?: string | null;
  reminder_minutes?: number | null;
};
export type PlannerDayStat = { date: string; planned_minutes: number; done_minutes: number; blocks: number; done_blocks: number };
export type PlannerStats = { planned_minutes: number; done_minutes: number; blocks: number; done_blocks: number; days: PlannerDayStat[] };

export type HabitFrequency = "daily" | "days" | "weekly";
export type HabitStatus = "active" | "paused" | "archived";
export type Habit = {
  id: number;
  name: string;
  icon: string | null;
  color: BlockColor | null;
  frequency: HabitFrequency;
  days: number[];
  times_per_week: number | null;
  target_count: number;
  unit: string | null;
  time_of_day: string | null;
  status: HabitStatus;
  created_at: string | null;
  stats: {
    current_streak: number;
    best_streak: number;
    streak_unit: "day" | "week";
    total_days: number;
    today_count: number;
    today_done: boolean;
    due_today: boolean;
    week_done: number;
  };
  recent: { date: string; count: number }[];
};
export type HabitInput = {
  name: string;
  icon?: string | null;
  color?: BlockColor | null;
  frequency: HabitFrequency;
  days?: number[];
  times_per_week?: number | null;
  target_count?: number;
  unit?: string | null;
  time_of_day?: string | null;
  status?: HabitStatus;
};
