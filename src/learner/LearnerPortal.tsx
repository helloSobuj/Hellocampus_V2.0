import { useEffect, useState, type ReactNode } from "react";
import { Shell } from "../shared/Shell";
import { Heading, Icon, Modal, Tile, useLocale } from "../shared/ui";
import { formatDate } from "../shared/formatDate";
import {
  studentAttendanceKey,
  loadAttendance,
  type Status,
} from "../school/attendance-store";
import { paymentsData, studentsData, type SchoolStudent } from "../school/data";
import { academicStudents, demoYear } from "../school/academic-data";
import { studentId as recordStudentId } from "../school/detail-records";
import { stuClsLabel } from "../school/lists";
import { readOperations } from "../school/school-operations";
import { RoutineAgenda } from "../school/RoutineAgenda";
import { useRoutines } from "../school/use-routines";
import type { SchoolIdentity } from "../school/SchoolOverview";
import { lessons, readTeacherRecords } from "../teacher/teacher-data";
import "../shared/base.css";
import "../style.css";
import {
  readCompletedHomework,
  setHomeworkCompleted,
} from "./homework-progress";
import "./learner.css";

const pages = {
  dashboard: ["Guardian overview", "অভিভাবক ড্যাশবোর্ড", "squares-four"],
  attendance: ["Attendance", "হাজিরা", "clipboard-text"],
  homework: ["Homework", "বাড়ির কাজ", "notebook"],
  routine: ["Class routine", "ক্লাস রুটিন", "calendar-blank"],
  fees: ["Fees & receipts", "ফি ও রসিদ", "wallet"],
  results: ["Results", "ফলাফল", "exam"],
  notices: ["Notices", "নোটিশ", "bell"],
  profile: ["Family profile", "পরিবারের প্রোফাইল", "user-circle"],
} as const;
type Page = keyof typeof pages;

const linkedChildren = studentsData.filter(
  (student) =>
    (student.cls === 9 && student.sec === "A" && student.roll === 12) ||
    (student.cls === 8 && student.sec === "B" && student.roll === 14),
);
const notices = [
  {
    id: "meeting",
    group: "9A",
    en: "Class 9 guardian meeting on 15 December",
    bn: "১৫ ডিসেম্বর নবম শ্রেণির অভিভাবক সভা",
    date: "2026-12-07",
  },
  {
    id: "results",
    group: null,
    en: "Term results will appear here after publication",
    bn: "টার্মের ফলাফল প্রকাশের পর এখানে দেখা যাবে",
    date: "2026-12-08",
  },
];

function pageFromUrl(studentMode: boolean): Page {
  const hash = location.hash.slice(1);
  return Object.hasOwn(pages, hash) && !(studentMode && hash === "fees")
    ? (hash as Page)
    : "dashboard";
}

function RecordList({
  rows,
  empty,
}: {
  rows: {
    id: string;
    title: ReactNode;
    detail?: ReactNode;
    aside?: ReactNode;
  }[];
  empty: string;
}) {
  if (!rows.length) return <p className="guardian-empty">{empty}</p>;
  return (
    <ul className="guardian-records">
      {rows.map((row) => (
        <li key={row.id}>
          <div>
            <b>{row.title}</b>
            {row.detail && <small>{row.detail}</small>}
          </div>
          {row.aside}
        </li>
      ))}
    </ul>
  );
}

export default function LearnerPortal({
  school,
  role,
  previewStudentId,
}: {
  school: SchoolIdentity;
  role: "guardian" | "student";
  previewStudentId?: string;
}) {
  const studentMode = role === "student";
  const { t, bn, num } = useLocale();
  const [page, setPage] = useState(() => pageFromUrl(studentMode));
  const [childIndex, setChildIndex] = useState(0);
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState("");
  const [read, setRead] = useState<string[]>([]);
  const [attendance, setAttendance] = useState(() => loadAttendance(school.id));
  const [homework, setHomework] = useState(
    () => readTeacherRecords(school.id).homework,
  );
  const [previewChild] = useState(() => {
    if (!previewStudentId) return undefined;
    const { academic } = readOperations(school.id);
    return academic.sessions
      .flatMap(({ year }) => academicStudents(academic, year))
      .find((student) => recordStudentId(student) === previewStudentId);
  });
  const [routines] = useRoutines(school.id);
  const child: SchoolStudent =
    previewChild ?? linkedChildren[studentMode ? 0 : childIndex];
  const childYear = "year" in child ? (child.year ?? demoYear) : demoYear;
  const publishedRoutine = routines[childYear]?.published;
  const routineRows =
    publishedRoutine?.slots.filter(
      ({ slot }) => slot.grade === child.cls && slot.section === child.sec,
    ) ?? [];
  const usePublished = Boolean(publishedRoutine) || childYear !== demoYear;
  const group = child.cls + child.sec;
  const studentId = child.id ?? group + "-" + child.roll;
  const [completed, setCompleted] = useState(() =>
    studentMode ? readCompletedHomework(school.id, studentId) : [],
  );
  const [progressError, setProgressError] = useState(false);
  const childName = t(child.name, child.bn);
  const childClass = stuClsLabel(child, bn);
  function pageTitle(destination: Page) {
    if (studentMode && destination === "dashboard")
      return t("Student overview", "শিক্ষার্থী ড্যাশবোর্ড");
    if (studentMode && destination === "profile")
      return t("My profile", "আমার প্রোফাইল");
    return t(pages[destination][0], pages[destination][1]);
  }
  const title = pageTitle(page);
  const adminUrl = school.preview
    ? `/school.html?school=${school.id}`
    : "/school.html";
  const guardianName =
    previewChild?.guardian ?? t("Demo guardian", "ডেমো অভিভাবক");
  const statusLabels: Record<Status, string> = {
    present: t("Present", "উপস্থিত"),
    absent: t("Absent", "অনুপস্থিত"),
    late: t("Late", "দেরি"),
  };
  const statusTone: Record<Status, string> = {
    present: "green",
    absent: "rose",
    late: "amber",
  };

  useEffect(() => {
    const sync = () => setPage(pageFromUrl(studentMode));
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [studentMode]);
  useEffect(() => {
    const refresh = () => {
      setAttendance(loadAttendance(school.id));
      setHomework(readTeacherRecords(school.id).homework);
      if (studentMode)
        setCompleted(readCompletedHomework(school.id, studentId));
    };
    window.addEventListener("pageshow", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("pageshow", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [school.id, studentId, studentMode]);
  useEffect(() => {
    document.title = title + " · " + school.name;
    window.scrollTo(0, 0);
  }, [page, school.name, title]);

  function navigate(destination: Page) {
    setSearch(false);
    if (location.hash !== "#" + destination) location.hash = destination;
  }
  function entry(destination: Page) {
    return {
      name: pages[destination][2],
      title: pageTitle(destination),
      current: page === destination,
      open: () => navigate(destination),
    };
  }
  const entries = (Object.keys(pages) as Page[])
    .filter((destination) => !studentMode || destination !== "fees")
    .map(entry);
  const matches = entries.filter((item) =>
    item.title.toLowerCase().includes(query.trim().toLowerCase()),
  );

  const childAttendance = Object.entries(attendance)
    .flatMap(([key, status]) => {
      const date = key.slice(0, 10);
      return status &&
        /^\d{4}-\d{2}-\d{2}$/.test(date) &&
        key === studentAttendanceKey(date, child)
        ? [{ date, status }]
        : [];
    })
    .sort((a, b) => b.date.localeCompare(a.date));
  const childHomework = homework
    .filter(
      (work) =>
        childYear === demoYear && work.published && work.group === group,
    )
    .sort((a, b) => a.due.localeCompare(b.due));
  const childLessons = lessons.filter((lesson) => lesson.group === group);
  const childNotices = notices.filter(
    (notice) =>
      (notice.group === null || notice.group === group) &&
      (!studentMode || notice.id !== "meeting"),
  );
  const receipt =
    !studentMode &&
    paymentsData.find(
      (payment) => payment.studentId === recordStudentId(child),
    );
  const weekdays = [
    t("Sunday", "রবিবার"),
    t("Monday", "সোমবার"),
    t("Tuesday", "মঙ্গলবার"),
    t("Wednesday", "বুধবার"),
    t("Thursday", "বৃহস্পতিবার"),
  ];

  const metrics = [
    {
      page: "attendance",
      label: t("Latest attendance", "সর্বশেষ হাজিরা"),
      value: childAttendance[0]
        ? statusLabels[childAttendance[0].status]
        : t("No record", "রেকর্ড নেই"),
      tone: "green",
    },
    {
      page: "homework",
      label: studentMode
        ? t("Homework to do", "বাকি বাড়ির কাজ")
        : t("Published homework", "প্রকাশিত বাড়ির কাজ"),
      value: num(
        studentMode
          ? childHomework.filter((work) => !completed.includes(work.id)).length
          : childHomework.length,
      ),
      tone: "violet",
    },
    {
      page: "routine",
      label: t("Lessons this week", "এই সপ্তাহের ক্লাস"),
      value: num(childLessons.length),
      tone: "blue",
    },
  ] as const;

  return (
    <div className="guardian-portal">
      <Shell
        groups={[
          {
            label: studentMode
              ? t("Schoolwork", "পড়াশোনা")
              : t("Family", "পরিবার"),
            entries,
          },
        ]}
        shortcuts={[
          { ...entry("dashboard"), title: t("Home", "হোম") },
          entry("attendance"),
          entry("homework"),
          entry("notices"),
        ]}
        identity={{
          workspace: school.name,
          role: studentMode
            ? t("Student", "শিক্ষার্থী")
            : t("Guardian", "অভিভাবক"),
          name: studentMode ? childName : guardianName,
          logo: school.logo,
        }}
        pageTitle={title}
        account={() => navigate("profile")}
        alerts={() => navigate("notices")}
        unread={childNotices.some((notice) => !read.includes(notice.id))}
        search={() => {
          setQuery("");
          setSearch(true);
        }}
        schoolSwitcher={
          <a
            className="icon-btn guardian-back"
            href={adminUrl}
            title={t("School Admin demo", "স্কুল অ্যাডমিন ডেমো")}
            aria-label={t("Back to School Admin", "স্কুল অ্যাডমিনে ফিরুন")}
          >
            <Icon name="arrow-square-out" />
          </a>
        }
      >
        <header className="intro guardian-intro">
          <h1>{title}</h1>
        </header>
        <section className="card guardian-child">
          <div>
            <b>{childName}</b>
            <small>
              {childClass} · {t("Roll", "রোল")} {num(child.roll)}
            </small>
          </div>
          {!studentMode && !previewChild && (
            <label>
              {t("Select child", "সন্তান বাছুন")}
              <select
                className="input"
                value={childIndex}
                onChange={(event) => setChildIndex(Number(event.target.value))}
              >
                {linkedChildren.map((student, index) => (
                  <option key={student.name} value={index}>
                    {t(student.name, student.bn)}
                  </option>
                ))}
              </select>
            </label>
          )}
        </section>

        {page === "dashboard" && (
          <>
            <div className="guardian-metrics">
              {metrics.map((metric) => (
                <button
                  className="card guardian-metric"
                  key={metric.page}
                  type="button"
                  onClick={() => navigate(metric.page)}
                >
                  <Tile name={pages[metric.page][2]} tone={metric.tone} />
                  <div>
                    <strong>{metric.value}</strong>
                    <small>{metric.label}</small>
                  </div>
                </button>
              ))}
            </div>
            <section className="card">
              <Heading
                name="bell"
                title={t("Latest notices", "সাম্প্রতিক নোটিশ")}
                tone="amber"
              >
                <button
                  className="link"
                  type="button"
                  onClick={() => navigate("notices")}
                >
                  {t("View notices", "নোটিশ দেখুন")}
                </button>
              </Heading>
              <RecordList
                rows={childNotices.map((notice) => ({
                  id: notice.id,
                  title: t(notice.en, notice.bn),
                  aside: (
                    <time dateTime={notice.date}>
                      {formatDate(notice.date, bn)}
                    </time>
                  ),
                }))}
                empty={t("No notices", "কোনো নোটিশ নেই")}
              />
            </section>
          </>
        )}

        {page === "attendance" && (
          <section className="card">
            <Heading
              name="clipboard-text"
              title={t("Saved attendance", "সংরক্ষিত হাজিরা")}
            />
            <RecordList
              rows={childAttendance.map(({ date, status }) => ({
                id: date,
                title: <time dateTime={date}>{formatDate(date, bn)}</time>,
                aside: (
                  <span className={"chip " + statusTone[status]}>
                    {statusLabels[status]}
                  </span>
                ),
              }))}
              empty={t(
                studentMode
                  ? "No attendance has been saved yet."
                  : "No attendance has been saved for this child.",
                studentMode
                  ? "তোমার হাজিরা এখনো সংরক্ষণ করা হয়নি।"
                  : "এই সন্তানের হাজিরা এখনো সংরক্ষণ করা হয়নি।",
              )}
            />
          </section>
        )}

        {page === "homework" && (
          <section className="card">
            <Heading
              name="notebook"
              title={t("Published homework", "প্রকাশিত বাড়ির কাজ")}
              tone="violet"
            />
            {studentMode && childHomework.length > 0 && (
              <p className="guardian-empty">
                {t(
                  "Use the checklist to track your work on this device.",
                  "এই ডিভাইসে নিজের কাজের অগ্রগতি চেকলিস্টে রাখো।",
                )}
              </p>
            )}
            {progressError && (
              <p role="alert" className="chip rose">
                {t(
                  "Could not save your checklist.",
                  "চেকলিস্ট সংরক্ষণ করা যায়নি।",
                )}
              </p>
            )}
            <RecordList
              rows={childHomework.map((work) => ({
                id: work.id,
                title: work.title,
                detail: work.instructions,
                aside: (
                  <div className="learner-homework-meta">
                    <time dateTime={work.due}>
                      {t("Due", "জমা")} {formatDate(work.due, bn)}
                    </time>
                    {studentMode && (
                      <label className="learner-check">
                        <input
                          type="checkbox"
                          checked={completed.includes(work.id)}
                          aria-label={t("Done", "শেষ") + " · " + work.title}
                          onChange={(event) => {
                            try {
                              setCompleted(
                                setHomeworkCompleted(
                                  school.id,
                                  studentId,
                                  work.id,
                                  event.target.checked,
                                ),
                              );
                              setProgressError(false);
                            } catch {
                              setProgressError(true);
                            }
                          }}
                        />
                        {t("Done", "শেষ")}
                      </label>
                    )}
                  </div>
                ),
              }))}
              empty={t(
                "No homework has been published for this class.",
                "এই শ্রেণির বাড়ির কাজ এখনো প্রকাশ হয়নি।",
              )}
            />
          </section>
        )}

        {page === "routine" && (
          <section className="card">
            <Heading
              name="calendar-blank"
              title={t("Weekly schedule", "সাপ্তাহিক রুটিন")}
              tone="blue"
            />
            {usePublished ? (
              <RoutineAgenda
                rows={routineRows}
                empty={t(
                  "No routine has been published for this class and section.",
                  "এই শ্রেণি ও শাখার রুটিন এখনও প্রকাশিত হয়নি।",
                )}
              />
            ) : (
              <RecordList
                rows={childLessons.map((lesson) => ({
                  id: lesson.day + "-" + lesson.time,
                  title: t("Mathematics", "গণিত"),
                  detail: weekdays[lesson.day],
                  aside: (
                    <time>
                      {lesson.time
                        .split(":")
                        .map((part) =>
                          Number(part).toLocaleString(bn ? "bn-BD" : "en", {
                            minimumIntegerDigits: 2,
                          }),
                        )
                        .join(":")}
                    </time>
                  ),
                }))}
                empty={t("No scheduled lessons", "নির্ধারিত ক্লাস নেই")}
              />
            )}
          </section>
        )}

        {!studentMode && page === "fees" && (
          <section className="card">
            <Heading
              name="receipt"
              title={t("Recorded payments", "নথিভুক্ত পেমেন্ট")}
            />
            <RecordList
              rows={
                receipt
                  ? [
                      {
                        id: receipt.method + "-" + receipt.time,
                        title: receipt.method,
                        detail: t("Sample payment", "নমুনা পেমেন্ট"),
                        aside: (
                          <span className="chip green">
                            ৳{num(Number(receipt.amt.replace(/[^0-9]/g, "")))}
                          </span>
                        ),
                      },
                    ]
                  : []
              }
              empty={t(
                "No sample payments for this child.",
                "এই সন্তানের কোনো নমুনা পেমেন্ট নেই।",
              )}
            />
          </section>
        )}

        {page === "results" && (
          <section className="card">
            <Heading
              name="exam"
              title={t("Published results", "প্রকাশিত ফলাফল")}
            />
            <p className="guardian-empty">
              {t(
                studentMode
                  ? "Your results have not been published yet."
                  : "No results have been published for this child.",
                studentMode
                  ? "তোমার ফলাফল এখনো প্রকাশ হয়নি।"
                  : "এই সন্তানের ফলাফল এখনো প্রকাশ হয়নি।",
              )}
            </p>
          </section>
        )}

        {page === "notices" && (
          <section className="card">
            <Heading
              name="bell"
              title={t("School notices", "স্কুলের নোটিশ")}
              tone="amber"
            >
              {childNotices.some((notice) => !read.includes(notice.id)) && (
                <button
                  className="link"
                  type="button"
                  onClick={() =>
                    setRead((current) => [
                      ...new Set([
                        ...current,
                        ...childNotices.map((notice) => notice.id),
                      ]),
                    ])
                  }
                >
                  {t("Mark as read", "পঠিত করুন")}
                </button>
              )}
            </Heading>
            <RecordList
              rows={childNotices.map((notice) => ({
                id: notice.id,
                title: t(notice.en, notice.bn),
                aside: (
                  <time dateTime={notice.date}>
                    {formatDate(notice.date, bn)}
                  </time>
                ),
              }))}
              empty={t("No notices", "কোনো নোটিশ নেই")}
            />
          </section>
        )}

        {page === "profile" && (
          <section className="card">
            <Heading
              name="user-circle"
              title={studentMode ? childName : guardianName}
            />
            <RecordList
              rows={(studentMode ? [child] : linkedChildren).map(
                (student, index) => ({
                  id: student.name,
                  title: t(student.name, student.bn),
                  detail:
                    (studentMode ? childClass + " · " : "") +
                    t("Roll", "রোল") +
                    " " +
                    num(student.roll),
                  aside: !studentMode && (
                    <button
                      className="link"
                      type="button"
                      onClick={() => setChildIndex(index)}
                    >
                      {t("Select", "বাছুন")}
                    </button>
                  ),
                }),
              )}
              empty={t("No linked children", "সংযুক্ত সন্তান নেই")}
            />
          </section>
        )}

        {search && (
          <Modal
            title={t("Search portal", "পোর্টালে খুঁজুন")}
            close={() => setSearch(false)}
          >
            <input
              className="input"
              type="search"
              autoFocus
              aria-label={t("Find a section", "বিভাগ খুঁজুন")}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {matches.map((item) => (
              <button key={item.name} className="detail" onClick={item.open}>
                {item.title}
                <Icon name="arrow-right" />
              </button>
            ))}
            {!matches.length && (
              <p>{t("No matching sections", "মিলেছে এমন বিভাগ নেই")}</p>
            )}
          </Modal>
        )}
      </Shell>
    </div>
  );
}
