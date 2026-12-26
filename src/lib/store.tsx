"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import rawSeed from "./seed-data.json";

// ------------------------------------------------------------------ types
export type Role = "admin" | "teacher" | "student" | "parent";

export interface UserRow { id: string; email: string; name: string; role: Role; phone: string | null; status: string; created_at: string; password: string | null }
export interface StudentRow { id: string; admission_no: string; user_id: string | null; first_name: string; last_name: string; gender: string | null; dob: string | null; class_id: string | null; section_id: string | null; address: string | null; phone: string | null; joined_on: string | null; status: string; created_at?: string }
export interface ClassRow { id: string; name: string; level: number }
export interface SectionRow { id: string; class_id: string; name: string; class_teacher_id: string | null }
export interface SubjectRow { id: string; class_id: string; name: string; code: string }
export interface TimetableRow { id: string; section_id: string; day: number; period: number; subject_id: string | null; staff_id: string | null; start_time: string; end_time: string }
export interface ExamRow { id: string; name: string; term: string; academic_year_id: string; start_date: string; end_date: string; status: string }
export interface MarkRow { id: string; exam_id: string; student_id: string; subject_id: string; marks_obtained: number | null; max_marks: number; entered_by: string | null; updated_at: string }
export interface StaffRow { id: string; employee_no: string; user_id: string | null; first_name: string; last_name: string; gender: string | null; designation: string; department: string | null; qualification: string | null; phone: string | null; joined_on: string | null; status: string }
export interface ParentLink { parent_user_id: string; student_id: string; relation: string | null }
export interface AttendanceRow { id: string; student_id: string; date: string; status: "present" | "absent" | "late"; marked_by: string | null; note?: string | null; created_at?: string }
export interface StaffAttendanceRow { id: string; staff_id: string; date: string; status: "present" | "absent" | "late" }
export interface FeeStructureRow { id: string; class_id: string; name: string; amount: number; academic_year_id: string }
export interface InvoiceRow { id: string; student_id: string; title: string; amount: number; due_date: string; status: "pending" | "paid" | "partial" | "overdue"; created_at?: string }
export interface PaymentRow { id: string; invoice_id: string; receipt_no: string; amount: number; method: string; paid_on: string; recorded_by: string | null }
export interface AnnouncementRow { id: string; title: string; body: string; audience: string; author_id: string | null; pinned: number; created_at: string }
export interface ActivityRow { id: string; user_id: string | null; action: string; entity: string | null; entity_id: string | null; created_at: string }
export interface YearRow { id: string; name: string; is_current: number; start_date: string; end_date: string }
export interface SettingRow { key: string; value: string }

export interface DB {
  users: UserRow[]; academic_years: YearRow[]; classes: ClassRow[]; sections: SectionRow[];
  subjects: SubjectRow[]; timetable: TimetableRow[]; exams: ExamRow[]; marks: MarkRow[];
  staff: StaffRow[]; students: StudentRow[]; parent_students: ParentLink[];
  student_attendance: AttendanceRow[]; staff_attendance: StaffAttendanceRow[];
  fee_structures: FeeStructureRow[]; fee_invoices: InvoiceRow[]; payments: PaymentRow[];
  announcements: AnnouncementRow[]; activities: ActivityRow[]; settings: SettingRow[];
}

export interface SessionUser { id: string; name: string; email: string; role: Role }

// ------------------------------------------------------------------ persistence
const DB_KEY = "gm-erp-db-v1";
const SESSION_KEY = "gm-erp-session-v1";
const seed = rawSeed as unknown as DB;

function freshDb(): DB {
  return JSON.parse(JSON.stringify(seed)) as DB;
}
function loadDb(): DB {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) return JSON.parse(raw) as DB;
  } catch { /* corrupted → reseed */ }
  return freshDb();
}
function persist(db: DB) {
  try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch { /* storage full */ }
}

export function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function nowStamp(): string {
  const d = new Date();
  return `${todayISO()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}:${String(d.getSeconds()).padStart(2, "0")}`;
}
function nid(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`;
}
function seqNo(rows: unknown[], pad = 4): number {
  return rows.length + 1;
}

// ------------------------------------------------------------------ store
export interface AddStudentInput { first_name: string; last_name: string; gender: string; dob: string; class_id: string; section_id: string; phone: string; address: string }
export interface AddStaffInput { first_name: string; last_name: string; gender: string; designation: string; department: string; qualification: string; phone: string; email: string; password: string }

interface Store {
  db: DB | null;
  ready: boolean;
  user: SessionUser | null;
  login(email: string, password: string): { ok: boolean; error?: string };
  logout(): void;
  resetDemoData(): void;
  addStudent(input: AddStudentInput): { ok: boolean; error?: string; admissionNo?: string };
  updateStudent(id: string, patch: Partial<StudentRow>): void;
  markAttendance(sectionId: string, date: string, records: Array<{ studentId: string; status: "present" | "absent" | "late" }>): void;
  saveStaffAttendance(date: string, records: Array<{ staffId: string; status: "present" | "absent" | "late" }>): void;
  addStaff(input: AddStaffInput): { ok: boolean; error?: string; employeeNo?: string };
  recordPayment(invoiceId: string, amount: number, method: string, paidOn: string): { ok: boolean; error?: string; receiptNo?: string };
  addFeeStructure(classId: string, name: string, amount: number): { ok: boolean; error?: string };
  generateInvoices(structureId: string): number;
  addSubject(classId: string, name: string, code: string): { ok: boolean; error?: string };
  addClass(name: string, level: number, sections: string): { ok: boolean; error?: string };
  saveTimetableSlot(sectionId: string, day: number, period: number, subjectId: string | null, staffId: string | null): void;
  addExam(name: string, term: string, startDate: string, endDate: string): { ok: boolean; error?: string };
  saveMarks(examId: string, maxMarks: number, records: Array<{ studentId: string; subjectId: string; marks: number | null }>): void;
  addAnnouncement(title: string, body: string, audience: string, pinned: boolean): void;
  deleteAnnouncement(id: string): void;
  togglePinAnnouncement(id: string): void;
  saveSettings(values: Record<string, string>): void;
  addUser(name: string, email: string, password: string, role: Role): { ok: boolean; error?: string };
  toggleUser(id: string): { ok: boolean; error?: string };
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<DB | null>(null);
  const [user, setUser] = useState<SessionUser | null>(null);

  useEffect(() => {
    const d = loadDb();
    setDb(d);
    try {
      const sid = localStorage.getItem(SESSION_KEY);
      if (sid) {
        const u = d.users.find((x) => x.id === sid && x.status === "active");
        if (u) setUser({ id: u.id, name: u.name, email: u.email, role: u.role });
      }
    } catch { /* ignore */ }
  }, []);

  const mutate = useCallback((fn: (d: DB, actor: SessionUser | null) => void) => {
    setDb((prev) => {
      if (!prev) return prev;
      const next = JSON.parse(JSON.stringify(prev)) as DB;
      fn(next, user);
      persist(next);
      return next;
    });
  }, [user]);

  const logAct = useCallback((d: DB, actor: SessionUser | null, action: string, entity?: string) => {
    d.activities.unshift({ id: nid("act"), user_id: actor?.id ?? null, action, entity: entity ?? null, entity_id: null, created_at: nowStamp() });
    if (d.activities.length > 50) d.activities.length = 50;
  }, []);

  const login = useCallback((email: string, password: string) => {
    if (!db) return { ok: false, error: "App is loading — try again." };
    const u = db.users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
    if (!u || u.password !== password) return { ok: false, error: "Invalid email or password." };
    if (u.status !== "active") return { ok: false, error: "This account has been disabled." };
    try { localStorage.setItem(SESSION_KEY, u.id); } catch { /* ignore */ }
    setUser({ id: u.id, name: u.name, email: u.email, role: u.role });
    return { ok: true };
  }, [db]);

  const logout = useCallback(() => {
    try { localStorage.removeItem(SESSION_KEY); } catch { /* ignore */ }
    setUser(null);
  }, []);

  const resetDemoData = useCallback(() => {
    const d = freshDb();
    setDb(d);
    persist(d);
  }, []);

  const store: Store = {
    db, ready: db !== null, user, login, logout, resetDemoData,

    addStudent(input) {
      if (!db) return { ok: false, error: "Not ready" };
      if (!input.first_name.trim() || !input.last_name.trim() || !input.class_id || !input.section_id) return { ok: false, error: "Please fill all required fields." };
      const section = db.sections.find((s) => s.id === input.section_id && s.class_id === input.class_id);
      if (!section) return { ok: false, error: "Selected section does not belong to the class." };
      const admissionNo = `GM${new Date().getFullYear()}${String(seqNo(db.students)).padStart(4, "0")}`;
      mutate((d, actor) => {
        d.students.push({
          id: nid("stu"), admission_no: admissionNo, user_id: null,
          first_name: input.first_name.trim(), last_name: input.last_name.trim(),
          gender: input.gender, dob: input.dob || null, class_id: input.class_id, section_id: input.section_id,
          address: input.address || null, phone: input.phone || null, joined_on: todayISO(), status: "active",
        });
        logAct(d, actor, `Admitted new student ${admissionNo}`, "students");
      });
      return { ok: true, admissionNo };
    },

    updateStudent(id, patch) {
      mutate((d, actor) => {
        const s = d.students.find((x) => x.id === id);
        if (s) Object.assign(s, patch);
        logAct(d, actor, "Updated student record", "students");
      });
    },

    markAttendance(sectionId, date, records) {
      mutate((d, actor) => {
        const valid = new Set(d.students.filter((s) => s.section_id === sectionId).map((s) => s.id));
        for (const r of records) {
          if (!valid.has(r.studentId)) continue;
          const existing = d.student_attendance.find((a) => a.student_id === r.studentId && a.date === date);
          if (existing) existing.status = r.status;
          else d.student_attendance.push({ id: nid("att"), student_id: r.studentId, date, status: r.status, marked_by: actor?.id ?? null, note: null });
        }
        const sec = d.sections.find((s) => s.id === sectionId);
        const cls = sec ? d.classes.find((c) => c.id === sec.class_id) : null;
        logAct(d, actor, `Marked attendance for ${cls?.name ?? ""}${sec ? "-" + sec.name : " a section"}`, "attendance");
      });
    },

    saveStaffAttendance(date, records) {
      mutate((d, actor) => {
        for (const r of records) {
          const existing = d.staff_attendance.find((a) => a.staff_id === r.staffId && a.date === date);
          if (existing) existing.status = r.status;
          else d.staff_attendance.push({ id: nid("satt"), staff_id: r.staffId, date, status: r.status });
        }
        logAct(d, actor, `Marked staff attendance (${records.length} staff)`, "attendance");
      });
    },

    addStaff(input) {
      if (!db) return { ok: false, error: "Not ready" };
      if (!input.first_name.trim() || !input.last_name.trim() || !input.designation.trim() || !input.email.trim() || input.password.length < 8) {
        return { ok: false, error: "Please complete all fields (password min 8 characters)." };
      }
      if (db.users.some((u) => u.email.toLowerCase() === input.email.trim().toLowerCase())) {
        return { ok: false, error: "A user with this email already exists." };
      }
      const employeeNo = `EMP-${1000 + db.staff.length + 1}`;
      const userId = nid("usr");
      mutate((d, actor) => {
        d.users.push({ id: userId, email: input.email.trim().toLowerCase(), name: `${input.first_name.trim()} ${input.last_name.trim()}`, role: "teacher", phone: input.phone || null, status: "active", created_at: nowStamp(), password: input.password });
        d.staff.push({
          id: nid("stf"), employee_no: employeeNo, user_id: userId,
          first_name: input.first_name.trim(), last_name: input.last_name.trim(), gender: input.gender,
          designation: input.designation.trim(), department: input.department || null, qualification: input.qualification || null,
          phone: input.phone || null, joined_on: todayISO(), status: "active",
        });
        logAct(d, actor, `Added staff member ${input.first_name} ${input.last_name} (${employeeNo})`, "staff");
      });
      return { ok: true, employeeNo };
    },

    recordPayment(invoiceId, amount, method, paidOn) {
      if (!db) return { ok: false, error: "Not ready" };
      const invoice = db.fee_invoices.find((i) => i.id === invoiceId);
      if (!invoice) return { ok: false, error: "Invoice not found." };
      if (invoice.status === "paid") return { ok: false, error: "This invoice is already fully paid." };
      const paid = db.payments.filter((p) => p.invoice_id === invoiceId).reduce((a, p) => a + p.amount, 0);
      if (paid + amount > invoice.amount + 0.001) return { ok: false, error: `Payment exceeds the pending amount.` };
      const receiptNo = `RCPT-${1001 + db.payments.length}`;
      mutate((d, actor) => {
        d.payments.push({ id: nid("pay"), invoice_id: invoiceId, receipt_no: receiptNo, amount, method, paid_on: paidOn, recorded_by: actor?.id ?? null });
        const inv = d.fee_invoices.find((i) => i.id === invoiceId)!;
        const newPaid = paid + amount;
        inv.status = newPaid >= inv.amount - 0.001 ? "paid" : "partial";
        logAct(d, actor, `Recorded fee payment ${receiptNo} (${inv.title})`, "fees");
      });
      return { ok: true, receiptNo };
    },

    addFeeStructure(classId, name, amount) {
      if (!db) return { ok: false, error: "Not ready" };
      if (amount <= 0 || name.trim().length < 2) return { ok: false, error: "Please complete all fields correctly." };
      if (db.fee_structures.some((f) => f.class_id === classId && f.name.toLowerCase() === name.trim().toLowerCase())) {
        return { ok: false, error: "A fee with this name already exists for the class." };
      }
      mutate((d, actor) => {
        d.fee_structures.push({ id: nid("fee"), class_id: classId, name: name.trim(), amount, academic_year_id: d.academic_years.find((y) => y.is_current === 1)?.id ?? d.academic_years[0]?.id ?? "" });
        logAct(d, actor, `Created fee structure "${name.trim()}"`, "fees");
      });
      return { ok: true };
    },

    generateInvoices(structureId) {
      if (!db) return 0;
      const structure = db.fee_structures.find((f) => f.id === structureId);
      if (!structure) return 0;
      const active = db.students.filter((s) => s.class_id === structure.class_id && s.status === "active");
      const have = new Set(db.fee_invoices.filter((i) => i.title === structure.name).map((i) => i.student_id));
      const missing = active.filter((s) => !have.has(s.id));
      if (missing.length === 0) return 0;
      const due = new Date();
      due.setDate(due.getDate() + 30);
      const dueDate = `${due.getFullYear()}-${String(due.getMonth() + 1).padStart(2, "0")}-${String(due.getDate()).padStart(2, "0")}`;
      mutate((d, actor) => {
        for (const s of missing) {
          d.fee_invoices.push({ id: nid("inv"), student_id: s.id, title: structure.name, amount: structure.amount, due_date: dueDate, status: "pending" });
        }
        logAct(d, actor, `Generated ${missing.length} invoices for "${structure.name}"`, "fees");
      });
      return missing.length;
    },

    addSubject(classId, name, code) {
      if (!db) return { ok: false, error: "Not ready" };
      if (name.trim().length < 2 || code.trim().length < 2) return { ok: false, error: "Subject name and code are required." };
      if (db.subjects.some((s) => s.class_id === classId && (s.code.toLowerCase() === code.trim().toLowerCase() || s.name.toLowerCase() === name.trim().toLowerCase()))) {
        return { ok: false, error: "This subject already exists for the class." };
      }
      mutate((d, actor) => {
        d.subjects.push({ id: nid("sub"), class_id: classId, name: name.trim(), code: code.trim().toUpperCase() });
        logAct(d, actor, `Added subject ${name.trim()}`, "academics");
      });
      return { ok: true };
    },

    addClass(name, level, sections) {
      if (!db) return { ok: false, error: "Not ready" };
      if (!name.trim() || !level) return { ok: false, error: "Enter a class name and numeric level." };
      if (db.classes.some((c) => c.name.toLowerCase() === name.trim().toLowerCase())) return { ok: false, error: "A class with this name already exists." };
      mutate((d, actor) => {
        const id = nid("cls");
        d.classes.push({ id, name: name.trim(), level });
        const secNames = (sections || "A").split(",").map((s) => s.trim().toUpperCase()).filter(Boolean).slice(0, 8);
        for (const s of secNames) d.sections.push({ id: nid("sec"), class_id: id, name: s, class_teacher_id: null });
        logAct(d, actor, `Created class ${name.trim()} with ${secNames.length} section(s)`, "academics");
      });
      return { ok: true };
    },

    saveTimetableSlot(sectionId, day, period, subjectId, staffId) {
      mutate((d, actor) => {
        const existing = d.timetable.find((t) => t.section_id === sectionId && t.day === day && t.period === period);
        const times = d.timetable.find((t) => t.section_id === sectionId && t.period === period);
        const defaults: Record<number, [string, string]> = { 1: ["09:00", "09:45"], 2: ["09:50", "10:35"], 3: ["10:55", "11:40"], 4: ["11:45", "12:30"], 5: ["13:20", "14:05"], 6: ["14:10", "14:55"] };
        const [st, en] = [times?.start_time ?? defaults[period]?.[0] ?? "09:00", times?.end_time ?? defaults[period]?.[1] ?? "09:45"];
        if (existing) { existing.subject_id = subjectId; existing.staff_id = staffId; }
        else d.timetable.push({ id: nid("tt"), section_id: sectionId, day, period, subject_id: subjectId, staff_id: staffId, start_time: st, end_time: en });
        logAct(d, actor, "Updated timetable slot", "academics");
      });
    },

    addExam(name, term, startDate, endDate) {
      if (!db) return { ok: false, error: "Not ready" };
      if (name.trim().length < 3 || term.trim().length < 2) return { ok: false, error: "Please complete all exam fields." };
      if (endDate < startDate) return { ok: false, error: "End date cannot be before the start date." };
      mutate((d, actor) => {
        const today = todayISO();
        const status = today > endDate ? "completed" : today >= startDate ? "ongoing" : "scheduled";
        d.exams.push({ id: nid("exam"), name: name.trim(), term: term.trim(), academic_year_id: d.academic_years.find((y) => y.is_current === 1)?.id ?? d.academic_years[0]?.id ?? "", start_date: startDate, end_date: endDate, status });
        logAct(d, actor, `Scheduled exam: ${name.trim()}`, "exams");
      });
      return { ok: true };
    },

    saveMarks(examId, maxMarks, records) {
      mutate((d, actor) => {
        for (const r of records) {
          const existing = d.marks.find((m) => m.exam_id === examId && m.student_id === r.studentId && m.subject_id === r.subjectId);
          if (existing) { existing.marks_obtained = r.marks; existing.max_marks = maxMarks; existing.updated_at = nowStamp(); }
          else d.marks.push({ id: nid("mrk"), exam_id: examId, student_id: r.studentId, subject_id: r.subjectId, marks_obtained: r.marks, max_marks: maxMarks, entered_by: actor?.id ?? null, updated_at: nowStamp() });
        }
        logAct(d, actor, "Entered exam marks", "exams");
      });
    },

    addAnnouncement(title, body, audience, pinned) {
      mutate((d, actor) => {
        d.announcements.unshift({ id: nid("ann"), title: title.trim(), body: body.trim(), audience, author_id: actor?.id ?? null, pinned: pinned ? 1 : 0, created_at: nowStamp() });
        logAct(d, actor, `Published announcement: ${title.trim()}`, "announcements");
      });
    },

    deleteAnnouncement(id) {
      mutate((d, actor) => {
        const a = d.announcements.find((x) => x.id === id);
        d.announcements = d.announcements.filter((x) => x.id !== id);
        if (a) logAct(d, actor, `Deleted announcement: ${a.title}`, "announcements");
      });
    },

    togglePinAnnouncement(id) {
      mutate((d) => {
        const a = d.announcements.find((x) => x.id === id);
        if (a) a.pinned = a.pinned ? 0 : 1;
      });
    },

    saveSettings(values) {
      mutate((d, actor) => {
        for (const [k, v] of Object.entries(values)) {
          const row = d.settings.find((s) => s.key === k);
          if (row) row.value = v;
          else d.settings.push({ key: k, value: v });
        }
        logAct(d, actor, "Updated school settings", "settings");
      });
    },

    addUser(name, email, password, role) {
      if (!db) return { ok: false, error: "Not ready" };
      if (name.trim().length < 2 || password.length < 8) return { ok: false, error: "Complete all fields (password min 8 characters)." };
      if (db.users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) return { ok: false, error: "A user with this email already exists." };
      mutate((d, actor) => {
        d.users.push({ id: nid("usr"), email: email.trim().toLowerCase(), name: name.trim(), role, phone: null, status: "active", created_at: nowStamp(), password });
        logAct(d, actor, `Created ${role} account for ${email.trim()}`, "users");
      });
      return { ok: true };
    },

    toggleUser(id) {
      if (id === user?.id) return { ok: false, error: "You cannot disable your own account." };
      mutate((d, actor) => {
        const u = d.users.find((x) => x.id === id);
        if (!u) return;
        u.status = u.status === "active" ? "disabled" : "active";
        logAct(d, actor, `${u.status === "active" ? "Enabled" : "Disabled"} a user account`, "users");
      });
      return { ok: true };
    },
  };

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore must be used inside StoreProvider");
  return s;
}

// ------------------------------------------------------------------ selectors
export interface PortalStudentInfo {
  id: string; admission_no: string; first_name: string; last_name: string;
  class_name: string | null; section_name: string | null; section_id: string | null; class_id: string | null;
}

export function getMyStudents(db: DB, user: SessionUser): PortalStudentInfo[] {
  if (user.role === "student") {
    return db.students.filter((s) => s.user_id === user.id && s.status === "active").map((s) => ({
      id: s.id, admission_no: s.admission_no, first_name: s.first_name, last_name: s.last_name,
      class_name: db.classes.find((c) => c.id === s.class_id)?.name ?? null,
      section_name: db.sections.find((x) => x.id === s.section_id)?.name ?? null,
      section_id: s.section_id, class_id: s.class_id,
    }));
  }
  if (user.role === "parent") {
    const ids = db.parent_students.filter((p) => p.parent_user_id === user.id).map((p) => p.student_id);
    return db.students.filter((s) => ids.includes(s.id) && s.status === "active").map((s) => ({
      id: s.id, admission_no: s.admission_no, first_name: s.first_name, last_name: s.last_name,
      class_name: db.classes.find((c) => c.id === s.class_id)?.name ?? null,
      section_name: db.sections.find((x) => x.id === s.section_id)?.name ?? null,
      section_id: s.section_id, class_id: s.class_id,
    }));
  }
  return [];
}

export function classLabel(db: DB, classId: string | null, sectionId: string | null): string {
  const c = db.classes.find((x) => x.id === classId)?.name;
  const s = db.sections.find((x) => x.id === sectionId)?.name;
  return c ? `${c}${s ? "-" + s : ""}` : "Unassigned";
}