// Genius Minds School ERP — demo seed generator
// Regenerates db/seed.sql with deterministic sample data.
// Run: node db/generate-seed.mjs   (from the project root)
import { writeFileSync } from "node:fs";
import crypto from "node:crypto";

const hashPassword = (pw) => {
  const salt = crypto.randomBytes(16);
  const hash = crypto.pbkdf2Sync(pw, salt, 100000, 32, "sha256");
  return "pbkdf2:100000:" + salt.toString("hex") + ":" + hash.toString("hex");
};

let rid = 0;
const id = (p) => p + "_" + (++rid).toString(36).padStart(4, "0");
let seed = 42;
const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
const esc = (s) => String(s).replace(/'/g, "''");
const q = (s) => "'" + esc(s) + "'";

const L = [];
const w = (s) => L.push(s);
const rows = (cols, vals) => {
  const n = cols.indexOf("(") >= 0 ? cols.slice(cols.indexOf("(") + 1, cols.lastIndexOf(")")).split(",").length : 0;
  for (const r of vals) if (r.length !== n) throw new Error("Column/value mismatch for " + cols + ": expected " + n + ", got " + r.length);
  return rowsImpl(cols, vals);
};
const rowsImpl = (cols, vals) =>
  "INSERT INTO " + cols + " VALUES " + vals.map((r) => "(" + r.map((v) => (v === null ? "NULL" : typeof v === "number" ? String(v) : q(v))).join(",") + ")").join(", ") + ";";

w("-- ============================================================================");
w("-- Genius Minds School ERP — DEMO SEED DATA");
w("-- Sample data for development/demo only. NOT production data.");
w("-- Demo logins (passwords shown on the login page): admin@ / teacher@ / student@ / parent@ geniusminds.school");
w("-- ============================================================================");
w("BEGIN TRANSACTION;");
// Idempotent: clear existing demo data first (children before parents)
w("DELETE FROM payments; DELETE FROM fee_invoices; DELETE FROM fee_structures; DELETE FROM marks; DELETE FROM exams; DELETE FROM student_attendance; DELETE FROM staff_attendance; DELETE FROM timetable; DELETE FROM parent_students; DELETE FROM students; DELETE FROM staff; DELETE FROM sessions; DELETE FROM users; DELETE FROM announcements; DELETE FROM activities; DELETE FROM settings; DELETE FROM subjects; DELETE FROM sections; DELETE FROM classes; DELETE FROM academic_years;");

w(rows("settings (key, value)", [["school_name", "Genius Minds Public School"], ["school_tagline", "Scripting Business Success"], ["school_address", "Plot 12, Knowledge Park, Hyderabad, Telangana 500081"], ["school_phone", "+91 98480 12345"], ["school_email", "office@geniusminds.school"], ["principal_name", "Dr. Anitha Raghavan"], ["current_academic_year", "2026-27"]]));
w(rows("academic_years (id, name, is_current, start_date, end_date)", [["ay_2026_27", "2026-27", 1, "2026-06-01", "2027-03-31"]]));

const classNames = [6, 7, 8, 9, 10];
const sectionRows = [], subjectRows = [];
for (const c of classNames) {
  w(rows("classes (id, name, level)", [["cls_" + c, "Grade " + c, c]]));
  for (const s of ["A", "B"]) sectionRows.push(["sec_" + c + s.toLowerCase(), "cls_" + c, s]);
}
w(rows("sections (id, class_id, name)", sectionRows));

const subjects = [["English", "ENG"], ["Mathematics", "MAT"], ["Science", "SCI"], ["Social Studies", "SOC"], ["Computer Science", "CS"]];
for (const c of classNames) for (const [n, code] of subjects) subjectRows.push(["sub_" + c + "_" + code.toLowerCase(), "cls_" + c, n, code]);
w(rows("subjects (id, class_id, name, code)", subjectRows));

const teacherHash = hashPassword("Teacher@123");
const staffData = [
  ["Priya Sharma", "Teacher", "Science", "M.Sc. Physics", "female"],
  ["Vikram Reddy", "Teacher", "Computer Science", "MCA", "male"],
  ["Sunita Verma", "Teacher", "English", "M.A. English", "female"],
  ["Arjun Nair", "Teacher", "Social Studies", "M.A. History", "male"],
  ["Lakshmi Prasad", "Teacher", "Mathematics", "M.Sc. Mathematics", "female"],
  ["Farah Khan", "Office Manager", "Administration", "B.Com", "female"],
];
const staffIds = ["stf_demo"];
w(rows("users (id, email, password_hash, name, role, phone)", [["usr_tech_demo", "teacher@geniusminds.school", teacherHash, "Rajesh Kumar", "teacher", "+91 98480 22001"]]));
w(rows("staff (id, employee_no, user_id, first_name, last_name, gender, designation, department, qualification, joined_on, status)", [["stf_demo", "EMP-1000", "usr_tech_demo", "Rajesh", "Kumar", "male", "Senior Teacher", "Mathematics", "M.Sc. Mathematics", "2018-06-01", "active"]]));
staffData.forEach(([name, desig, dept, qual, gender], i) => {
  const uid = id("usr"), sid = "stf_" + String(i + 2).padStart(3, "0");
  staffIds.push(sid);
  w(rows("users (id, email, password_hash, name, role, phone)", [[uid, "teacher" + (i + 2) + "@geniusminds.school", teacherHash, name, "teacher", "+91 98" + String(20000000 + i * 111111).slice(0, 8)]]));
  w(rows("staff (id, employee_no, user_id, first_name, last_name, gender, designation, department, qualification, joined_on, status)", [[sid, "EMP-" + (1001 + i), uid, name.split(" ")[0], name.split(" ").slice(1).join(" "), gender, desig, dept, qual, "20" + (18 + (i % 6)) + "-06-0" + (1 + (i % 8)), "active"]]));
});
w(rows("users (id, email, password_hash, name, role, phone)", [["usr_admin", "admin@geniusminds.school", hashPassword("Admin@123"), "Anitha Raghavan", "admin", "+91 98480 10000"]]));

const ct = [["sec_6a", "stf_demo"], ["sec_6b", "stf_002"], ["sec_7a", "stf_003"], ["sec_7b", "stf_004"], ["sec_8a", "stf_005"], ["sec_8b", "stf_006"], ["sec_9a", "stf_007"], ["sec_9b", "stf_demo"], ["sec_10a", "stf_003"], ["sec_10b", "stf_004"]];
for (const [sec, stf] of ct) w("UPDATE sections SET class_teacher_id = '" + stf + "' WHERE id = '" + sec + "';");

const firstM = ["Aarav", "Rohan", "Kiran", "Dev", "Aditya", "Imran", "Karthik", "Nikhil", "Rahul", "Siddharth"];
const firstF = ["Ananya", "Diya", "Ishita", "Meera", "Kavya", "Nisha", "Pooja", "Riya", "Sneha", "Tanvi"];
const lastNames = ["Sharma", "Patel", "Reddy", "Iyer", "Gupta", "Nair", "Singh", "Das", "Kulkarni", "Bose"];
const cities = ["Hyderabad", "Secunderabad", "Gachibowli", "Kukatpally"];
let stuCount = 0;
const studentsBySection = {};
const studentRows = [];
for (const [sec] of sectionRows) {
  studentsBySection[sec] = [];
  const cls = sec.replace("sec_", "").replace(/[ab]$/, "");
  for (let i = 1; i <= 5; i++) {
    stuCount++;
    const female = rnd() > 0.5;
    const first = female ? pick(firstF) : pick(firstM);
    const last = pick(lastNames);
    const sid = "stu_" + String(stuCount).padStart(3, "0");
    studentsBySection[sec].push(sid);
    const dob = (2026 - Number(cls) - 5) + "-0" + (1 + Math.floor(rnd() * 9)) + "-1" + Math.floor(rnd() * 9);
    studentRows.push([sid, "GM2026" + String(stuCount).padStart(4, "0"), first, last, female ? "female" : "male", dob, "cls_" + cls, sec, (10 + Math.floor(rnd() * 90)) + " " + pick(["Rose", "Lake", "Hill", "Park"]) + " Colony, " + pick(cities), "+91 90" + String(10000000 + stuCount * 123457).slice(0, 8), "2026-06-12", "active"]);
  }
}
w(rows("students (id, admission_no, first_name, last_name, gender, dob, class_id, section_id, address, phone, joined_on, status)", studentRows));

const demoStu = studentsBySection["sec_10a"][0];
w(rows("users (id, email, password_hash, name, role, phone)", [["usr_stu_demo", "student@geniusminds.school", hashPassword("Student@123"), "Demo Student", "student", "+91 90123 45678"]]));
w("UPDATE students SET user_id = 'usr_stu_demo' WHERE id = '" + demoStu + "';");
w(rows("users (id, email, password_hash, name, role, phone)", [["usr_par_demo", "parent@geniusminds.school", hashPassword("Parent@123"), "Demo Parent", "parent", "+91 90123 45679"]]));
w(rows("parent_students (parent_user_id, student_id, relation)", [["usr_par_demo", demoStu, "father"]]));

const periods = [["09:00", "09:45"], ["09:50", "10:35"], ["10:55", "11:40"], ["11:45", "12:30"], ["13:20", "14:05"], ["14:10", "14:55"]];
const ttRows = [];
for (const sec of ["sec_10a", "sec_9a"]) {
  const cls = sec.replace("sec_", "").replace(/[ab]$/, "");
  const subs = subjects.map(([, code]) => "sub_" + cls + "_" + code.toLowerCase());
  for (let day = 1; day <= 6; day++) for (let p = 1; p <= 6; p++) {
    ttRows.push(["tt_" + sec + "_" + day + "_" + p, sec, day, p, subs[(day + p) % subs.length], pick(staffIds.slice(1)), periods[p - 1][0], periods[p - 1][1]]);
  }
}
w(rows("timetable (id, section_id, day, period, subject_id, staff_id, start_time, end_time)", ttRows));

function iso(offsetDays) { const d = new Date(); d.setUTCHours(0, 0, 0, 0); d.setUTCDate(d.getUTCDate() + offsetDays); return d.toISOString().slice(0, 10); }
w(rows("exams (id, name, term, academic_year_id, start_date, end_date, status)", [["exam_t1", "Term 1 Examination", "Term 1", "ay_2026_27", iso(-90), iso(-83), "completed"], ["exam_t2", "Term 2 Examination", "Term 2", "ay_2026_27", iso(-2), iso(4), "ongoing"]]));
const markRows = [];
for (const sec of ["sec_10a", "sec_10b"]) {
  for (const sid of studentsBySection[sec]) for (const [, code] of subjects) {
    markRows.push(["mrk_" + sid + "_" + code.toLowerCase(), "exam_t1", sid, "sub_10_" + code.toLowerCase(), Math.round(45 + rnd() * 50), 100, "usr_admin"]);
  }
}
w(rows("marks (id, exam_id, student_id, subject_id, marks_obtained, max_marks, entered_by)", markRows));

// Last n days excluding Sundays (working days), ending today — keeps demo data fresh.
function lastWeekdays(n) {
  const days = [];
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  while (days.length < n) {
    const dow = d.getUTCDay();
    if (dow !== 0) days.push(d.toISOString().slice(0, 10));
    d.setUTCDate(d.getUTCDate() - 1);
  }
  return days;
}
const days = lastWeekdays(24);
const attRows = [];
for (const [, list] of Object.entries(studentsBySection)) {
  for (const sid of list) for (const day of days) {
    const r = rnd();
    attRows.push(["att_" + sid + "_" + day, sid, day, r > 0.92 ? "absent" : r > 0.86 ? "late" : "present", "usr_tech_demo"]);
  }
}
w(rows("student_attendance (id, student_id, date, status, marked_by)", attRows));

const sDays = lastWeekdays(10);
const sAtt = [];
for (const sid of staffIds) for (const day of sDays) {
  const r = rnd();
  sAtt.push(["satt_" + sid + "_" + day, sid, day, r > 0.94 ? "absent" : r > 0.9 ? "late" : "present"]);
}
w(rows("staff_attendance (id, staff_id, date, status)", sAtt));

const feeRows = [];
for (const c of classNames) {
  feeRows.push(["fee_" + c + "_t1", "cls_" + c, "Term 1 Tuition Fee", 12000 + c * 500, "ay_2026_27"]);
  feeRows.push(["fee_" + c + "_t2", "cls_" + c, "Term 2 Tuition Fee", 12000 + c * 500, "ay_2026_27"]);
}
w(rows("fee_structures (id, class_id, name, amount, academic_year_id)", feeRows));

const invRows = [], payRows = [];
let rc = 1000;
const allStudents = Object.values(studentsBySection).flat();
for (const sid of allStudents) {
  let section = null;
  for (const [s, list] of Object.entries(studentsBySection)) if (list.includes(sid)) section = s;
  const amount = 12000 + Number(section.replace("sec_", "").replace(/[ab]$/, "")) * 500;
  const paid = rnd() < 0.8;
  invRows.push(["inv_" + sid + "_t1", sid, "Term 1 Tuition Fee", amount, iso(-100), paid ? "paid" : (rnd() < 0.5 ? "overdue" : "pending")]);
  if (paid) payRows.push(["pay_" + sid + "_t1", "inv_" + sid + "_t1", "RCPT-" + (++rc), amount, pick(["upi", "cash", "card", "bank"]), iso(-120 + Math.floor(rnd() * 20)), "usr_admin"]);
  const paid2 = rnd() < 0.3;
  invRows.push(["inv_" + sid + "_t2", sid, "Term 2 Tuition Fee", amount, iso(-12), paid2 ? "paid" : "pending"]);
  if (paid2) payRows.push(["pay_" + sid + "_t2", "inv_" + sid + "_t2", "RCPT-" + (++rc), amount, pick(["upi", "cash"]), iso(-25 + Math.floor(rnd() * 10)), "usr_admin"]);
}
w(rows("fee_invoices (id, student_id, title, amount, due_date, status)", invRows));
w(rows("payments (id, invoice_id, receipt_no, amount, method, paid_on, recorded_by)", payRows));

const ann = [
  ["ann_1", "Annual Sports Day — January 15", "All students must report at the main ground by 8:00 AM in house uniforms. Parents are welcome.", "all", 1, "2026-12-20 10:00:00"],
  ["ann_2", "Term 2 examinations begin December 14", "Datesheets are displayed on class notice boards. Students must carry admit cards daily.", "students", 1, "2026-12-18 10:00:00"],
  ["ann_3", "Staff meeting — curriculum review", "All teaching staff to attend the curriculum review meeting in the conference room on Saturday at 2 PM.", "teachers", 0, "2026-12-16 10:00:00"],
  ["ann_4", "Term 2 fee payment reminder", "Kindly clear Term 2 tuition fees before December 10 to avoid a late fine. Receipts are issued instantly at the office.", "parents", 0, "2026-12-14 10:00:00"],
];
w(rows("announcements (id, title, body, audience, author_id, pinned, created_at)", ann.map(([i2, t, b, a, p, c]) => [i2, t, b, a, "usr_admin", p, c])));

const act = [
  ["act_1", "Recorded fee payment RCPT-1042 for Grade 9", "fees", "inv_stu_041_t2", "2026-12-24 09:30:00"],
  ["act_2", "Marked attendance for Grade 10-A", "attendance", "sec_10a", "2026-12-23 09:31:00"],
  ["act_3", "Published Term 1 results for Grade 10", "exams", "exam_t1", "2026-12-22 09:32:00"],
  ["act_4", "Admitted new student GM20260051", "students", "stu_051", "2026-12-21 09:33:00"],
  ["act_5", "Created announcement: Annual Sports Day", "announcements", "ann_1", "2026-12-20 09:34:00"],
];
w(rows("activities (id, user_id, action, entity, entity_id, created_at)", act.map(([i2, a, e, eid, c]) => [i2, "usr_admin", a, e, eid, c])));

w("COMMIT;");
writeFileSync(new URL("./seed.sql", import.meta.url), L.join("\n") + "\n");
console.log("seed.sql written:", L.length, "lines,", studentRows.length, "students,", invRows.length, "invoices,", attRows.length, "attendance rows");