import {
  SchoolAvatar,
  SchoolDetailDirectory,
  SchoolRecordDetail,
} from "./SchoolDetails";
import {
  readSchoolDetails,
  schoolTabs,
  studentId,
  teacherId,
  type DetailRecord,
  type SchoolTab,
} from "./detail-records";
import {
  getSchoolPhoto,
  readSchoolPhotos,
  saveSchoolPhoto,
} from "./detail-photos";
import {
  studentAttendanceKey,
  statuses,
  type AttendanceIssue,
} from "./attendance-store";
import {
  academicStudents,
  changeAcademic,
  demoYear,
  enrollmentStudent,
  selectedSession,
  type AcademicChange,
} from "./academic-data";
import { AdmissionsView } from "./AdmissionsView";
import { NoticesView } from "./NoticesView";
import { PendingAttendance, SchoolTasks } from "./SchoolTasks";
import {
  OutstandingFees,
  StudentHistory,
  StudentTable,
} from "./StudentRecords";
import {
  enrollAdmission,
  getDueFees,
  isAdmissionPending,
  readOperations,
  saveOperations,
  type SchoolOperations,
} from "./school-operations";
import "./school-operations.css";
import { SchoolOverview, type SchoolIdentity } from "./SchoolOverview";
import { ClassesView } from "./ClassesView";
import { ExamsView } from "./ExamsView";
import { RoutineView } from "./RoutineView";
import { RoutineAgenda } from "./RoutineAgenda";
import {
  changeRoutine,
  emptyRoutine,
  readRoutines,
  writeRoutines,
  type RoutineChange,
} from "./routine-data";
import { useRoutines } from "./use-routines";
import { LibraryView } from "./LibraryView";
import { FeesView } from "./FeesView";
import { PayrollView } from "./PayrollView";
import { ReportsView } from "./ReportsView";
import { SettingsView } from "./SettingsView";
import { SupportView } from "./SupportView";
import { useEffect, useState, type ReactNode } from "react";
import { Icon, useLocale } from "../shared/ui";
import { ThemeToggle } from "../shared/theme";
import { SchoolLayout, type LayoutProps } from "./layout";
import { DashboardView } from "./DashboardView";
import { StudentsView } from "./StudentsView";
import { TeachersView } from "./TeachersView";
import { AttendanceView } from "./AttendanceView";
import { AttendanceReports } from "./AttendanceReports";
import {
  AttendanceCorrectionInput,
  attendanceIssueText,
} from "./AttendanceCorrectionInput";
import { useAttendanceRegister } from "./use-attendance-register";
import { SchoolChart } from "./charts";
import { schoolLists, stuClsLabel, toBn } from "./lists";
import { teachersData, paymentsData, type SchoolStudent } from "./data";

const pages = {
  dashboard: DashboardView,
  students: StudentsView,
  teachers: TeachersView,
  attendance: AttendanceView,
  exams: ExamsView,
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
function dhakaDate() {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Dhaka" }).format(
    new Date(),
  );
}
function sessionDate(date: string, year: number) {
  if (!date || date.startsWith(year + "-")) return date;
  return year === demoYear ? "2026-12-08" : year + "-01-01";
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
  const [operations, setOperations] = useState(() => readOperations(school.id));
  const [routines, setRoutines] = useRoutines(school.id);
  const mutateOperations = <Issue extends string>(
    update: (current: SchoolOperations) => SchoolOperations | Issue,
  ): Issue | "storage" | undefined => {
    try {
      const next = update(readOperations(school.id));
      if (typeof next === "string") return next;
      saveOperations(school.id, next);
      setOperations(next);
      return undefined;
    } catch {
      return "storage";
    }
  };
  const { academic } = operations;
  const teachers = [...operations.addedTeachers, ...teachersData];
  const session = selectedSession(academic);
  const routine = routines[session.year] ?? emptyRoutine;
  const saveRoutine = (change: RoutineChange, revision: number) => {
    try {
      const current = readRoutines(school.id);
      const latest = readOperations(school.id);
      const currentSession = latest.academic.sessions.find(
        ({ year }) => year === session.year,
      );
      if (!currentSession) return "stale" as const;
      const next = changeRoutine(
        current[session.year] ?? emptyRoutine,
        revision,
        change,
        currentSession,
        [...latest.addedTeachers, ...teachersData],
      );
      if (typeof next === "string") {
        setRoutines(current);
        setOperations(latest);
        return next;
      }
      const updated = { ...current, [session.year]: next };
      writeRoutines(school.id, updated);
      setRoutines(updated);
      return undefined;
    } catch {
      return "storage" as const;
    }
  };
  const students = academicStudents(academic, session.year);
  const saveAcademic = (change: AcademicChange) => {
    const issue = mutateOperations((current) => {
      if (
        change.kind === "assignment" &&
        !teachers.some((teacher) => teacherId(teacher) === change.value.teacher)
      )
        return "missing";
      const next = changeAcademic(current.academic, change);
      return typeof next === "string" ? next : { ...current, academic: next };
    });
    if (!issue && (change.kind === "select" || change.kind === "year")) {
      setFilter("student", "all");
      changeField("stuSection", "all");
      changeField("attTakeDate", sessionDate(today, change.year));
    }
    return issue;
  };
  const today = dhakaDate();
  const [photos, setPhotos] = useState(() => readSchoolPhotos(school.id));
  const [filters, setFilters] = useState({ student: "all", teacher: "all" });
  const [fields, setFields] = useState<Record<string, string>>({
    topSearch: "",
    stuSearch: "",
    stuSection: "all",
    teaSearch: "",
    attTakeClass: "9",
    attTakeSection: "A",
    attTakeDate: sessionDate("2026-12-08", session.year),
  });
  const register = useAttendanceRegister(school.id);
  const savedAttendance = register.ledger.register;
  const [correctionReason, setCorrectionReason] = useState("");
  const [saveIssue, setSaveIssue] = useState<AttendanceIssue>();
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const onRoute = () => {
      setActive(fromHash());
      window.scrollTo(0, 0);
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

  const [tab, section, detailId, detailKind] = active.split("/");
  const route = Object.hasOwn(schoolTabs, tab)
    ? (tab as SchoolTab)
    : "dashboard";
  const detailsOpen = section === "details";
  const customTab = route === "admissions" || route === "notices";
  const Page =
    customTab || route === "classes" || route === "routine"
      ? null
      : pages[route];
  const studentsForDetails =
    route === "students" && detailsOpen && detailId
      ? [
          ...academicStudents(academic, demoYear),
          ...academic.enrollments
            .filter(({ year }) => year !== demoYear)
            .map(enrollmentStudent),
        ]
      : students;
  const studentForHistory =
    route === "students" && detailsOpen && detailId
      ? studentsForDetails.find((student) => studentId(student) === detailId)
      : undefined;
  const studentHistory =
    studentForHistory && (detailKind === "attendance" || detailKind === "fees")
      ? detailKind
      : null;
  const pendingSections = [
    ...new Map(
      students
        .filter(
          (student) =>
            today.startsWith(session.year + "-") &&
            !savedAttendance[studentAttendanceKey(today, student)],
        )
        .map(({ cls, sec }) => [cls + "-" + sec, { cls, sec }]),
    ).values(),
  ].sort((a, b) => a.cls - b.cls || a.sec.localeCompare(b.sec));
  const formatDate = (date: string) =>
    new Intl.DateTimeFormat(bn ? "bn-BD" : "en-GB", {
      dateStyle: "medium",
      timeZone: "UTC",
    }).format(new Date(date + "T00:00:00Z"));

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
      setSaveIssue(undefined);
      setCorrectionReason("");
    }
  };
  const studentClassLabel = (student: SchoolStudent) => {
    const group = session.classes.find(({ grade }) => grade === student.cls);
    const section = group?.sections.find(({ code }) => code === student.sec);
    return group && section
      ? t(group.name, group.bn) + " · " + t(section.name, section.bn)
      : stuClsLabel(student, bn);
  };
  const studentList = students.filter(
    (s) =>
      (filters.student === "all" || filters.student === String(s.cls)) &&
      (fields.stuSection === "all" || fields.stuSection === s.sec) &&
      matches(fields.topSearch + " " + fields.stuSearch, [
        s.name,
        s.bn,
        stuClsLabel(s, false),
        stuClsLabel(s, true),
        studentClassLabel(s),
        "Roll " + String(s.roll).padStart(2, "0"),
        "রোল " + toBn(String(s.roll).padStart(2, "0")),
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
  const attendanceClass =
    session.classes.find(
      (group) => String(group.grade) === fields.attTakeClass,
    ) ?? session.classes[0];
  const attendanceSection =
    attendanceClass?.sections.find(
      ({ code }) => code === fields.attTakeSection,
    ) ?? attendanceClass?.sections[0];
  const roster = students
    .filter(
      (student) =>
        student.cls === attendanceClass?.grade &&
        student.sec === attendanceSection?.code,
    )
    .sort((first, second) => first.roll - second.roll);
  const attendanceDate = sessionDate(fields.attTakeDate, session.year);
  const key = (s: SchoolStudent) => studentAttendanceKey(attendanceDate, s);
  const statusLabel = {
    present: t("Present", "উপস্থিত"),
    absent: t("Absent", "অনুপস্থিত"),
    late: t("Late", "দেরি"),
  };
  const tones = { present: "green", absent: "rose", late: "amber" };
  const rosterKeys = roster.map(key);
  const needsCorrectionReason = register.needsReason(rosterKeys);
  const statusOf = (s: SchoolStudent) => register.status(key(s)) ?? "present";
  const counts = statuses.map(
    (status) =>
      number(roster.filter((s) => statusOf(s) === status).length) +
      " " +
      statusLabel[status],
  );
  const dateLabel = attendanceDate ? formatDate(attendanceDate) : "";
  const openAttendance = (cls: number, sec: string) => {
    changeField("attTakeClass", String(cls));
    changeField("attTakeSection", sec);
    changeField("attTakeDate", today);
    navigate("attendance");
    scrollToSection("sec-take-attendance");
  };
  const openStudents = (grade: number, section = "all") => {
    setFilter("student", String(grade));
    changeField("stuSection", section);
    changeField("stuSearch", "");
    changeField("topSearch", "");
    navigate("students");
    scrollToSection("sec-stu-directory");
  };
  const lists = schoolLists({
    bn,
    teachers: teacherList,
    allStudents: students,
    allTeachers: teachers,
    payments,
    selectClass: (cls) => openStudents(Number(cls)),
    selectDepartment: (dept) => {
      setFilter("teacher", dept);
      scrollToSection("sec-tea-directory");
    },
    showPerson: (person) =>
      navigate(
        "cls" in person
          ? "students/details/" + studentId(person)
          : "teachers/details/" + teacherId(person),
      ),
    openRecord: (tab, id) => navigate(tab + "/details/" + id),
    photos,
  });
  const empty = (
    <p className="demo-empty">{t("No sample records", "নমুনা রেকর্ড নেই")}</p>
  );
  const records = readSchoolDetails({
    students: studentsForDetails,
    session,
    routine,
    teachers,
    attendance: savedAttendance,
    school,
    date: attendanceDate,
    t,
    number,
  });
  const recordLink = (tab: SchoolTab, record: DetailRecord) => (
    <button
      type="button"
      className="school-detail-back"
      onClick={() => navigate(tab + "/details/" + record.id)}
    >
      {record.title} <Icon name="caret-right" />
    </button>
  );
  const detailLinks = (tab: SchoolTab) => (
    <ul className="school-detail-inline">
      {records[tab].map((record) => (
        <li key={record.id}>
          {recordLink(tab, record)}
          <small>{record.summary}</small>
        </li>
      ))}
    </ul>
  );
  const blankRow = (columns: number) => (
    <tr>
      <td colSpan={columns}>{empty}</td>
    </tr>
  );
  const slots: Record<string, ReactNode> = {
    ...lists,
    routineDate:
      routine.published || routine.draftRevision || session.year !== demoYear
        ? formatDate(today)
        : t("Sunday · 08 Dec", "রবিবার · ০৮ ডিসে"),
    routineLive: !routine.published &&
      !routine.draftRevision &&
      session.year === demoYear && (
        <span className="chip green">
          <span className="live-dot" /> {t("LIVE", "চলছে")}
        </span>
      ),
    routineList:
      routine.published ||
      routine.draftRevision ||
      session.year !== demoYear ? (
        <RoutineAgenda
          rows={
            routine.published?.slots.filter(
              ({ slot }) =>
                slot.day === new Date(today + "T00:00:00Z").getUTCDay(),
            ) ?? []
          }
        />
      ) : (
        lists.routineList
      ),
    feesPayList: lists.payList,
    feesMixChart: <SchoolChart kind="fee" size={152} />,
    feesTrendChart: empty,
    feesMethodList: empty,
    examChart: empty,
    examTopList: empty,
    examScheduleBody: records.exams.map((record) => (
      <tr key={record.id}>
        <td>{recordLink("exams", record)}</td>
        <td>{record.summary}</td>
        <td>{record.fields[1][1]}</td>
        <td>—</td>
        <td>{record.fields[2][1]}</td>
      </tr>
    )),
    examGradeList: empty,
    bookCards: detailLinks("library"),
    bookIssueList: empty,
    popularBooksBody: records.library.map((record) => (
      <tr key={record.id}>
        <td>{recordLink("library", record)}</td>
        <td>—</td>
        <td>{record.summary}</td>
        <td>{record.fields[1][1]}</td>
        <td>—</td>
      </tr>
    )),
    payrollBody: records.payroll.map((record) => (
      <tr key={record.id}>
        <td>{recordLink("payroll", record)}</td>
        <td>{record.fields[0][1]}</td>
        <td>{record.fields[1][1]}</td>
        <td>{record.fields[2][1]}</td>
        <td>{record.fields[3][1]}</td>
        <td>{record.fields[4][1]}</td>
      </tr>
    )),
    payrollDeptList: empty,
    reportCards: detailLinks("reports"),
    reportHistoryBody: blankRow(5),
    supportTicketList: recordLink("support", records.support[0]),
    faqList: recordLink("support", records.support[1]),
    theme: <ThemeToggle />,
    adminAvatar: <SchoolAvatar name={school.adminName} photo={photos.admin} />,
    pageTitle:
      t(schoolTabs[route][0], schoolTabs[route][1]) +
      (detailsOpen ? " · " + t("Details", "বিস্তারিত") : ""),
    attChart: <SchoolChart kind="attendance" monthly={period === "month"} />,
    feeChart: <SchoolChart kind="fee" />,
    sparkChart: <SchoolChart kind="spark" />,
    enrollChart: <SchoolChart kind="enrollment" />,
    levelChart: <SchoolChart kind="level" />,
    subjectChart: <SchoolChart kind="subjects" />,
    typeChart: <SchoolChart kind="teacherType" />,
    attViewChart: <SchoolChart kind="attendance" />,
    stuList: (
      <StudentTable
        students={studentList}
        classLabel={studentClassLabel}
        photos={photos}
        navigate={navigate}
      />
    ),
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
    attCorrectionReason: needsCorrectionReason && (
      <AttendanceCorrectionInput
        reason={correctionReason}
        change={(value) => {
          setCorrectionReason(value);
          setSaveIssue(undefined);
        }}
      />
    ),
    attSaveError: saveIssue && (
      <span className="chip rose" role="alert">
        {attendanceIssueText(saveIssue, t)}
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
        <SchoolAvatar
          name={t(s.name, s.bn)}
          photo={getSchoolPhoto(photos, "student-" + studentId(s))}
        />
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
                register.mark([key(s)], status);
                setSaveIssue(undefined);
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
    addStudentBtn: () => navigate("admissions/new"),
    addTeacherBtn: () => {
      const issue = mutateOperations((current) => ({
        ...current,
        addedTeachers: [
          {
            name: "Faridul Islam",
            bn: "ফরিদুল ইসলাম",
            dept: "ms",
            subject: "Science",
            subjectBn: "বিজ্ঞান",
            classes: "Class 8D",
            classesBn: "৮ম ঘ",
            periods: 13 + current.addedTeachers.length,
            att: 100,
            ct: null,
            ctBn: null,
            bg: "#1F6C9F",
          },
          ...current.addedTeachers,
        ],
      }));
      if (issue) return;
      setFilter("teacher", "all");
      changeField("teaSearch", "");
      changeField("topSearch", "");
      scrollToSection("sec-tea-directory");
    },
    attMarkAllBtn: () => {
      register.mark(rosterKeys, "present");
      setSaveIssue(undefined);
      setSaved(false);
    },
    attSaveBtn: () => {
      if (!roster.length || !attendanceDate) return;
      const issue = register.submit(
        rosterKeys,
        { name: school.adminName, role: "school-admin" },
        correctionReason,
        "present",
      );
      setSaveIssue(issue);
      setSaved(!issue);
      if (!issue || issue === "stale") setCorrectionReason("");
    },
    attQuickTakeBtn: () => scrollToSection("sec-take-attendance"),
    openDueFees: () => navigate("fees/due"),
  };
  const props: LayoutProps = {
    school,
    session,
    t,
    number,
    actions,
    navigate,
    active: route,
    slots,
    fields: {
      ...fields,
      attTakeDate: attendanceDate,
      attTakeClass: attendanceClass ? String(attendanceClass.grade) : "",
      attTakeSection: attendanceSection?.code ?? "",
    },
    changeField,
    filters,
    setFilter,
    period,
    bangla: bn,
    notifying,
    unread,
    visible: {
      teaEmpty: teacherList.length === 0,
      payEmpty: payments.length === 0,
      attTakeEmpty: roster.length === 0,
      attTakeSaved: saved,
    },
  };
  return (
    <SchoolLayout {...props}>
      {studentForHistory && studentHistory ? (
        <StudentHistory
          student={studentForHistory}
          photos={photos}
          kind={studentHistory}
          attendance={savedAttendance}
          navigate={navigate}
        />
      ) : detailsOpen && !customTab ? (
        detailId ? (
          <SchoolRecordDetail
            key={active}
            tab={route}
            record={records[route].find((record) => record.id === detailId)}
            navigate={navigate}
            photos={photos}
            changePhoto={(photoKey, photo) =>
              setPhotos(saveSchoolPhoto(school.id, photoKey, photo))
            }
          >
            {studentForHistory &&
              (["attendance", "fees"] as const).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  className="school-quick-action"
                  onClick={() =>
                    navigate("students/details/" + detailId + "/" + kind)
                  }
                >
                  <Icon
                    name={kind === "attendance" ? "clipboard-text" : "wallet"}
                  />
                  {kind === "attendance"
                    ? t("View attendance", "হাজিরা দেখুন")
                    : t("View fees", "ফি দেখুন")}
                </button>
              ))}
            {studentForHistory?.id &&
              (["student", "guardian"] as const).map((role) => {
                const query = new URLSearchParams({
                  role,
                  student: studentId(studentForHistory),
                });
                if (school.preview) query.set("school", school.id);
                return (
                  <a
                    key={role}
                    className="school-quick-action"
                    href={"/school.html?" + query + "#routine"}
                  >
                    <Icon name="calendar-blank" />
                    {role === "student"
                      ? t("Student routine demo", "শিক্ষার্থীর রুটিন ডেমো")
                      : t("Guardian routine demo", "অভিভাবকের রুটিন ডেমো")}
                  </a>
                );
              })}
          </SchoolRecordDetail>
        ) : (
          <SchoolDetailDirectory
            key={route}
            tab={route}
            records={records[route]}
            navigate={navigate}
            photos={photos}
          />
        )
      ) : (
        <>
          {route === "dashboard" ? (
            <>
              <SchoolOverview school={school} navigate={navigate} />
              <SchoolTasks
                dateLabel={formatDate(today)}
                tasks={[
                  {
                    icon: "clipboard-text",
                    tone: "green",
                    label: t(
                      "Sections with attendance pending",
                      "যেসব শাখার হাজিরা বাকি",
                    ),
                    count: pendingSections.length,
                    open: () => navigate("attendance/pending"),
                  },
                  {
                    icon: "wallet",
                    tone: "amber",
                    label: t(
                      "Students with outstanding fees",
                      "যাদের ফি বকেয়া",
                    ),
                    count: getDueFees(students).length,
                    open: () => navigate("fees/due"),
                  },
                  {
                    icon: "identification-card",
                    tone: "blue",
                    label: t(
                      "Applications needing review",
                      "যেসব আবেদন পর্যালোচনা বাকি",
                    ),
                    count: operations.admissions.filter((record) =>
                      isAdmissionPending(record.status),
                    ).length,
                    open: () => navigate("admissions/pending"),
                  },
                ]}
              />
            </>
          ) : (
            <header className="school-tab-header">
              <h1>{t(schoolTabs[route][0], schoolTabs[route][1])}</h1>
              {!customTab && route !== "routine" && !section && (
                <button
                  type="button"
                  className="school-quick-action"
                  onClick={() => navigate(route + "/details")}
                >
                  <Icon name="list-magnifying-glass" />
                  {t("View details", "বিস্তারিত দেখুন")}
                </button>
              )}
            </header>
          )}
          {route === "routine" ? (
            <RoutineView
              key={session.year}
              session={session}
              routine={routine}
              teachers={teachers}
              save={saveRoutine}
              openAcademic={() => navigate("classes/teaching")}
              openDetails={() => navigate("routine/details")}
            />
          ) : route === "classes" ? (
            <ClassesView
              academic={academic}
              students={students}
              teachers={teachers}
              teaching={section === "teaching"}
              save={saveAcademic}
              navigate={navigate}
              openStudents={openStudents}
            />
          ) : route === "admissions" ? (
            <AdmissionsView
              key={active}
              admissions={operations.admissions}
              academic={academic}
              newApplication={section === "new"}
              enroll={(id, target, roll) =>
                mutateOperations((current) =>
                  enrollAdmission(current, id, target, roll),
                )
              }
              recordId={detailsOpen ? detailId : undefined}
              pendingOnly={section === "pending"}
              navigate={navigate}
              save={(admission) =>
                !mutateOperations((current) => {
                  const existing = current.admissions.find(
                    (record) => record.id === admission.id,
                  );
                  if (existing?.status === "admitted")
                    return "already-admitted";
                  if (
                    !existing &&
                    !current.academic.sessions
                      .find((session) => session.year === admission.year)
                      ?.classes.some((group) => group.grade === admission.grade)
                  )
                    return "missing";
                  return {
                    ...current,
                    admissions: existing
                      ? current.admissions.map((record) =>
                          record.id === admission.id ? admission : record,
                        )
                      : [admission, ...current.admissions],
                  };
                })
              }
            />
          ) : route === "notices" ? (
            <NoticesView
              session={session}
              notices={operations.notices}
              students={students}
              teachers={teachers}
              save={(notice) =>
                !mutateOperations((current) => ({
                  ...current,
                  notices: [notice, ...current.notices],
                }))
              }
            />
          ) : route === "fees" && section === "due" ? (
            <OutstandingFees
              students={students}
              photos={photos}
              navigate={navigate}
            />
          ) : route === "attendance" &&
            (section === "reports" || section === "history") ? (
            <AttendanceReports
              academic={academic}
              register={savedAttendance}
              corrections={register.ledger.corrections}
              initialMonth={attendanceDate || today}
              view={section}
              navigate={navigate}
            />
          ) : route === "attendance" && section === "pending" ? (
            <PendingAttendance
              dateLabel={formatDate(today)}
              pendingSections={pendingSections}
              navigate={navigate}
              openAttendance={openAttendance}
            />
          ) : (
            Page && <Page {...props} />
          )}
        </>
      )}
    </SchoolLayout>
  );
}
