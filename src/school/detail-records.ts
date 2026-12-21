import { weekdays, type Routine } from "./routine-data";
import {
  attendanceSectionData,
  bnCls,
  bnSec,
  eventsData,
  paymentsData,
  routineData,
  type SchoolStudent,
  type SchoolTeacher,
  teacherId,
} from "./data";
import {
  studentAttendanceKey,
  type AttendanceRegister,
} from "./attendance-store";
import { demoYear, type AcademicSession } from "./academic-data";
import type { SchoolIdentity } from "./SchoolOverview";

export const schoolTabs = {
  dashboard: ["Dashboard", "ড্যাশবোর্ড", "squares-four"],
  students: ["Students", "শিক্ষার্থী", "users-three"],
  admissions: ["Admissions", "ভর্তি", "identification-card"],
  notices: ["Notices", "নোটিশ", "megaphone-simple"],
  teachers: ["Teachers", "শিক্ষক", "chalkboard-teacher"],
  attendance: ["Attendance", "হাজিরা", "clipboard-text"],
  classes: ["Classes & Sections", "শ্রেণি ও শাখা", "books"],
  exams: ["Exams & Results", "পরীক্ষা ও ফলাফল", "exam"],
  routine: ["Class Routine", "ক্লাস রুটিন", "calendar-blank"],
  library: ["Library", "লাইব্রেরি", "book-open"],
  fees: ["Fees & Payments", "ফি ও পেমেন্ট", "wallet"],
  payroll: ["Teacher Payroll", "শিক্ষক বেতন", "coins"],
  reports: ["Reports", "রিপোর্ট", "chart-bar"],
  settings: ["Settings", "সেটিংস", "gear-six"],
  support: ["Support", "সাপোর্ট", "headset"],
} as const;
export type SchoolTab = keyof typeof schoolTabs;
export type DetailRecord = {
  id: string;
  title: string;
  summary: string;
  fields: [string, string][];
  photoKey?: string;
  related?: string;
  report?: { filename: string; rows: (string | number)[][] };
};

export function studentId(student: SchoolStudent) {
  return student.id ?? `${student.cls}-${student.sec}-${student.roll}`;
}

export { teacherId };

export function readSchoolDetails({
  students,
  session,
  routine,
  teachers,
  attendance,
  school,
  date,
  t,
  number,
}: {
  students: SchoolStudent[];
  session: AcademicSession;
  routine: Routine;
  teachers: SchoolTeacher[];
  attendance: AttendanceRegister;
  school: SchoolIdentity;
  date: string;
  t: (en: string, bn: string) => string;
  number: (value: string | number) => string;
}): Record<SchoolTab, DetailRecord[]> {
  const classTitle = (cls: number, section = "", year = session.year) => {
    const group =
      year === session.year
        ? session.classes.find(({ grade }) => grade === cls)
        : undefined;
    const sectionRecord = group?.sections.find(({ code }) => code === section);
    const fallbackName = t(
      "Class " + cls,
      bnCls[cls] ? bnCls[cls] + " শ্রেণি" : "শ্রেণি " + number(cls),
    );
    const className = group ? t(group.name, group.bn) : fallbackName;
    return section
      ? className +
          " · " +
          (sectionRecord
            ? t(sectionRecord.name, sectionRecord.bn)
            : t(section, bnSec[section] ?? section))
      : className;
  };
  const missing = t("Not recorded", "রেকর্ড নেই");
  const roll = t("Roll", "রোল");
  const attend = t("Attendance", "হাজিরা");
  const paid = t("Paid", "পরিশোধিত");
  const classLabel = t("Class", "শ্রেণি");
  const statuses = {
    present: t("Present", "উপস্থিত"),
    absent: t("Absent", "অনুপস্থিত"),
    late: t("Late", "দেরি"),
  };
  const noLive = t("Demo record", "নমুনা রেকর্ড");
  const amount = t("Amount", "পরিমাণ");

  return {
    admissions: [],
    notices: [],
    dashboard: [
      {
        id: "school-summary",
        title: school.name,
        summary: t("School overview", "স্কুলের সারসংক্ষেপ"),
        related: "settings/details/school-profile",
        fields: [
          [t("Academic session", "শিক্ষাবর্ষ"), number(session.year)],
          [
            t("Sample directory students", "নমুনা তালিকার শিক্ষার্থী"),
            number(students.length),
          ],
          [
            t("Sample directory teachers", "নমুনা তালিকার শিক্ষক"),
            number(teachers.length),
          ],
          [t("Classes", "শ্রেণি"), number(session.classes.length)],
        ],
      },
      ...eventsData.map<DetailRecord>((event) => ({
        id: `event-${event.d}`,
        title: t(event.en, event.bn),
        summary: t(event.subEn, event.subBn),
        fields: [
          [t("Date", "তারিখ"), number(event.d) + " " + t(event.mEn, event.mBn)],
          [
            t("Event information", "কার্যক্রমের তথ্য"),
            t(event.subEn, event.subBn),
          ],
        ],
      })),
    ],
    students: students.map((student) => {
      const id = studentId(student);
      const status = attendance[studentAttendanceKey(date, student)];
      return {
        id,
        title: t(student.name, student.bn),
        photoKey: "student-" + id,
        summary:
          classTitle(student.cls, student.sec, student.year ?? demoYear) +
          " · " +
          roll +
          " " +
          number(student.roll),
        fields: [
          [
            classLabel,
            classTitle(student.cls, student.sec, student.year ?? demoYear),
          ],
          [roll, number(student.roll)],
          [t("Academic year", "শিক্ষাবর্ষ"), number(student.year ?? demoYear)],
          ...(student.guardian
            ? [[t("Guardian", "অভিভাবক"), student.guardian] as [string, string]]
            : []),
          ...(student.guardianPhone
            ? [
                [
                  t("Guardian phone", "অভিভাবকের ফোন"),
                  student.guardianPhone,
                ] as [string, string],
              ]
            : []),
          [
            t("Recorded attendance rate", "উপস্থিতির হার"),
            student.id ? missing : number(student.att) + "%",
          ],
          [attend + " · " + number(date), status ? statuses[status] : missing],
          [
            t("Scholarship", "বৃত্তি"),
            student.sch ? t("Yes", "হ্যাঁ") : t("No", "না"),
          ],
        ],
        related:
          (student.year ?? demoYear) === session.year
            ? "classes/details/" + student.cls
            : undefined,
      };
    }),
    teachers: teachers.map((teacher) => {
      const id = teacherId(teacher);
      const assignments = session.assignments.filter(
        (assignment) => assignment.teacher === id,
      );
      return {
        id,
        title: t(teacher.name, teacher.bn),
        photoKey: "teacher-" + id,
        summary: t(teacher.subject, teacher.subjectBn),
        fields: [
          [t("Subject", "বিষয়"), t(teacher.subject, teacher.subjectBn)],
          [
            t("Assigned classes", "নির্ধারিত শ্রেণি"),
            t(teacher.classes, teacher.classesBn),
          ],
          ...assignments.map((assignment): [string, string] => {
            const subject = session.subjects.find(
              ({ code }) => code === assignment.subject,
            );
            return [
              t("Subject assignment", "বিষয় বরাদ্দ"),
              classTitle(assignment.grade, assignment.section) +
                " · " +
                (subject ? t(subject.name, subject.bn) : assignment.subject),
            ];
          }),
          [t("Weekly periods", "সাপ্তাহিক পিরিয়ড"), number(teacher.periods)],
          [attend, number(teacher.att) + "%"],
          [
            t("Class teacher", "শ্রেণি শিক্ষক"),
            t(teacher.ct ?? missing, teacher.ctBn ?? missing),
          ],
        ],
      };
    }),
    attendance: attendanceSectionData.map((section) => {
      const roster = students.filter(
        (student) => student.cls === section.cls && student.sec === section.sec,
      );
      const saved = roster.flatMap((student) => {
        const status = attendance[studentAttendanceKey(date, student)];
        return status
          ? [
              [t(student.name, student.bn), statuses[status]] as [
                string,
                string,
              ],
            ]
          : [];
      });
      return {
        id: section.cls + "-" + section.sec,
        title: classTitle(section.cls, section.sec),
        summary:
          number(section.pct) +
          "% · " +
          t("Sample attendance rate", "নমুনা উপস্থিতির হার"),
        fields: [
          [
            t("Sample class register", "নমুনা শ্রেণি খাতা"),
            number(section.total),
          ],
          [t("Sample present", "নমুনা উপস্থিত"), number(section.present)],
          [t("Sample absent", "নমুনা অনুপস্থিত"), number(section.absent)],
          [t("Sample late", "নমুনা দেরি"), number(section.late)],
          [
            t("Saved roster", "সংরক্ষিত হাজিরা") + " · " + number(date),
            saved.length ? number(saved.length) : missing,
          ],
          ...saved,
        ],
        related: "classes/details/" + section.cls,
      };
    }),
    classes: session.classes.map((entry) => ({
      id: String(entry.grade),
      title: t(entry.name, entry.bn),
      summary: number(entry.sections.length) + " " + t("sections", "টি শাখা"),
      fields: [
        [t("Academic year", "শিক্ষাবর্ষ"), number(session.year)],
        [
          t("Students in directory", "তালিকায় শিক্ষার্থী"),
          number(
            students.filter((student) => student.cls === entry.grade).length,
          ),
        ],
        ...entry.sections.map((section): [string, string] => [
          t(section.name, section.bn),
          number(
            students.filter(
              (student) =>
                student.cls === entry.grade && student.sec === section.code,
            ).length,
          ) +
            " " +
            t("students", "জন শিক্ষার্থী") +
            (section.room ? " · " + section.room : ""),
        ]),
      ],
      related: "classes",
    })),
    exams: [
      {
        id: "term-two",
        title: t("Term 2 examination", "দ্বিতীয় টার্ম পরীক্ষা"),
        summary: t("26 December 2026", "২৬ ডিসেম্বর ২০২৬"),
        fields: [
          [
            t("Start date", "শুরুর তারিখ"),
            t("26 December 2026", "২৬ ডিসেম্বর ২০২৬"),
          ],
          [t("Classes", "শ্রেণি"), t("Classes 6–10", "ষষ্ঠ–দশম")],
          [t("Results", "ফলাফল"), t("Awaiting publication", "প্রকাশ বাকি")],
        ],
        related: "reports/details/attendance",
      },
    ],
    routine: routine.draftRevision
      ? routine.draft.map((slot) => {
          const subject = session.subjects.find(
            ({ code }) => code === slot.subject,
          );
          const teacher = teachers.find(
            (entry) => teacherId(entry) === slot.teacher,
          );
          return {
            id: slot.id,
            title: subject ? t(subject.name, subject.bn) : slot.subject,
            summary: classTitle(slot.grade, slot.section),
            fields: [
              [t("Day", "দিন"), t(...weekdays[slot.day])],
              [t("Period", "পিরিয়ড"), number(slot.period)],
              [t("Time", "সময়"), number(slot.start + "–" + slot.end)],
              [
                t("Teacher", "শিক্ষক"),
                teacher ? t(teacher.name, teacher.bn) : missing,
              ],
              [t("Room", "কক্ষ"), slot.room],
            ],
            related: "routine",
          };
        })
      : session.year === demoYear
        ? routineData.map((period) => ({
            id: period.t1.replace(":", ""),
            title: t(period.en, period.bn),
            summary: number(period.t1) + " " + period.t2,
            fields: [
              [t("Start time", "শুরুর সময়"), number(period.t1) + " " + period.t2],
              [
                t("Period information", "পিরিয়ডের তথ্য"),
                t(period.metaEn, period.metaBn),
              ],
            ],
          }))
        : [],
    library: [
      {
        id: "math-handbook",
        title: t("Mathematics Handbook", "গণিত সহায়িকা"),
        summary: t("Academic · Reference", "একাডেমিক · সহায়িকা"),
        fields: [
          [t("Catalogue ID", "ক্যাটালগ আইডি"), "LIB-101"],
          [t("Total copies", "মোট কপি"), number(20)],
          [t("Available", "পাওয়া যাবে"), number(14)],
          [t("Record", "রেকর্ড"), noLive],
        ],
      },
      {
        id: "science-reader",
        title: t("General Science Reader", "সাধারণ বিজ্ঞান পাঠ"),
        summary: t("Academic · Science", "একাডেমিক · বিজ্ঞান"),
        fields: [
          [t("Catalogue ID", "ক্যাটালগ আইডি"), "LIB-102"],
          [t("Total copies", "মোট কপি"), number(16)],
          [t("Available", "পাওয়া যাবে"), number(11)],
          [t("Record", "রেকর্ড"), noLive],
        ],
      },
    ],
    fees: paymentsData.map((payment, index) => ({
      id: "payment-" + (index + 1),
      title: t(payment.name, payment.bn),
      summary: number(payment.amt) + " · " + payment.method,
      fields: [
        [t("Receipt reference", "রসিদ নম্বর"), "DEMO-FEE-" + (index + 1)],
        [t("Student", "শিক্ষার্থী"), t(payment.clsEn, payment.clsBn)],
        [amount, number(payment.amt)],
        [t("Method", "পদ্ধতি"), payment.method],
        [t("Time", "সময়"), number(payment.time)],
        [t("Payment status", "পেমেন্টের অবস্থা"), paid],
      ],
    })),
    payroll: teachers.slice(0, 3).map((teacher, index) => {
      const gross = 22500 + index * 2500;
      return {
        id: teacherId(teacher),
        title: t(teacher.name, teacher.bn),
        summary: t(
          "December 2026 · Sample payslip",
          "ডিসেম্বর ২০২৬ · নমুনা বেতনপত্র",
        ),
        photoKey: "teacher-" + teacherId(teacher),
        related: `teachers/details/${teacherId(teacher)}`,
        fields: [
          [t("Subject", "বিষয়"), t(teacher.subject, teacher.subjectBn)],
          [t("Gross pay", "মোট বেতন"), "৳" + number(gross)],
          [t("Deduction", "কর্তন"), "৳" + number(500)],
          [t("Net pay", "নিট বেতন"), "৳" + number(gross - 500)],
          [t("Record", "রেকর্ড"), noLive],
        ],
      };
    }),
    reports: [
      {
        id: "attendance",
        title: t("Attendance by section", "শাখাভিত্তিক হাজিরা"),
        summary: t("CSV · Sample section metrics", "CSV · নমুনা শাখার তথ্য"),
        fields: [
          [
            t("Included sections", "অন্তর্ভুক্ত শাখা"),
            number(attendanceSectionData.length),
          ],
          [
            t("Measures", "পরিমাপ"),
            t(
              "Total, present, absent, late and attendance rate",
              "মোট, উপস্থিত, অনুপস্থিত, দেরি ও উপস্থিতির হার",
            ),
          ],
        ],
        report: {
          filename: "school-attendance",
          rows: [
            ["Class", "Section", "Total", "Present", "Absent", "Late", "Rate"],
            ...attendanceSectionData.map((entry) => [
              entry.cls,
              entry.sec,
              entry.total,
              entry.present,
              entry.absent,
              entry.late,
              entry.pct,
            ]),
          ],
        },
      },
      {
        id: "fees",
        title: t("Fee receipt register", "ফি রসিদের খাতা"),
        summary: t("CSV · Sample payments", "CSV · নমুনা পেমেন্ট"),
        fields: [
          [
            t("Included payments", "অন্তর্ভুক্ত পেমেন্ট"),
            number(paymentsData.length),
          ],
        ],
        report: {
          filename: "school-fees",
          rows: [
            ["Student", "Class and roll", "Amount", "Method"],
            ...paymentsData.map((entry) => [
              entry.name,
              entry.clsEn,
              entry.amt,
              entry.method,
            ]),
          ],
        },
      },
    ],
    settings: [
      {
        id: "school-profile",
        title: school.name,
        summary: t("School profile", "স্কুলের প্রোফাইল"),
        fields: [
          [t("School code", "স্কুল কোড"), school.contact?.code || missing],
          [t("Address", "ঠিকানা"), school.contact?.address || missing],
          [t("Phone", "ফোন"), school.contact?.phone || missing],
          [t("Email", "ইমেইল"), school.contact?.email || missing],
          [t("Brand color", "ব্র্যান্ডের রং"), school.brandColor || "#14532d"],
        ],
      },
      {
        id: "admin-profile",
        title: school.adminName,
        summary: t("School Admin", "স্কুল অ্যাডমিন"),
        photoKey: "admin",
        fields: [
          [t("Role", "ভূমিকা"), t("School Admin", "স্কুল অ্যাডমিন")],
          [t("School", "স্কুল"), school.name],
        ],
      },
    ],
    support: [
      {
        id: "ticket-101",
        title: t("Help with a fee receipt", "ফি রসিদ নিয়ে সাহায্য"),
        summary: t("DEMO-101 · Open", "DEMO-101 · খোলা"),
        fields: [
          [t("Reference", "রেফারেন্স"), "DEMO-101"],
          [t("Category", "বিভাগ"), t("Fees", "ফি")],
          [t("Status", "অবস্থা"), t("Awaiting response", "উত্তরের অপেক্ষায়")],
          [
            t("Request", "অনুরোধ"),
            t(
              "Please confirm the receipt reference for the latest fee payment.",
              "সর্বশেষ ফি পেমেন্টের রসিদ নম্বর নিশ্চিত করুন।",
            ),
          ],
        ],
        related: "fees/details",
      },
      {
        id: "attendance-help",
        title: t("How to save attendance", "হাজিরা কীভাবে সংরক্ষণ করবেন"),
        summary: t("Support guide", "সহায়িকা"),
        fields: [
          [
            t("Instructions", "নির্দেশনা"),
            t(
              "Open Attendance, choose the class, section and date, mark the roster, then select Save Attendance.",
              "হাজিরা খুলে শ্রেণি, শাখা ও তারিখ বেছে তালিকায় চিহ্ন দিন। তারপর হাজিরা সংরক্ষণ করুন।",
            ),
          ],
        ],
        related: "attendance",
      },
    ],
  };
}
