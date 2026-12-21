import { formatDate } from "../shared/formatDate";
import { useEffect, useState, type CSSProperties, type FormEvent } from "react";
import { Shell } from "../shared/Shell";
import { Heading, Icon, Modal, Tile, useLocale } from "../shared/ui";
import { brandForeground, type SchoolIdentity } from "../school/SchoolOverview";
import { demoYear } from "../school/academic-data";
import { RoutineAgenda } from "../school/RoutineAgenda";
import {
  weekdays as routineDays,
  type Routine as SchoolRoutine,
} from "../school/routine-data";
import { useRoutines } from "../school/use-routines";
import { ClassLabel, TeacherAttendance, TeacherMarks } from "./ClassWork";
import {
  assignments,
  demoDate,
  lessons,
  notices,
  readTeacherRecords,
  writeTeacherRecords,
  type Homework,
  type TeacherRecords,
} from "./teacher-data";
import "../shared/base.css";
import "../style.css";
import "./teacher.css";

const demoTeacherId = "abdul-karim-20";

const pages = {
  dashboard: ["Teacher overview", "শিক্ষক ড্যাশবোর্ড", "squares-four"],
  routine: ["Class routine", "ক্লাস রুটিন", "calendar-blank"],
  attendance: ["Attendance", "হাজিরা", "clipboard-text"],
  homework: ["Homework", "বাড়ির কাজ", "notebook"],
  marks: ["Marks", "নম্বর", "exam"],
  notices: ["Notices", "নোটিশ", "bell"],
  profile: ["My profile", "আমার প্রোফাইল", "user-circle"],
} as const;
type Page = keyof typeof pages;

function pageFromUrl(): Page {
  const hash = location.hash.slice(1);
  return Object.hasOwn(pages, hash) ? (hash as Page) : "dashboard";
}

function Routine({
  routines,
  today = false,
  open,
}: {
  routines: Record<string, SchoolRoutine>;
  today?: boolean;
  open?: () => void;
}) {
  const { t, bn, num } = useLocale();
  const [day, setDay] = useState(-1);
  const [year, setYear] = useState(demoYear);
  const [teacher, setTeacher] = useState(demoTeacherId);
  const publication = routines[year]?.published;
  const publishedYears = Object.entries(routines)
    .filter(([, routine]) => routine.published)
    .map(([year]) => Number(year));
  const years = [...new Set([demoYear, ...publishedYears])].sort(
    (a, b) => b - a,
  );
  const teacherChoices = new Map<string, [string, string]>([
    [demoTeacherId, ["Abdul Karim", "আবদুল করিম"]],
  ]);
  publication?.slots.forEach(({ slot, labels }) =>
    teacherChoices.set(slot.teacher, labels.teacher),
  );
  const selectedTeacher = teacherChoices.has(teacher) ? teacher : demoTeacherId;
  const todayDate = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Dhaka",
  }).format(new Date());
  const todayDay = new Date(todayDate + "T00:00:00Z").getUTCDay();
  const rows =
    publication?.slots.filter(
      ({ slot }) =>
        slot.teacher === (today ? demoTeacherId : selectedTeacher) &&
        (today ? slot.day === todayDay : day === -1 || slot.day === day),
    ) ?? [];
  const dayOptions = publication ? routineDays : routineDays.slice(0, 5);
  return (
    <section className="card">
      <Heading
        name="calendar-blank"
        title={
          today
            ? t("Today’s classes", "আজকের ক্লাস")
            : t("Weekly schedule", "সাপ্তাহিক রুটিন")
        }
      >
        {open && (
          <button type="button" className="link" onClick={open}>
            {t("Open routine", "রুটিন দেখুন")}
          </button>
        )}
      </Heading>
      {today ? (
        <p className="teacher-count">
          {t(...routineDays[publication ? todayDay : 2])} ·{" "}
          {formatDate(publication ? todayDate : demoDate, bn)}
        </p>
      ) : (
        <div className="routine-toolbar">
          <label className="teacher-select">
            {t("Academic year", "শিক্ষাবর্ষ")}
            <select
              className="input"
              value={year}
              onChange={(event) => {
                setYear(Number(event.target.value));
                setDay(-1);
              }}
            >
              {years.map((value) => (
                <option value={value} key={value}>
                  {num(value)}
                </option>
              ))}
            </select>
          </label>
          {publication && (
            <label className="teacher-select">
              {t("Preview teacher", "শিক্ষক ডেমো বাছুন")}
              <select
                className="input"
                value={selectedTeacher}
                onChange={(event) => setTeacher(event.target.value)}
              >
                {[...teacherChoices].map(([id, label]) => (
                  <option key={id} value={id}>
                    {t(...label)}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label className="teacher-select">
            {t("Day", "দিন")}
            <select
              className="input"
              value={day}
              onChange={(event) => setDay(Number(event.target.value))}
            >
              <option value={-1}>{t("All days", "সব দিন")}</option>
              {dayOptions.map((label, index) => (
                <option key={index} value={index}>
                  {t(...label)}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
      {publication ? (
        <RoutineAgenda rows={rows} />
      ) : (
        <ul className="teacher-records">
          {lessons
            .filter((lesson) =>
              today ? lesson.day === 2 : day === -1 || lesson.day === day,
            )
            .map((lesson) => {
              const group = assignments.find(
                (assignment) => assignment.id === lesson.group,
              )!;
              return (
                <li key={lesson.day + "-" + lesson.time}>
                  <span>
                    <b>
                      {t("Mathematics", "গণিত")} ·{" "}
                      <ClassLabel assignment={group} />
                    </b>
                    <small>
                      {t(...routineDays[lesson.day])} · {t("Room", "কক্ষ")}{" "}
                      {num(Number(group.room))}
                    </small>
                  </span>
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
                </li>
              );
            })}
        </ul>
      )}
    </section>
  );
}

function Notices({ markRead }: { markRead?: () => void }) {
  const { t, bn } = useLocale();
  return (
    <section className="card">
      <Heading
        name="bell"
        title={t("School notices", "স্কুলের নোটিশ")}
        tone="amber"
      >
        {markRead && (
          <button type="button" className="link" onClick={markRead}>
            {t("Mark as read", "পঠিত করুন")}
          </button>
        )}
      </Heading>
      <ul className="teacher-records">
        {notices.map((notice) => (
          <li key={notice.id}>
            <b>{t(notice.en, notice.bn)}</b>
            <time dateTime={notice.date}>{formatDate(notice.date, bn)}</time>
          </li>
        ))}
      </ul>
    </section>
  );
}

function HomeworkView({
  items,
  create,
  publish,
}: {
  items: Homework[];
  create: (work: Homework) => boolean;
  publish: (id: string) => boolean;
}) {
  const { t, bn } = useLocale();
  const [composing, setComposing] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const title = String(fields.get("title") ?? "").trim();
    const instructions = String(fields.get("instructions") ?? "").trim();
    const group = assignments.find((item) => item.id === fields.get("group"));
    const due = String(fields.get("due") ?? "");
    if (!title || !instructions || !group || !due) {
      setError(
        t("Complete all homework fields.", "বাড়ির কাজের সব ঘর পূরণ করুন।"),
      );
      return;
    }
    if (
      create({
        id: crypto.randomUUID(),
        title,
        instructions,
        due,
        group: group.id,
        published: false,
      })
    ) {
      setFilter("");
      setComposing(false);
      setError("");
    } else
      setError(
        t(
          "Could not save the homework draft.",
          "বাড়ির কাজের খসড়া সংরক্ষণ করা যায়নি।",
        ),
      );
  }
  const visible = items.filter((work) => !filter || work.group === filter);
  return (
    <>
      <section className="card">
        <Heading
          name="notebook"
          title={t("Class homework", "শ্রেণির বাড়ির কাজ")}
          tone="violet"
        >
          <button
            className="btn-primary"
            type="button"
            onClick={() => {
              setError("");
              setComposing(true);
            }}
          >
            <Icon name="plus" />
            {t("New homework", "নতুন বাড়ির কাজ")}
          </button>
        </Heading>
        <label className="teacher-select">
          {t("Filter by class", "শ্রেণি দিয়ে বাছুন")}
          <select
            className="input"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="">
              {t("All assigned classes", "সব নির্ধারিত শ্রেণি")}
            </option>
            {assignments.map((group) => (
              <option key={group.id} value={group.id}>
                <ClassLabel assignment={group} />
              </option>
            ))}
          </select>
        </label>
        {!visible.length && (
          <p className="teacher-count">
            {t(
              "No homework for this selection.",
              "বাছাই করা শ্রেণিতে কোনো বাড়ির কাজ নেই।",
            )}
          </p>
        )}
        <ul className="teacher-records">
          {visible.map((work) => (
            <li key={work.id} className="teacher-homework-row">
              <div>
                <b>{work.title}</b>
                <small>
                  {t("Class", "শ্রেণি")} {work.group} · {t("Due", "জমা")}{" "}
                  {formatDate(work.due, bn)}
                </small>
                <p>{work.instructions}</p>
              </div>
              <span className={"chip " + (work.published ? "green" : "amber")}>
                {work.published
                  ? t("Published in demo", "ডেমোতে প্রকাশিত")
                  : t("Draft", "খসড়া")}
              </span>
              {!work.published && (
                <button
                  className="teacher-secondary"
                  type="button"
                  onClick={() => {
                    if (!publish(work.id))
                      setError(
                        t(
                          "Could not update the homework.",
                          "বাড়ির কাজ আপডেট করা যায়নি।",
                        ),
                      );
                  }}
                >
                  {t("Publish in demo", "ডেমোতে প্রকাশ করুন")}
                </button>
              )}
            </li>
          ))}
        </ul>
        {!composing && error && <p role="alert">{error}</p>}
      </section>
      {composing && (
        <Modal
          title={t("New homework", "নতুন বাড়ির কাজ")}
          close={() => {
            setComposing(false);
            setError("");
          }}
        >
          <form className="teacher-fields" onSubmit={submit}>
            <label>
              {t("Title", "শিরোনাম")}
              <input
                autoFocus
                className="input"
                name="title"
                required
                maxLength={100}
              />
            </label>
            <label>
              {t("Assigned class", "নির্ধারিত শ্রেণি")}
              <select className="input" name="group" required>
                {assignments.map((item) => (
                  <option key={item.id} value={item.id}>
                    <ClassLabel assignment={item} />
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t("Due date", "জমার তারিখ")}
              <input type="date" className="input" name="due" required />
            </label>
            <label>
              {t("Instructions", "নির্দেশনা")}
              <textarea
                className="input"
                name="instructions"
                required
                maxLength={800}
                rows={4}
              />
            </label>
            {error && (
              <p className="chip rose" role="alert">
                {error}
              </p>
            )}
            <button className="btn-primary" type="submit">
              {t("Save draft", "খসড়া সংরক্ষণ")}
            </button>
          </form>
        </Modal>
      )}
    </>
  );
}

export default function TeacherPortal({ school }: { school: SchoolIdentity }) {
  const { t, num } = useLocale();
  const [page, setPage] = useState(pageFromUrl);
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState("");
  const [unread, setUnread] = useState(true);
  const [records, setRecords] = useState(() => readTeacherRecords(school.id));
  const [routines] = useRoutines(school.id);
  const teacherName = t("Abdul Karim", "আবদুল করিম");
  const role = t("Teacher", "শিক্ষক");
  const adminUrl = school.preview
    ? `/school.html?school=${school.id}`
    : "/school.html";
  const title = t(pages[page][0], pages[page][1]);
  const brand = school.brandColor
    ? ({
        "--teacher-brand": school.brandColor,
        "--teacher-brand-text": brandForeground(school.brandColor),
      } as CSSProperties)
    : undefined;
  useEffect(() => {
    const sync = () => setPage(pageFromUrl());
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  useEffect(() => {
    document.title = title + " · " + school.name;
    window.scrollTo(0, 0);
  }, [page, school.name, title]);
  function navigate(destination: Page) {
    setSearch(false);
    if (location.hash !== "#" + destination) location.hash = destination;
  }
  function update(change: (latest: TeacherRecords) => TeacherRecords) {
    try {
      setRecords(writeTeacherRecords(school.id, change));
      return true;
    } catch {
      return false;
    }
  }
  function entry(destination: Page) {
    return {
      name: pages[destination][2],
      title: t(pages[destination][0], pages[destination][1]),
      current: page === destination,
      open: () => navigate(destination),
    };
  }
  const entries = (Object.keys(pages) as Page[]).map(entry);
  const actions = [
    {
      page: "attendance",
      count: assignments.length,
      en: "Assigned classes",
      bn: "নির্ধারিত শ্রেণি",
      icon: "chalkboard-teacher",
      tone: "green",
    },
    {
      page: "routine",
      count: lessons.filter((lesson) => lesson.day === 2).length,
      en: "Today’s lessons",
      bn: "আজকের ক্লাস",
      icon: "calendar-blank",
      tone: "blue",
    },
    {
      page: "homework",
      count: records.homework.filter((work) => !work.published).length,
      en: "Homework drafts",
      bn: "বাড়ির কাজের খসড়া",
      icon: "notebook",
      tone: "violet",
    },
  ] as const;

  return (
    <div className="teacher-portal" style={brand}>
      <Shell
        groups={[{ label: t("Teaching", "পাঠদান"), entries }]}
        shortcuts={[
          { ...entry("dashboard"), title: t("Home", "হোম") },
          entry("attendance"),
          entry("homework"),
          entry("notices"),
        ]}
        identity={{
          workspace: school.name,
          role,
          name: teacherName,
          logo: school.logo,
        }}
        pageTitle={title}
        account={() => navigate("profile")}
        alerts={() => navigate("notices")}
        unread={unread}
        search={() => {
          setQuery("");
          setSearch(true);
        }}
        schoolSwitcher={
          <a
            className="icon-btn teacher-back"
            href={adminUrl}
            title={t("School Admin demo", "স্কুল অ্যাডমিন ডেমো")}
            aria-label={t("Back to School Admin", "স্কুল অ্যাডমিনে ফিরুন")}
          >
            <Icon name="arrow-square-out" />
          </a>
        }
      >
        <div className="intro">
          <h1>{title}</h1>
        </div>
        {page === "dashboard" && (
          <>
            <div className="teacher-metrics">
              {actions.map((action) => (
                <button
                  type="button"
                  className="card teacher-metric"
                  key={action.page}
                  onClick={() => navigate(action.page)}
                >
                  <Tile name={action.icon} tone={action.tone} />
                  <span>
                    <strong>{num(action.count)}</strong>
                    <span>{t(action.en, action.bn)}</span>
                  </span>
                </button>
              ))}
            </div>
            <div className="teacher-grid">
              <Routine
                routines={routines}
                today
                open={() => navigate("routine")}
              />
              <Notices />
            </div>
            <nav
              className="teacher-quick"
              aria-label={t("Quick actions", "দ্রুত কাজ")}
            >
              <button
                type="button"
                className="btn-primary"
                onClick={() => navigate("attendance")}
              >
                <Icon name="clipboard-text" />
                {t("Take attendance", "হাজিরা নিন")}
              </button>
              <button
                type="button"
                className="teacher-secondary"
                onClick={() => navigate("marks")}
              >
                <Icon name="exam" />
                {t("Enter marks", "নম্বর লিখুন")}
              </button>
            </nav>
          </>
        )}
        {page === "routine" && <Routine routines={routines} />}
        {page === "attendance" && (
          <TeacherAttendance schoolId={school.id} teacherName={teacherName} />
        )}
        {page === "homework" && (
          <HomeworkView
            items={records.homework}
            create={(work) =>
              update((latest) => ({
                ...latest,
                homework: [work, ...latest.homework],
              }))
            }
            publish={(id) =>
              update((latest) => ({
                ...latest,
                homework: latest.homework.map((work) =>
                  work.id === id ? { ...work, published: true } : work,
                ),
              }))
            }
          />
        )}
        {page === "marks" && (
          <TeacherMarks
            marks={records.marks}
            save={(entries) =>
              update((latest) => {
                const marks = { ...latest.marks };
                for (const [key, value] of Object.entries(entries)) {
                  if (value === null) delete marks[key];
                  else marks[key] = value;
                }
                return { ...latest, marks };
              })
            }
          />
        )}
        {page === "notices" && (
          <Notices markRead={unread ? () => setUnread(false) : undefined} />
        )}
        {page === "profile" && (
          <section className="card">
            <Heading name="user-circle" title={teacherName} />
            <p>
              {role} · {t("Mathematics", "গণিত")}
            </p>
            <ul className="teacher-records">
              {assignments.map((group) => (
                <li key={group.id}>
                  <ClassLabel assignment={group} />
                </li>
              ))}
            </ul>
          </section>
        )}
        {search && (
          <Modal
            title={t("Search portal", "পোর্টালে খুঁজুন")}
            close={() => setSearch(false)}
          >
            <input
              autoFocus
              className="input"
              type="search"
              aria-label={t("Find a section", "বিভাগ খুঁজুন")}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {entries
              .filter((item) =>
                item.title.toLowerCase().includes(query.trim().toLowerCase()),
              )
              .map((item) => (
                <button key={item.name} className="detail" onClick={item.open}>
                  {item.title}
                  <Icon name="arrow-right" />
                </button>
              ))}
            {entries.every(
              (item) =>
                !item.title.toLowerCase().includes(query.trim().toLowerCase()),
            ) && <p>{t("No matching sections.", "মিলেছে এমন বিভাগ নেই।")}</p>}
          </Modal>
        )}
      </Shell>
    </div>
  );
}
