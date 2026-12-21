import { useState, type FormEvent } from "react";
import { Icon, Modal, Tile, useLocale } from "../shared/ui";
import { SchoolTable } from "./SchoolTable";
import { teacherId } from "./detail-records";
import type { SchoolStudent, SchoolTeacher } from "./data";
import {
  assignmentKey,
  selectedSession,
  type AcademicChange,
  type AcademicClass,
  type AcademicIssue,
  type AcademicSection,
  type AcademicSetup,
  type Subject,
  type TeachingAssignment,
} from "./academic-data";

type BilingualName = { name: string; bn: string };
type Editor =
  | { kind: "year" }
  | { kind: "class"; record?: AcademicClass }
  | { kind: "section"; grade: number; record?: AcademicSection }
  | { kind: "subject"; record?: Subject }
  | { kind: "assignment"; record?: TeachingAssignment };

const titles: Record<Editor["kind"], [string, string]> = {
  year: ["New academic year", "নতুন শিক্ষাবর্ষ"],
  class: ["Class setup", "শ্রেণি সেটআপ"],
  section: ["Section setup", "শাখা সেটআপ"],
  subject: ["Subject details", "বিষয়ের বিবরণ"],
  assignment: ["Teacher assignment", "শিক্ষক বরাদ্দ"],
};

export function ClassesView({
  academic,
  students,
  teachers,
  teaching,
  save,
  navigate,
  openStudents,
}: {
  academic: AcademicSetup;
  students: SchoolStudent[];
  teachers: SchoolTeacher[];
  teaching: boolean;
  save: (change: AcademicChange) => AcademicIssue | undefined;
  navigate: (route: string) => void;
  openStudents: (grade: number, section?: string) => void;
}) {
  const { t, num } = useLocale();
  const [editor, setEditor] = useState<Editor>();
  const [grade, setGrade] = useState<number>();
  const [error, setError] = useState<AcademicIssue>();
  const [saved, setSaved] = useState(false);
  const session = selectedSession(academic);
  const classes = [...session.classes].sort((a, b) => a.grade - b.grade);
  const current = classes.find((row) => row.grade === grade) ?? classes[0];
  const year = session.year;
  const title = (record: BilingualName) => t(record.name, record.bn);
  const teacherName = (id: string) => {
    const teacher = teachers.find((entry) => teacherId(entry) === id);
    return teacher
      ? title(teacher)
      : t("Teacher unavailable", "শিক্ষক পাওয়া যায়নি");
  };
  const selectYear = (next: number) => {
    const issue = save({ kind: "select", year: next });
    setError(issue);
    setSaved(false);
    if (!issue) setGrade(undefined);
  };
  const openEditor = (next: Editor) => {
    setSaved(false);
    setEditor(next);
  };

  return (
    <div className="school-academic">
      <section className="card school-ops-card">
        <div className="school-ops-heading">
          <div className="card-head">
            <Tile name="calendar-blank" />
            <div>
              <h2 className="card-title">
                {t("Academic setup", "একাডেমিক সেটআপ")}
              </h2>
              <p className="card-sub">
                {num(classes.length)} {t("classes", "টি শ্রেণি")} ·{" "}
                {num(
                  classes.reduce(
                    (total, group) => total + group.sections.length,
                    0,
                  ),
                )}{" "}
                {t("sections", "টি শাখা")}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="school-quick-action"
            onClick={() => openEditor({ kind: "year" })}
          >
            <Icon name="plus" /> {t("Add academic year", "শিক্ষাবর্ষ যোগ করুন")}
          </button>
        </div>
        <div className="school-academic-controls">
          <label className="field">
            <span className="field-label">
              {t("Academic year", "শিক্ষাবর্ষ")}
            </span>
            <select
              className="input"
              value={year}
              onChange={(event) => selectYear(Number(event.target.value))}
            >
              {[...academic.sessions]
                .sort((a, b) => b.year - a.year)
                .map((entry) => (
                  <option key={entry.year} value={entry.year}>
                    {num(entry.year)}
                  </option>
                ))}
            </select>
          </label>
          <nav
            className="school-academic-tabs"
            aria-label={t("Academic setup views", "একাডেমিক সেটআপের বিভাগ")}
          >
            <button
              type="button"
              className={"filter-chip" + (teaching ? "" : " on")}
              aria-current={teaching ? undefined : "page"}
              onClick={() => navigate("classes")}
            >
              {t("Classes & sections", "শ্রেণি ও শাখা")}
            </button>
            <button
              type="button"
              className={"filter-chip" + (teaching ? " on" : "")}
              aria-current={teaching ? "page" : undefined}
              onClick={() => navigate("classes/teaching")}
            >
              {t("Subjects & teachers", "বিষয় ও শিক্ষক")}
            </button>
          </nav>
        </div>
        {error && <p role="alert">{issueLabel(error, t)}</p>}
        {saved && (
          <p className="school-ops-feedback" role="status">
            {t(
              "Academic setup saved on this device.",
              "একাডেমিক সেটআপ এই ডিভাইসে সংরক্ষিত হয়েছে।",
            )}
          </p>
        )}
      </section>

      {teaching ? (
        <>
          <section className="card school-ops-card">
            <PanelHeading
              icon="book-open"
              title={t("Subjects", "বিষয়")}
              action={t("Add subject", "বিষয় যোগ করুন")}
              open={() => openEditor({ kind: "subject" })}
            />
            <SchoolTable
              label={t("Subjects", "বিষয়")}
              rows={session.subjects}
              rowKey={(subject) => subject.code}
              columns={[
                { label: t("Subject", "বিষয়"), render: title },
                { label: t("Code", "কোড"), render: (subject) => subject.code },
              ]}
              actions={(subject) => ({
                label: t("Actions for ", "অ্যাকশন ") + title(subject),
                items: [
                  [
                    t("Edit subject", "বিষয় সম্পাদনা"),
                    () => openEditor({ kind: "subject", record: subject }),
                  ],
                ],
              })}
              empty={t(
                "Add your first subject for this academic year.",
                "এই শিক্ষাবর্ষের প্রথম বিষয় যোগ করুন।",
              )}
            />
          </section>
          <section className="card school-ops-card">
            <PanelHeading
              icon="chalkboard-teacher"
              title={t("Teacher assignments", "শিক্ষক বরাদ্দ")}
              action={t("Assign teacher", "শিক্ষক বরাদ্দ করুন")}
              open={() => openEditor({ kind: "assignment" })}
              disabled={
                !classes.some((group) => group.sections.length) ||
                !session.subjects.length ||
                !teachers.length
              }
            />
            {(!classes.some((group) => group.sections.length) ||
              !session.subjects.length) && (
              <p className="card-sub">
                {t(
                  "Add a section and a subject to assign a teacher.",
                  "শিক্ষক বরাদ্দের জন্য একটি শাখা ও বিষয় যোগ করুন।",
                )}
              </p>
            )}
            <SchoolTable
              label={t("Teacher assignments", "শিক্ষক বরাদ্দ")}
              rows={session.assignments}
              rowKey={assignmentKey}
              columns={[
                {
                  label: t("Teacher", "শিক্ষক"),
                  render: (row) => teacherName(row.teacher),
                },
                {
                  label: t("Class & section", "শ্রেণি ও শাখা"),
                  render: (row) => {
                    const group = classes.find(
                      (entry) => entry.grade === row.grade,
                    );
                    const section = group?.sections.find(
                      (entry) => entry.code === row.section,
                    );
                    return (
                      (group ? title(group) : num(row.grade)) +
                      " · " +
                      (section ? title(section) : row.section)
                    );
                  },
                },
                {
                  label: t("Subject", "বিষয়"),
                  render: (row) => {
                    const subject = session.subjects.find(
                      ({ code }) => code === row.subject,
                    );
                    return subject ? title(subject) : row.subject;
                  },
                },
              ]}
              actions={(row) => ({
                label:
                  t("Assignment actions for ", "বরাদ্দের অ্যাকশন ") +
                  teacherName(row.teacher) +
                  " · " +
                  row.subject +
                  " · " +
                  num(row.grade) +
                  row.section,
                items: [
                  [
                    t("Edit assignment", "বরাদ্দ সম্পাদনা"),
                    () => openEditor({ kind: "assignment", record: row }),
                  ],
                ],
              })}
              empty={t(
                "There are no teacher assignments for this year.",
                "এই শিক্ষাবর্ষে শিক্ষক বরাদ্দ নেই।",
              )}
            />
          </section>
        </>
      ) : (
        <>
          <section className="card school-ops-card">
            <PanelHeading
              icon="books"
              title={t("Classes", "শ্রেণি")}
              action={t("Add class", "শ্রেণি যোগ করুন")}
              open={() => openEditor({ kind: "class" })}
            />
            <SchoolTable
              label={t("Classes", "শ্রেণি")}
              rows={classes}
              rowKey={(group) => String(group.grade)}
              columns={[
                {
                  label: t("Class", "শ্রেণি"),
                  render: (group) => (
                    <button
                      className="school-record-link"
                      aria-pressed={current?.grade === group.grade}
                      type="button"
                      onClick={() => setGrade(group.grade)}
                    >
                      {title(group)}{" "}
                      <small>{t("Show sections", "শাখা দেখুন")}</small>
                    </button>
                  ),
                },
                {
                  label: t("Sections", "শাখা"),
                  render: (group) => num(group.sections.length),
                },
                {
                  label: t("Students in directory", "তালিকায় শিক্ষার্থী"),
                  render: (group) =>
                    num(
                      students.filter(({ cls }) => cls === group.grade).length,
                    ),
                },
              ]}
              actions={(group) => ({
                label: t("Actions for ", "অ্যাকশন ") + title(group),
                items: [
                  [
                    t("Edit class", "শ্রেণি সম্পাদনা"),
                    () => openEditor({ kind: "class", record: group }),
                  ],
                  [
                    t("Add section", "শাখা যোগ করুন"),
                    () => openEditor({ kind: "section", grade: group.grade }),
                  ],
                  [
                    t("View students", "শিক্ষার্থী দেখুন"),
                    () => openStudents(group.grade),
                  ],
                ],
              })}
              empty={t(
                "Add your first class for this academic year.",
                "এই শিক্ষাবর্ষের প্রথম শ্রেণি যোগ করুন।",
              )}
            />
          </section>
          {current && (
            <section className="card school-ops-card">
              <PanelHeading
                icon="door-open"
                title={title(current) + " · " + t("Sections", "শাখা")}
                action={t("Add section", "শাখা যোগ করুন")}
                open={() =>
                  openEditor({ kind: "section", grade: current.grade })
                }
              />
              <SchoolTable
                label={t("Sections", "শাখা")}
                rows={current.sections}
                rowKey={(row) => row.code}
                columns={[
                  {
                    label: t("Section", "শাখা"),
                    render: (row) => (
                      <button
                        className="school-record-link"
                        type="button"
                        onClick={() => openStudents(current.grade, row.code)}
                      >
                        {title(row)}
                        <small>{t("View students", "শিক্ষার্থী দেখুন")}</small>
                      </button>
                    ),
                  },
                  { label: t("Room", "কক্ষ"), render: (row) => row.room || "—" },
                  {
                    label: t("Students in directory", "তালিকায় শিক্ষার্থী"),
                    render: (row) =>
                      num(
                        students.filter(
                          ({ cls, sec }) =>
                            cls === current.grade && sec === row.code,
                        ).length,
                      ),
                  },
                ]}
                actions={(row) => ({
                  label: t("Actions for ", "অ্যাকশন ") + title(row),
                  items: [
                    [
                      t("Edit section", "শাখা সম্পাদনা"),
                      () =>
                        openEditor({
                          kind: "section",
                          grade: current.grade,
                          record: row,
                        }),
                    ],
                  ],
                })}
                empty={t(
                  "This class has no sections yet.",
                  "এই শ্রেণিতে এখনও কোনো শাখা নেই।",
                )}
              />
            </section>
          )}
        </>
      )}
      {editor && (
        <AcademicEditor
          editor={editor}
          session={session}
          teachers={teachers}
          close={() => setEditor(undefined)}
          save={(change) => {
            const issue = save(change);
            if (!issue) {
              if (change.kind === "class") setGrade(change.value.grade);
              if (change.kind === "section") setGrade(change.grade);
              if (change.kind === "year") setGrade(undefined);
              setEditor(undefined);
              setSaved(true);
            }
            return issue;
          }}
        />
      )}
    </div>
  );
}

function PanelHeading({
  icon,
  title,
  action,
  open,
  disabled,
}: {
  icon: string;
  title: string;
  action: string;
  open: () => void;
  disabled?: boolean;
}) {
  return (
    <div className="school-ops-heading">
      <div className="card-head">
        <Tile name={icon} />
        <h2 className="card-title">{title}</h2>
      </div>
      <button
        type="button"
        className="btn-primary"
        disabled={disabled}
        onClick={open}
      >
        <Icon name="plus" /> {action}
      </button>
    </div>
  );
}

function issueLabel(
  issue: AcademicIssue,
  t: ReturnType<typeof useLocale>["t"],
) {
  const messages: Record<AcademicIssue, [string, string]> = {
    duplicate: [
      "A record with this number, code or assignment already exists.",
      "একই নম্বর, কোড বা বরাদ্দের রেকর্ড আগে থেকেই আছে।",
    ],
    invalid: [
      "Check the required fields and enter a valid value.",
      "আবশ্যিক ঘরগুলো পরীক্ষা করে সঠিক মান দিন।",
    ],
    missing: [
      "The selected record is unavailable. Refresh and try again.",
      "নির্বাচিত রেকর্ডটি পাওয়া যাচ্ছে না। রিফ্রেশ করে আবার চেষ্টা করুন।",
    ],
    storage: ["Could not save on this device.", "এই ডিভাইসে সংরক্ষণ করা যায়নি।"],
  };
  return t(...messages[issue]);
}

function AcademicEditor({
  editor,
  session,
  teachers,
  close,
  save,
}: {
  editor: Editor;
  session: ReturnType<typeof selectedSession>;
  teachers: SchoolTeacher[];
  close: () => void;
  save: (change: AcademicChange) => AcademicIssue | undefined;
}) {
  const { t, num } = useLocale();
  const [error, setError] = useState<AcademicIssue>();
  const year = session.year;
  const assignment = editor.kind === "assignment" ? editor.record : undefined;
  const assignable = session.classes.filter(
    ({ sections }) => sections.length > 0,
  );
  const [selectedGrade, setSelectedGrade] = useState(
    assignment?.grade ?? assignable[0]?.grade,
  );
  const group = assignable.find(({ grade }) => grade === selectedGrade);
  const names =
    editor.kind === "class" ||
    editor.kind === "section" ||
    editor.kind === "subject"
      ? editor.record
      : undefined;
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const read = (key: string) => String(data.get(key) ?? "").trim();
    const name = read("name");
    const bn = read("bn") || name;
    const code = read("code").toUpperCase();
    let change: AcademicChange;
    switch (editor.kind) {
      case "year":
        change = { kind: "year", year: Number(read("year")) };
        break;
      case "class":
        change = {
          kind: "class",
          year,
          value: {
            grade: editor.record?.grade ?? Number(read("grade")),
            name,
            bn,
          },
          editing: !!editor.record,
        };
        break;
      case "section":
        change = {
          kind: "section",
          year,
          grade: editor.grade,
          value: {
            code: editor.record?.code ?? code,
            name,
            bn,
            room: read("room"),
          },
          editing: !!editor.record,
        };
        break;
      case "subject":
        change = {
          kind: "subject",
          year,
          value: { code: editor.record?.code ?? code, name, bn },
          editing: !!editor.record,
        };
        break;
      case "assignment":
        change = {
          kind: "assignment",
          year,
          value: {
            grade: editor.record?.grade ?? Number(read("grade")),
            section: editor.record?.section ?? read("section"),
            subject: editor.record?.subject ?? read("subject"),
            teacher: read("teacher"),
          },
          editing: !!editor.record,
        };
        break;
    }
    setError(save(change));
  };

  return (
    <Modal
      title={t(...titles[editor.kind])}
      close={close}
      className="school-ops-modal"
    >
      <form className="school-ops-form" onSubmit={submit}>
        {editor.kind === "year" && (
          <label className="field">
            <span className="field-label">{t("Year", "বছর")}</span>
            <input
              className="input"
              type="number"
              required
              min={1900}
              max={2200}
              name="year"
              defaultValue={year + 1}
            />
          </label>
        )}
        {editor.kind === "class" && (
          <label className="field">
            <span className="field-label">
              {t("Class number", "শ্রেণি নম্বর")}
            </span>
            <input
              className="input"
              type="number"
              required
              min={1}
              max={12}
              name="grade"
              defaultValue={editor.record?.grade}
              readOnly={!!editor.record}
            />
          </label>
        )}
        {(editor.kind === "section" || editor.kind === "subject") && (
          <label className="field">
            <span className="field-label">{t("Code", "কোড")}</span>
            <input
              className="input"
              name="code"
              required
              pattern="[A-Za-z0-9]+"
              maxLength={editor.kind === "section" ? 6 : 12}
              defaultValue={editor.record?.code}
              readOnly={!!editor.record}
            />
          </label>
        )}
        {(editor.kind === "class" ||
          editor.kind === "section" ||
          editor.kind === "subject") && (
          <div className="school-ops-fields">
            <label className="field">
              <span className="field-label">{t("Name", "নাম")}</span>
              <input
                className="input"
                name="name"
                required
                maxLength={100}
                defaultValue={names?.name}
              />
            </label>
            <label className="field">
              <span className="field-label">
                {t("Bangla name", "বাংলা নাম")}
              </span>
              <input
                className="input"
                name="bn"
                maxLength={100}
                defaultValue={names?.bn}
              />
            </label>
          </div>
        )}
        {editor.kind === "section" && (
          <label className="field">
            <span className="field-label">{t("Room", "কক্ষ")}</span>
            <input
              className="input"
              name="room"
              maxLength={50}
              defaultValue={editor.record?.room}
            />
          </label>
        )}
        {editor.kind === "assignment" && (
          <div className="school-ops-fields">
            <label className="field">
              <span className="field-label">{t("Class", "শ্রেণি")}</span>
              <select
                name="grade"
                className="input"
                required
                disabled={!!assignment}
                value={selectedGrade ?? ""}
                onChange={(event) =>
                  setSelectedGrade(Number(event.target.value))
                }
              >
                {assignable.map((row) => (
                  <option key={row.grade} value={row.grade}>
                    {t(row.name, row.bn) || num(row.grade)}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="field-label">{t("Section", "শাখা")}</span>
              <select
                key={selectedGrade}
                name="section"
                className="input"
                required
                disabled={!!assignment}
                defaultValue={assignment?.section ?? ""}
              >
                <option value="" disabled>
                  {t("Select section", "শাখা বাছুন")}
                </option>
                {group?.sections.map((row) => (
                  <option key={row.code} value={row.code}>
                    {t(row.name, row.bn)}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="field-label">{t("Subject", "বিষয়")}</span>
              <select
                name="subject"
                className="input"
                required
                disabled={!!assignment}
                defaultValue={assignment?.subject ?? ""}
              >
                <option value="" disabled>
                  {t("Select subject", "বিষয় বাছুন")}
                </option>
                {session.subjects.map((row) => (
                  <option key={row.code} value={row.code}>
                    {t(row.name, row.bn)}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="field-label">{t("Teacher", "শিক্ষক")}</span>
              <select
                name="teacher"
                className="input"
                required
                defaultValue={assignment?.teacher ?? ""}
              >
                <option value="" disabled>
                  {t("Select teacher", "শিক্ষক বাছুন")}
                </option>
                {teachers.map((row) => (
                  <option key={teacherId(row)} value={teacherId(row)}>
                    {t(row.name, row.bn)}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}
        {error && <p role="alert">{issueLabel(error, t)}</p>}
        <div className="school-ops-buttons">
          <button type="button" className="school-quick-action" onClick={close}>
            {t("Cancel", "বাতিল")}
          </button>
          <button type="submit" className="btn-primary">
            {t("Save", "সংরক্ষণ করুন")}
          </button>
        </div>
      </form>
    </Modal>
  );
}
