import {
  attendanceKey,
  loadAttendance,
  saveAttendance,
  statuses,
  type Status,
} from "./attendance-store";
import { SchoolOverview, type SchoolIdentity } from "./SchoolOverview";
import { ClassesView } from "./ClassesView";
import { ExamsView } from "./ExamsView";
import { RoutineView } from "./RoutineView";
import { LibraryView } from "./LibraryView";
import { FeesView } from "./FeesView";
import { PayrollView } from "./PayrollView";
import { ReportsView } from "./ReportsView";
import { SettingsView } from "./SettingsView";
import { SupportView } from "./SupportView";
import { useEffect, useState, type ReactNode } from "react";
import { Modal, useLocale } from "../shared/ui";
import { ThemeToggle } from "../shared/theme";
import { SchoolLayout, type LayoutProps } from "./layout";
import { DashboardView } from "./DashboardView";
import { StudentsView } from "./StudentsView";
import { TeachersView } from "./TeachersView";
import { AttendanceView } from "./AttendanceView";
import { SchoolChart } from "./charts";
import { initials, schoolLists, stuClsLabel, toBn } from "./lists";
import {
  studentsData,
  teachersData,
  paymentsData,
  studentsSectionData,
  routineData,
  type SchoolStudent,
  type SchoolTeacher,
} from "./data";

const pages = {
  dashboard: DashboardView,
  students: StudentsView,
  teachers: TeachersView,
  attendance: AttendanceView,
  classes: ClassesView,
  exams: ExamsView,
  routine: RoutineView,
  library: LibraryView,
  fees: FeesView,
  payroll: PayrollView,
  reports: ReportsView,
  settings: SettingsView,
  support: SupportView,
};
function fromHash() {
  return location.hash.slice(1);
}
function scrollToSection(id: string) {
  requestAnimationFrame(() =>
    document.getElementById(id)?.scrollIntoView({
      block: "start",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    }),
  );
}
function matches(query: string, parts: (string | number | null)[]) {
  const text = parts.join(" ").toLowerCase();
  return query
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .every((term) => text.includes(term));
}

export function SchoolApp({ identity }: { identity?: SchoolIdentity }) {
  const { t, bn, change } = useLocale();
  const school = identity ?? {
    id: "sample",
    name: t("Sunrise Model School", "সানরাইজ মডেল স্কুল"),
    adminName: t("Kamal Hossain", "কামাল হোসেন"),
    contact: {
      code: "108245",
      phone: "+880 1700-000000",
      email: "office@sunrise.example",
      address: "Road 5, Dhanmondi, Dhaka 1205",
    },
    preview: false,
  };
  const [active, setActive] = useState(fromHash);
  const [period, setPeriod] = useState<"week" | "month">("week");
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [unread, setUnread] = useState(true);
  const [notifying, setNotifying] = useState(false);
  const [students, setStudents] = useState(studentsData);
  const [teachers, setTeachers] = useState(teachersData);
  const [person, setPerson] = useState<SchoolStudent | SchoolTeacher>();
  const [filters, setFilters] = useState({ student: "all", teacher: "all" });
  const [fields, setFields] = useState<Record<string, string>>({
    topSearch: "",
    stuSearch: "",
    teaSearch: "",
    attTakeClass: "9",
    attTakeSection: "A",
    attTakeDate: "2026-12-08",
  });
  const [attendance, setAttendance] = useState<Record<string, Status>>(() =>
    loadAttendance(school.id),
  );
  const [saveFailed, setSaveFailed] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const onRoute = () => {
      setActive(fromHash());
      setDrawer(false);
      setNotifying(false);
    };
    const closeOverlays = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDrawer(false);
        setNotifying(false);
      }
    };
    window.addEventListener("hashchange", onRoute);
    window.addEventListener("keydown", closeOverlays);
    return () => {
      window.removeEventListener("hashchange", onRoute);
      window.removeEventListener("keydown", closeOverlays);
    };
  }, []);
  useEffect(() => {
    document.documentElement.lang = bn ? "bn" : "en";
    document.body.classList.toggle("lang-bn", bn);
    document.title = school.name + (bn ? " · স্কুল অ্যাডমিন" : " · School Admin");
  }, [bn, school.name]);
  useEffect(() => {
    document.body.classList.toggle("sb-collapsed", collapsed);
  }, [collapsed]);
  useEffect(() => {
    document.body.classList.toggle("drawer-open", drawer);
  }, [drawer]);
  useEffect(() => {
    if (!notifying) return;
    const close = (e: PointerEvent) => {
      if (
        e.target instanceof Element &&
        !e.target.closest("#notifPanel,#bellBtn")
      )
        setNotifying(false);
    };
    window.addEventListener("pointerdown", close);
    return () => window.removeEventListener("pointerdown", close);
  }, [notifying]);

  const route = Object.hasOwn(pages, active)
    ? (active as keyof typeof pages)
    : "dashboard";
  const Page = pages[route];
  const number = (value: string | number) => (bn ? toBn(value) : String(value));
  const setFilter: LayoutProps["setFilter"] = (group, value) =>
    setFilters((current) => ({ ...current, [group]: value }));
  const navigate = (key: string) => {
    setActive(key);
    setDrawer(false);
    setNotifying(false);
    if (fromHash() !== key) history.pushState(null, "", "#" + key);
    window.scrollTo(0, 0);
  };
  const changeField = (name: string, value: string) => {
    setFields((current) => ({ ...current, [name]: value }));
    if (name.startsWith("attTake")) {
      setSaved(false);
      setSaveFailed(false);
    }
  };
  const studentList = students.filter(
    (s) =>
      (filters.student === "all" || filters.student === String(s.cls)) &&
      matches(fields.topSearch + " " + fields.stuSearch, [
        s.name,
        s.bn,
        s.cls + s.sec,
        s.roll,
        toBn(s.roll),
        "Class",
        "Roll",
      ]),
  );
  const teacherList = teachers.filter(
    (s) =>
      (filters.teacher === "all" || filters.teacher === s.dept) &&
      matches(fields.topSearch + " " + fields.teaSearch, [
        s.name,
        s.bn,
        s.subject,
        s.subjectBn,
        s.classes,
        s.classesBn,
        s.ct,
        s.ctBn,
      ]),
  );
  const payments = paymentsData.filter((p) =>
    matches(fields.topSearch, [p.name, p.bn, p.clsEn, p.clsBn, p.method]),
  );
  const roster = students
    .filter(
      (s) =>
        String(s.cls) === fields.attTakeClass &&
        s.sec === fields.attTakeSection,
    )
    .sort((first, second) => first.roll - second.roll);
  const key = (s: SchoolStudent) =>
    attendanceKey(fields.attTakeDate, s.cls, s.sec, s.roll);
  const statusLabel = {
    present: t("Present", "উপস্থিত"),
    absent: t("Absent", "অনুপস্থিত"),
    late: t("Late", "দেরি"),
  };
  const tones = { present: "green", absent: "rose", late: "amber" };
  const statusOf = (s: SchoolStudent) => attendance[key(s)] ?? "present";
  const counts = statuses.map(
    (status) =>
      number(roster.filter((s) => statusOf(s) === status).length) +
      " " +
      statusLabel[status],
  );
  const dateLabel = fields.attTakeDate
    ? new Intl.DateTimeFormat(bn ? "bn-BD" : "en-GB", {
        dateStyle: "medium",
        timeZone: "UTC",
      }).format(new Date(fields.attTakeDate + "T00:00:00Z"))
    : "";
  const lists = schoolLists({
    bn,
    students: studentList,
    teachers: teacherList,
    allStudents: students,
    allTeachers: teachers,
    payments,
    selectClass: (cls) => {
      if (route === "classes") navigate("students");
      setFilter("student", cls);
      scrollToSection("sec-stu-directory");
    },
    selectDepartment: (dept) => {
      setFilter("teacher", dept);
      scrollToSection("sec-tea-directory");
    },
    showPerson: setPerson,
  });
  const empty = (
    <p className="demo-empty">{t("No sample records", "নমুনা রেকর্ড নেই")}</p>
  );
  const blankRow = (columns: number) => (
    <tr>
      <td colSpan={columns}>{empty}</td>
    </tr>
  );
  const slots: Record<string, ReactNode> = {
    ...lists,
    classesViewCards: lists.classCards,
    sectionStrengthBody: studentsSectionData.map((c) => (
      <tr key={c.cls}>
        <td>
          {t("Class", "শ্রেণি")} {number(c.cls)}
        </td>
        <td>{number(c.sections)}</td>
        <td>{number(c.boys)}</td>
        <td>{number(c.girls)}</td>
        <td>{number(c.count)}</td>
        <td>{t(c.teacher, c.teacherBn)}</td>
      </tr>
    )),
    routineFullList: lists.routineList,
    routineNowList:
      lists.routineList[routineData.findIndex((item) => item.type === "now")],
    routineWeekBody: blankRow(7),
    feesPayList: lists.payList,
    feesMixChart: <SchoolChart kind="fee" size={152} />,
    feesTrendChart: empty,
    feesMethodList: empty,
    examChart: empty,
    examTopList: empty,
    examScheduleBody: blankRow(5),
    examGradeList: empty,
    bookCards: empty,
    bookIssueList: empty,
    popularBooksBody: blankRow(5),
    payrollBody: blankRow(6),
    payrollDeptList: empty,
    reportCards: empty,
    reportHistoryBody: blankRow(5),
    supportTicketList: empty,
    faqList: empty,
    theme: <ThemeToggle />,
    pageTitle: {
      dashboard: t("Dashboard", "ড্যাশবোর্ড"),
      students: t("Students", "শিক্ষার্থী"),
      teachers: t("Teachers", "শিক্ষক"),
      attendance: t("Attendance", "উপস্থিতি"),
      classes: t("Classes & Sections", "শ্রেণি ও শাখা"),
      exams: t("Exams & Results", "পরীক্ষা ও ফলাফল"),
      routine: t("Class Routine", "ক্লাস রুটিন"),
      library: t("Library", "লাইব্রেরি"),
      fees: t("Fees & Payments", "ফি ও পেমেন্ট"),
      payroll: t("Teacher Payroll", "শিক্ষক বেতন"),
      reports: t("Reports", "রিপোর্ট"),
      settings: t("Settings", "সেটিংস"),
      support: t("Support", "সাপোর্ট"),
    }[route],
    attChart: <SchoolChart kind="attendance" monthly={period === "month"} />,
    feeChart: <SchoolChart kind="fee" />,
    sparkChart: <SchoolChart kind="spark" />,
    enrollChart: <SchoolChart kind="enrollment" />,
    levelChart: <SchoolChart kind="level" />,
    subjectChart: <SchoolChart kind="subjects" />,
    typeChart: <SchoolChart kind="teacherType" />,
    attViewChart: <SchoolChart kind="attendance" />,
    stuCount: number(studentList.length) + " " + t("students", "শিক্ষার্থী"),
    teaCount: number(teacherList.length) + " " + t("teachers", "শিক্ষক"),
    teaKpiTotal: number(68 + teachers.length - teachersData.length),
    teaTypePerm: number(58 + teachers.length - teachersData.length),
    teaKpiDuty: number(62 + teachers.length - teachersData.length),
    teaKpiMale: number(45 + teachers.length - teachersData.length),
    teaKpiMalePct:
      number(
        Math.round(
          ((45 + teachers.length - teachersData.length) * 100) /
            (68 + teachers.length - teachersData.length),
        ),
      ) + "%",
    teaKpiFemalePct:
      number(Math.round(2300 / (68 + teachers.length - teachersData.length))) +
      "%",
    teaKpiRatio: number(
      "1:" + Math.round(1284 / (68 + teachers.length - teachersData.length)),
    ),
    attTakeDateLabel: dateLabel,
    attSaveError: saveFailed && (
      <span className="chip rose" role="alert">
        {t(
          "Could not save attendance on this device.",
          "এই ডিভাইসে হাজিরা সংরক্ষণ করা যায়নি।",
        )}
      </span>
    ),
    attTakeSavedText:
      t("Attendance saved on this device", "এই ডিভাইসে হাজিরা সংরক্ষণ হয়েছে") +
      " · " +
      dateLabel +
      " · " +
      counts.join(" · "),
    attTakeSummary: statuses.map((status, index) => (
      <span key={status} className={"chip " + tones[status]}>
        {counts[index]}
      </span>
    )),
    attTakeList: roster.map((s) => (
      <div key={key(s)} className="stu-item att-take-item">
        <div className="avatar" style={{ background: s.bg }}>
          {initials(s.name)}
        </div>
        <div className="who">
          <div className="n">{t(s.name, s.bn)}</div>
          <div className="s">
            {t("Roll", "রোল")} {number(s.roll)}
          </div>
        </div>
        <div
          className="att-status-group"
          role="group"
          aria-label={t(s.name, s.bn)}
        >
          {statuses.map((status) => (
            <button
              key={status}
              type="button"
              className={
                "att-status-btn " +
                (status === statusOf(s) ? "on-" + status : "")
              }
              aria-pressed={statusOf(s) === status}
              onClick={() => {
                setAttendance((current) => ({ ...current, [key(s)]: status }));
                setSaved(false);
              }}
            >
              {statusLabel[status]}
            </button>
          ))}
        </div>
      </div>
    )),
  };
  const actions = {
    collapseBtn: () => setCollapsed((value) => !value),
    menuBtn: () => setDrawer(true),
    bnavMenu: () => setDrawer(true),
    drawerOverlay: () => setDrawer(false),
    langEn: () => change("en"),
    langBn: () => change("bn"),
    bellBtn: () => {
      setUnread(false);
      setNotifying((value) => !value);
    },
    perWeek: () => setPeriod("week"),
    perMonth: () => setPeriod("month"),
    addStudentBtn: () => {
      setStudents((current) => [
        {
          name: "Nabila Rahman",
          bn: "নাবিলা রহমান",
          cls: 6,
          sec: "A",
          roll: 32 + current.length - studentsData.length,
          att: 100,
          sch: false,
          bg: "#6B5CA5",
        },
        ...current,
      ]);
      setFilter("student", "all");
      changeField("stuSearch", "");
      changeField("topSearch", "");
      scrollToSection("sec-stu-directory");
    },
    addTeacherBtn: () => {
      setTeachers((current) => [
        {
          name: "Faridul Islam",
          bn: "ফরিদুল ইসলাম",
          dept: "ms",
          subject: "Science",
          subjectBn: "বিজ্ঞান",
          classes: "Class 8D",
          classesBn: "৮ম ঘ",
          periods: 13 + current.length - teachersData.length,
          att: 100,
          ct: null,
          ctBn: null,
          bg: "#1F6C9F",
        },
        ...current,
      ]);
      setFilter("teacher", "all");
      changeField("teaSearch", "");
      changeField("topSearch", "");
      scrollToSection("sec-tea-directory");
    },
    attMarkAllBtn: () => {
      setAttendance((current) => ({
        ...current,
        ...Object.fromEntries(roster.map((s) => [key(s), "present"])),
      }));
      setSaved(false);
    },
    attSaveBtn: () => {
      if (!roster.length || !fields.attTakeDate) return;
      try {
        saveAttendance(
          school.id,
          Object.fromEntries(
            roster.map((student) => [key(student), statusOf(student)]),
          ),
        );
        setSaved(true);
        setSaveFailed(false);
      } catch {
        setSaved(false);
        setSaveFailed(true);
      }
    },
    attQuickTakeBtn: () => scrollToSection("sec-take-attendance"),
  };
  const props: LayoutProps = {
    school,
    t,
    number,
    actions,
    navigate,
    active: route,
    slots,
    fields,
    changeField,
    filters,
    setFilter,
    period,
    bangla: bn,
    notifying,
    unread,
    visible: {
      stuEmpty: studentList.length === 0,
      teaEmpty: teacherList.length === 0,
      payEmpty: payments.length === 0,
      attTakeEmpty: roster.length === 0,
      attTakeSaved: saved,
    },
  };
  return (
    <SchoolLayout {...props}>
      {route === "dashboard" && (
        <SchoolOverview school={school} navigate={navigate} />
      )}
      <Page {...props} />
      {person && (
        <Modal
          title={t(person.name, person.bn)}
          close={() => setPerson(undefined)}
        >
          <p>
            {"cls" in person
              ? stuClsLabel(person, bn) +
                " · " +
                t("Roll", "রোল") +
                " " +
                number(person.roll)
              : t(person.subject, person.subjectBn) +
                " · " +
                t(person.classes, person.classesBn)}
          </p>
          <p>
            {t("Attendance", "উপস্থিতি")} {number(person.att)}%
          </p>
        </Modal>
      )}
    </SchoolLayout>
  );
}
