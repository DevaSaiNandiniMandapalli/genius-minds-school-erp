-- ============================================================================
-- Genius Minds School ERP — SQLite schema (D1)
-- Same schema is applied to the local dev database (miniflare SQLite file)
-- and the production D1 database.
-- ============================================================================

PRAGMA foreign_keys = ON;

-- ---------------------------------------------------------------- users/auth
CREATE TABLE IF NOT EXISTS users (
  id            TEXT PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  name          TEXT NOT NULL,
  role          TEXT NOT NULL CHECK (role IN ('admin','teacher','student','parent')),
  phone         TEXT,
  status        TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','disabled')),
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sessions (
  token      TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

-- ---------------------------------------------------------------- academics
CREATE TABLE IF NOT EXISTS academic_years (
  id         TEXT PRIMARY KEY,
  name       TEXT NOT NULL UNIQUE,
  is_current INTEGER NOT NULL DEFAULT 0,
  start_date TEXT NOT NULL,
  end_date   TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS classes (
  id    TEXT PRIMARY KEY,
  name  TEXT NOT NULL UNIQUE,
  level INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS sections (
  id               TEXT PRIMARY KEY,
  class_id         TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  name             TEXT NOT NULL,
  class_teacher_id TEXT REFERENCES staff(id) ON DELETE SET NULL,
  UNIQUE (class_id, name)
);

CREATE TABLE IF NOT EXISTS subjects (
  id       TEXT PRIMARY KEY,
  class_id TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  name     TEXT NOT NULL,
  code     TEXT NOT NULL,
  UNIQUE (class_id, code)
);

CREATE TABLE IF NOT EXISTS timetable (
  id         TEXT PRIMARY KEY,
  section_id TEXT NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
  day        INTEGER NOT NULL CHECK (day BETWEEN 1 AND 6),
  period     INTEGER NOT NULL CHECK (period BETWEEN 1 AND 8),
  subject_id TEXT REFERENCES subjects(id) ON DELETE SET NULL,
  staff_id   TEXT REFERENCES staff(id) ON DELETE SET NULL,
  start_time TEXT NOT NULL,
  end_time   TEXT NOT NULL,
  UNIQUE (section_id, day, period)
);

CREATE TABLE IF NOT EXISTS exams (
  id               TEXT PRIMARY KEY,
  name             TEXT NOT NULL,
  term             TEXT NOT NULL,
  academic_year_id TEXT NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE,
  start_date       TEXT NOT NULL,
  end_date         TEXT NOT NULL,
  status           TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled','ongoing','completed'))
);

CREATE TABLE IF NOT EXISTS marks (
  id             TEXT PRIMARY KEY,
  exam_id        TEXT NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  student_id     TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  subject_id     TEXT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  marks_obtained REAL,
  max_marks      REAL NOT NULL,
  entered_by     TEXT REFERENCES users(id) ON DELETE SET NULL,
  updated_at     TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (exam_id, student_id, subject_id)
);

-- ---------------------------------------------------------------- people
CREATE TABLE IF NOT EXISTS staff (
  id            TEXT PRIMARY KEY,
  employee_no   TEXT NOT NULL UNIQUE,
  user_id       TEXT UNIQUE REFERENCES users(id) ON DELETE SET NULL,
  first_name    TEXT NOT NULL,
  last_name     TEXT NOT NULL,
  gender        TEXT CHECK (gender IN ('male','female','other')),
  designation   TEXT NOT NULL,
  department    TEXT,
  qualification TEXT,
  phone         TEXT,
  joined_on     TEXT,
  status        TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive'))
);

CREATE TABLE IF NOT EXISTS students (
  id           TEXT PRIMARY KEY,
  admission_no TEXT NOT NULL UNIQUE,
  user_id      TEXT UNIQUE REFERENCES users(id) ON DELETE SET NULL,
  first_name   TEXT NOT NULL,
  last_name    TEXT NOT NULL,
  gender       TEXT CHECK (gender IN ('male','female','other')),
  dob          TEXT,
  class_id     TEXT REFERENCES classes(id) ON DELETE SET NULL,
  section_id   TEXT REFERENCES sections(id) ON DELETE SET NULL,
  address      TEXT,
  phone        TEXT,
  joined_on    TEXT,
  status       TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive')),
  created_at   TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_students_class ON students(class_id, section_id);

CREATE TABLE IF NOT EXISTS parent_students (
  parent_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  student_id     TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  relation       TEXT,
  PRIMARY KEY (parent_user_id, student_id)
);

-- ---------------------------------------------------------------- attendance
CREATE TABLE IF NOT EXISTS student_attendance (
  id         TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  date       TEXT NOT NULL,
  status     TEXT NOT NULL CHECK (status IN ('present','absent','late')),
  marked_by  TEXT REFERENCES users(id) ON DELETE SET NULL,
  note       TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (student_id, date)
);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON student_attendance(date);

CREATE TABLE IF NOT EXISTS staff_attendance (
  id         TEXT PRIMARY KEY,
  staff_id   TEXT NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
  date       TEXT NOT NULL,
  status     TEXT NOT NULL CHECK (status IN ('present','absent','late')),
  UNIQUE (staff_id, date)
);

-- ---------------------------------------------------------------- fees
CREATE TABLE IF NOT EXISTS fee_structures (
  id               TEXT PRIMARY KEY,
  class_id         TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  name             TEXT NOT NULL,
  amount           REAL NOT NULL,
  academic_year_id TEXT NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS fee_invoices (
  id           TEXT PRIMARY KEY,
  student_id   TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  title        TEXT NOT NULL,
  amount       REAL NOT NULL,
  due_date     TEXT NOT NULL,
  status       TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','partial','overdue')),
  created_at   TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_invoices_student ON fee_invoices(student_id);

CREATE TABLE IF NOT EXISTS payments (
  id          TEXT PRIMARY KEY,
  invoice_id  TEXT NOT NULL REFERENCES fee_invoices(id) ON DELETE CASCADE,
  receipt_no  TEXT NOT NULL UNIQUE,
  amount      REAL NOT NULL,
  method      TEXT NOT NULL CHECK (method IN ('cash','card','upi','bank')),
  paid_on     TEXT NOT NULL,
  recorded_by TEXT REFERENCES users(id) ON DELETE SET NULL
);

-- ---------------------------------------------------------------- misc
CREATE TABLE IF NOT EXISTS announcements (
  id         TEXT PRIMARY KEY,
  title      TEXT NOT NULL,
  body       TEXT NOT NULL,
  audience   TEXT NOT NULL DEFAULT 'all' CHECK (audience IN ('all','teachers','students','parents')),
  author_id  TEXT REFERENCES users(id) ON DELETE SET NULL,
  pinned     INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS activities (
  id         TEXT PRIMARY KEY,
  user_id    TEXT REFERENCES users(id) ON DELETE SET NULL,
  action     TEXT NOT NULL,
  entity     TEXT,
  entity_id  TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_activities_created ON activities(created_at DESC);

CREATE TABLE IF NOT EXISTS settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
