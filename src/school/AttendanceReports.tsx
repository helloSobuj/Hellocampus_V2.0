import { useState } from "react";
import { Icon, Tile, useLocale } from "../shared/ui";
import { downloadCsv } from "../platform/demo";
import {
  academicStudents,
  selectedSession,
  type AcademicSetup,
} from "./academic-data";
import {
  statuses,
  studentAttendanceKey,
  type AttendanceCorrection,
  type AttendanceRegister,
  type Status,
} from "./attendance-store";
import type { SchoolStudent } from "./data";
import { studentId } from "./detail-records";
import { SchoolTable } from "./SchoolTable";

const labels: Record<Status, [string, string]> = {
  present: ["Present", "উপস্থিত"],
  absent: ["Absent", "অনুপস্থিত"],
  late: ["Late", "দেরি"],
};

export function AttendanceReports({
  academic,
  register,
  corrections,
  initialMonth,
  view,
  navigate,
}: {
  academic: AcademicSetup;
  register: AttendanceRegister;
  corrections: AttendanceCorrection[];
  initialMonth: string;
  view: "reports" | "history";
  navigate: (route: string) => void;
}) {
  const { t, bn, num } = useLocale();
  const [year, setYear] = useState(academic.selectedYear);
  const [month, setMonth] = useState(initialMonth.slice(5, 7) || "01");
  const [grade, setGrade] = useState("all");
  const [section, setSection] = useState("all");
  const session =
    academic.sessions.find((entry) => entry.year === year) ??
    selectedSession(academic);
  const monthKey = session.year + "-" + month;
  const classes = [...session.classes].sort(
    (first, second) => first.grade - second.grade,
  );
  const sections = [
    ...new Map(
      classes
        .filter((entry) => grade === "all" || String(entry.grade) === grade)
        .flatMap((entry) =>
          entry.sections.map((item) => [item.code, item] as const),
        ),
    ).values(),
  ];
  const students = academicStudents(academic, session.year)
    .filter(
      (student) =>
        (grade === "all" || String(student.cls) === grade) &&
        (section === "all" || student.sec === section),
    )
    .sort(
      (a, b) => a.cls - b.cls || a.sec.localeCompare(b.sec) || a.roll - b.roll,
    );
  const byKey = new Map(
    students.map((student) => [
      studentAttendanceKey("", student).slice(1),
      studentId(student),
    ]),
  );
  const studentDetails = new Map(
    students.map((student) => [studentId(student), student]),
  );
  const counts = new Map(
    students.map((student) => [
      studentId(student),
      { present: 0, absent: 0, late: 0 },
    ]),
  );
  for (const [key, status] of Object.entries(register)) {
    if (!key.startsWith(monthKey + "-") || !status) continue;
    const id = byKey.get(key.slice(11));
    const row = id ? counts.get(id) : undefined;
    if (row) row[status]++;
  }
  const report = students.flatMap((student) => {
    const count = counts.get(studentId(student));
    if (!count) return [];
    return [
      { student, ...count, total: count.present + count.absent + count.late },
    ];
  });
  const total = report.reduce(
    (sum, row) => ({
      present: sum.present + row.present,
      absent: sum.absent + row.absent,
      late: sum.late + row.late,
    }),
    { present: 0, absent: 0, late: 0 },
  );
  const history = corrections.flatMap((entry) => {
    if (!entry.key.startsWith(monthKey + "-")) return [];
    const id = byKey.get(entry.key.slice(11));
    const student = id ? studentDetails.get(id) : undefined;
    return student ? [{ ...entry, student }] : [];
  });
  const locale = bn ? "bn-BD" : "en-GB";
  const months = new Intl.DateTimeFormat(locale, {
    month: "long",
    timeZone: "UTC",
  });
  const day = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  const edited = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Dhaka",
  });
  const className = (student: SchoolStudent) => {
    const group = classes.find(({ grade }) => grade === student.cls);
    const team = group?.sections.find(({ code }) => code === student.sec);
    return group && team
      ? t(group.name, group.bn) + " · " + t(team.name, team.bn)
      : num(student.cls) + " · " + student.sec;
  };
  const studentName = (student: SchoolStudent) => t(student.name, student.bn);
  const title =
    view === "reports"
      ? t("Monthly attendance report", "মাসিক হাজিরা রিপোর্ট")
      : t("Attendance correction history", "হাজিরা সংশোধনের ইতিহাস");
  const download = () => {
    const headings = [
      t("Academic year", "শিক্ষাবর্ষ"),
      t("Month", "মাস"),
      t("Student", "শিক্ষার্থী"),
      t("Roll", "রোল"),
      t("Class & section", "শ্রেণি ও শাখা"),
      ...statuses.map((status) => t(...labels[status])),
      t("Recorded days", "রেকর্ড করা দিন"),
    ];
    const rows = report.map(({ student, present, absent, late, total }) => [
      session.year,
      monthKey,
      studentName(student),
      student.roll,
      className(student),
      present,
      absent,
      late,
      total,
    ]);
    downloadCsv(
      [headings, ...rows],
      "attendance-" + monthKey + "-" + grade + "-" + section,
    );
  };

  return (
    <section className="card school-ops-card attendance-report">
      <div className="school-ops-heading">
        <div className="card-head">
          <Tile
            name={view === "reports" ? "chart-bar" : "clock-counter-clockwise"}
          />
          <h2 className="card-title">{title}</h2>
        </div>
        {view === "reports" && (
          <button
            type="button"
            className="btn-primary"
            disabled={!report.length}
            onClick={download}
          >
            <Icon name="download-simple" />{" "}
            {t("Download CSV", "CSV ডাউনলোড করুন")}
          </button>
        )}
      </div>
      <AttendanceLinks navigate={navigate} current={view} />
      <div className="school-ops-fields">
        <label className="field">
          <span className="field-label">{t("Academic year", "শিক্ষাবর্ষ")}</span>
          <select
            className="input"
            value={year}
            onChange={(event) => {
              setYear(Number(event.target.value));
              setGrade("all");
              setSection("all");
            }}
          >
            {[...academic.sessions]
              .sort((a, b) => b.year - a.year)
              .map((item) => (
                <option key={item.year} value={item.year}>
                  {num(item.year)}
                </option>
              ))}
          </select>
        </label>
        <label className="field">
          <span className="field-label">{t("Month", "মাস")}</span>
          <select
            className="input"
            value={month}
            onChange={(event) => setMonth(event.target.value)}
          >
            {Array.from({ length: 12 }, (_, index) => {
              const value = String(index + 1).padStart(2, "0");
              return (
                <option key={value} value={value}>
                  {months.format(new Date(Date.UTC(session.year, index, 1)))}
                </option>
              );
            })}
          </select>
        </label>
        <label className="field">
          <span className="field-label">{t("Class", "শ্রেণি")}</span>
          <select
            className="input"
            value={grade}
            onChange={(event) => {
              setGrade(event.target.value);
              setSection("all");
            }}
          >
            <option value="all">{t("All classes", "সব শ্রেণি")}</option>
            {classes.map((entry) => (
              <option key={entry.grade} value={entry.grade}>
                {t(entry.name, entry.bn)}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span className="field-label">{t("Section", "শাখা")}</span>
          <select
            className="input"
            value={section}
            onChange={(event) => setSection(event.target.value)}
          >
            <option value="all">{t("All sections", "সব শাখা")}</option>
            {sections.map((entry) => (
              <option key={entry.code} value={entry.code}>
                {grade === "all" ? entry.code : t(entry.name, entry.bn)}
              </option>
            ))}
          </select>
        </label>
      </div>
      {view === "reports" ? (
        <>
          <div
            className="att-summary"
            aria-label={t("Monthly totals", "মাসিক মোট হিসাব")}
          >
            {statuses.map((status) => (
              <span
                key={status}
                className={
                  "chip " +
                  (status === "present"
                    ? "green"
                    : status === "absent"
                      ? "rose"
                      : "amber")
                }
              >
                {t(...labels[status])} {num(total[status])}
              </span>
            ))}
          </div>
          <p className="card-sub">
            {t(
              "Counts use saved attendance only.",
              "হিসাবে শুধু সংরক্ষিত হাজিরা ধরা হয়েছে।",
            )}
          </p>
          <SchoolTable
            label={title}
            rows={report}
            rowKey={({ student }) => studentId(student)}
            columns={[
              {
                label: t("Student", "শিক্ষার্থী"),
                render: ({ student }) => (
                  <>
                    {studentName(student)}
                    <br />
                    {t("Roll", "রোল")} {num(student.roll)}
                  </>
                ),
              },
              {
                label: t("Class & section", "শ্রেণি ও শাখা"),
                render: ({ student }) => className(student),
              },
              ...statuses.map((status) => ({
                label: t(...labels[status]),
                render: (row: (typeof report)[number]) => num(row[status]),
              })),
              {
                label: t("Recorded days", "রেকর্ড করা দিন"),
                render: (row) => num(row.total),
              },
            ]}
            empty={t(
              "No students match these filters.",
              "এই ফিল্টারে কোনো শিক্ষার্থী মেলেনি।",
            )}
          />
        </>
      ) : (
        <SchoolTable
          label={title}
          rows={history}
          rowKey={(entry) => entry.id}
          columns={[
            {
              label: t("Student", "শিক্ষার্থী"),
              render: ({ student }) => (
                <>
                  {studentName(student)}
                  <br />
                  {className(student)} · {t("Roll", "রোল")} {num(student.roll)}
                </>
              ),
            },
            {
              label: t("Attendance date", "হাজিরার তারিখ"),
              render: (entry) =>
                day.format(new Date(entry.key.slice(0, 10) + "T00:00:00Z")),
            },
            {
              label: t("Change", "পরিবর্তন"),
              render: (entry) =>
                t(...labels[entry.before]) + " → " + t(...labels[entry.after]),
            },
            {
              label: t("Reason", "কারণ"),
              className: "attendance-reason-cell",
              render: (entry) => entry.reason,
            },
            {
              label: t("Changed by", "সংশোধন করেছেন"),
              render: (entry) => (
                <>
                  {entry.editor.name}
                  <br />
                  {entry.editor.role === "teacher"
                    ? t("Teacher", "শিক্ষক")
                    : t("School admin", "স্কুল অ্যাডমিন")}
                </>
              ),
            },
            {
              label: t("Changed at", "সংশোধনের সময়"),
              render: (entry) => edited.format(new Date(entry.at)),
            },
          ]}
          empty={t(
            "No corrections match these filters.",
            "এই ফিল্টারে কোনো সংশোধন পাওয়া যায়নি।",
          )}
        />
      )}
    </section>
  );
}

export function AttendanceLinks({
  navigate,
  current = "attendance",
}: {
  navigate: (route: string) => void;
  current?: "attendance" | "reports" | "history";
}) {
  const { t } = useLocale();
  const links = [
    {
      view: "attendance",
      route: "attendance",
      title: t("Attendance register", "হাজিরা খাতা"),
    },
    {
      view: "reports",
      route: "attendance/reports",
      title: t("Monthly report", "মাসিক রিপোর্ট"),
    },
    {
      view: "history",
      route: "attendance/history",
      title: t("Correction history", "সংশোধনের ইতিহাস"),
    },
  ];
  return (
    <nav
      className="school-academic-tabs attendance-navigation"
      aria-label={t("Attendance views", "হাজিরা বিভাগ")}
    >
      {links.map(({ view, route, title }) => (
        <button
          key={view}
          type="button"
          className={"filter-chip" + (current === view ? " on" : "")}
          aria-current={current === view ? "page" : undefined}
          onClick={() => navigate(route)}
        >
          {title}
        </button>
      ))}
    </nav>
  );
}
