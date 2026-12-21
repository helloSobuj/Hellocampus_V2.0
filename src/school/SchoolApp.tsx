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
  attendanceKey,
  loadAttendance,
  saveAttendance,
  statuses,
  type Status,
} from "./attendance-store";
import { AdmissionsView } from "./AdmissionsView";
import { NoticesView } from "./NoticesView";
import { PendingAttendance, SchoolTasks } from "./SchoolTasks";
import {
  OutstandingFees,
  StudentHistory,
  StudentTable,
} from "./StudentRecords";
import {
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
import { SchoolChart } from "./charts";
import { schoolLists, stuClsLabel, toBn } from "./lists";
import {
  studentsData,
  teachersData,
  paymentsData,
  studentsSectionData,
  routineData,
  type SchoolStudent,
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
function dhakaDate() {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Dhaka" }).format(
    new Date(),
  );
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
  const [operations, setOperations] = useState(() => readOperations(school.id));
  const updateOperations = (
    update: (current: SchoolOperations) => SchoolOperations,
  ) => {
    try {
      const next = update(readOperations(school.id));
      saveOperations(school.id, next);
      setOperations(next);
      return true;
    } catch {
      return false;
    }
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
    attTakeDate: "2026-12-08",
  });
  const [savedAttendance, setSavedAttendance] = useState(() =>
    loadAttendance(school.id),
  );
  const [attendance, setAttendance] =
    useState<Record<string, Status>>(savedAttendance);
  const [saveFailed, setSaveFailed] = useState(false);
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
  const Page = customTab ? null : pages[route];
  const studentForHistory =
    route === "students" && detailsOpen && detailId
      ? students.find((student) => studentId(student) === detailId)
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
            !savedAttendance[
              attendanceKey(today, student.cls, student.sec, student.roll)
            ],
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
      setSaveFailed(false);
    }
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
  const dateLabel = fields.attTakeDate ? formatDate(fields.attTakeDate) : "";
  const openAttendance = (cls: number, sec: string) => {
    changeField("attTakeClass", String(cls));
    changeField("attTakeSection", sec);
    changeField("attTakeDate", today);
    navigate("attendance");
    scrollToSection("sec-take-attendance");
  };
  const lists = schoolLists({
    bn,
    teachers: teacherList,
    allStudents: students,
    allTeachers: teachers,
    payments,
    selectClass: (cls) => {
      if (route === "classes") navigate("students");
      setFilter("student", cls);
      changeField("stuSection", "all");
      scrollToSection("sec-stu-directory");
    },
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
    students,
    teachers,
    attendance: savedAttendance,
    school,
    date: fields.attTakeDate,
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
      changeField("stuSection", "all");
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
        setSavedAttendance(loadAttendance(school.id));
        setSaved(true);
        setSaveFailed(false);
      } catch {
        setSaved(false);
        setSaveFailed(true);
      }
    },
    attQuickTakeBtn: () => scrollToSection("sec-take-attendance"),
    openDueFees: () => navigate("fees/due"),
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
              {!customTab && !section && (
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
          {route === "admissions" ? (
            <AdmissionsView
              key={active}
              admissions={operations.admissions}
              recordId={detailsOpen ? detailId : undefined}
              pendingOnly={section === "pending"}
              navigate={navigate}
              save={(admission) =>
                updateOperations((current) => ({
                  ...current,
                  admissions: current.admissions.some(
                    (record) => record.id === admission.id,
                  )
                    ? current.admissions.map((record) =>
                        record.id === admission.id ? admission : record,
                      )
                    : [admission, ...current.admissions],
                }))
              }
            />
          ) : route === "notices" ? (
            <NoticesView
              notices={operations.notices}
              students={students}
              teachers={teachers}
              save={(notice) =>
                updateOperations((current) => ({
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
