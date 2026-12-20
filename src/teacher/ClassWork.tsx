import { useState, type FormEvent, type ReactNode } from "react";
import { Heading, Icon, useLocale } from "../shared/ui";
import {
  attendanceKey,
  loadAttendance,
  saveAttendance,
  statuses,
  type Status,
} from "../school/attendance-store";
import {
  assignments,
  demoDate,
  rosterFor,
  type Assignment,
} from "./teacher-data";

export function ClassLabel({ assignment }: { assignment: Assignment }) {
  const { t } = useLocale();
  return <>{t("Class " + assignment.id, "শ্রেণি " + assignment.bangla)}</>;
}

function ClassChooser({
  group,
  change,
  children,
}: {
  group: Assignment;
  change: (assignment: Assignment) => void;
  children?: ReactNode;
}) {
  const { t } = useLocale();
  return (
    <div className="teacher-toolbar">
      <label>
        {t("Assigned class", "নির্ধারিত শ্রেণি")}
        <select
          className="input"
          value={group.id}
          onChange={(event) => {
            const next = assignments.find(
              (assignment) => assignment.id === event.target.value,
            );
            if (next) change(next);
          }}
        >
          {assignments.map((assignment) => (
            <option key={assignment.id} value={assignment.id}>
              <ClassLabel assignment={assignment} />
            </option>
          ))}
        </select>
      </label>
      {children}
    </div>
  );
}

function Feedback({
  message,
}: {
  message: { text: string; error?: boolean } | undefined;
}) {
  return (
    message && (
      <p
        className={message.error ? "chip rose" : "chip green"}
        role={message.error ? "alert" : "status"}
      >
        {message.text}
      </p>
    )
  );
}

export function TeacherAttendance({ schoolId }: { schoolId: string }) {
  const { num, t } = useLocale();
  const [group, setGroup] = useState<Assignment>(assignments[0]);
  const [date, setDate] = useState(demoDate);
  const [draft, setDraft] = useState(() => loadAttendance(schoolId));
  const [message, setMessage] = useState<{ text: string; error?: boolean }>();
  const students = rosterFor(group);
  const names: Record<Status, string> = {
    present: t("Present", "উপস্থিত"),
    absent: t("Absent", "অনুপস্থিত"),
    late: t("Late", "দেরি"),
  };
  const key = (roll: number) =>
    attendanceKey(date, group.grade, group.section, roll);
  const marked = students.filter((student) => draft[key(student.roll)]).length;
  function submit(event: FormEvent) {
    event.preventDefault();
    if (!date || marked !== students.length) return;
    try {
      saveAttendance(
        schoolId,
        Object.fromEntries(
          students.map((student) => [
            key(student.roll),
            draft[key(student.roll)],
          ]),
        ),
      );
      setMessage({
        text: t(
          "Attendance saved on this device.",
          "এই ডিভাইসে হাজিরা সংরক্ষণ হয়েছে।",
        ),
      });
    } catch {
      setMessage({
        text: t(
          "Could not save attendance on this device.",
          "এই ডিভাইসে হাজিরা সংরক্ষণ করা যায়নি।",
        ),
        error: true,
      });
    }
  }
  return (
    <form className="card teacher-work-form" onSubmit={submit}>
      <Heading
        name="clipboard-text"
        title={t("Attendance register", "হাজিরা খাতা")}
      />
      <ClassChooser
        group={group}
        change={(value) => {
          setGroup(value);
          setMessage(undefined);
        }}
      >
        <label>
          {t("Date", "তারিখ")}
          <input
            className="input"
            type="date"
            required
            value={date}
            onChange={(event) => {
              setDate(event.target.value);
              setMessage(undefined);
            }}
          />
        </label>
        <button
          type="button"
          className="teacher-secondary"
          onClick={() => {
            setDraft((current) => ({
              ...current,
              ...Object.fromEntries(
                students.map((student) => [
                  key(student.roll),
                  "present" as const,
                ]),
              ),
            }));
            setMessage(undefined);
          }}
        >
          {t("Mark all present", "সবাই উপস্থিত")}
        </button>
      </ClassChooser>
      <p className="teacher-count">
        {num(marked)} / {num(students.length)} {t("marked", "চিহ্নিত")}
      </p>
      <ul className="teacher-records">
        {students.map((student) => (
          <li key={student.roll}>
            <span>
              <b>{t(student.name, student.bn)}</b>
              <small>
                {t("Roll", "রোল")} {num(student.roll)}
              </small>
            </span>
            <div
              className="teacher-status"
              role="group"
              aria-label={t(student.name, student.bn)}
            >
              {statuses.map((status) => (
                <button
                  type="button"
                  key={status}
                  className="teacher-secondary"
                  aria-pressed={draft[key(student.roll)] === status}
                  onClick={() => {
                    setDraft((current) => ({
                      ...current,
                      [key(student.roll)]: status,
                    }));
                    setMessage(undefined);
                  }}
                >
                  {names[status]}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
      <div className="teacher-submit">
        <button
          className="btn-primary"
          type="submit"
          disabled={!date || marked !== students.length}
        >
          <Icon name="floppy-disk" />
          {t("Save attendance", "হাজিরা সংরক্ষণ")}
        </button>
        <Feedback message={message} />
      </div>
    </form>
  );
}

export function TeacherMarks({
  marks,
  save,
}: {
  marks: Record<string, number>;
  save: (entries: Record<string, number | null>) => boolean;
}) {
  const { t, num } = useLocale();
  const [group, setGroup] = useState<Assignment>(assignments[0]);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ text: string; error?: boolean }>();
  const students = rosterFor(group);
  const key = (roll: number) => group.id + "-" + roll;
  const changed = students
    .map((student) => key(student.roll))
    .filter((id) => Object.hasOwn(draft, id));
  function submit(event: FormEvent) {
    event.preventDefault();
    const entries = changed.map(
      (id) => [id, draft[id] === "" ? null : Number(draft[id])] as const,
    );
    if (
      !entries.length ||
      entries.some(
        ([, value]) =>
          value !== null &&
          (!Number.isFinite(value) || value < 0 || value > 100),
      )
    )
      return;
    if (save(Object.fromEntries(entries))) {
      setMessage({
        text: t(
          "Marks draft saved on this device.",
          "নম্বরের খসড়া এই ডিভাইসে সংরক্ষিত হয়েছে।",
        ),
      });
      setDraft((current) =>
        Object.fromEntries(
          Object.entries(current).filter(([id]) => !changed.includes(id)),
        ),
      );
    } else {
      setMessage({
        text: t(
          "Could not save the marks draft.",
          "নম্বরের খসড়া সংরক্ষণ করা যায়নি।",
        ),
        error: true,
      });
    }
  }
  return (
    <form className="card teacher-work-form" onSubmit={submit}>
      <Heading
        name="exam"
        title={t("Mathematics · Term 2", "গণিত · দ্বিতীয় টার্ম")}
      />
      <ClassChooser
        group={group}
        change={(value) => {
          setGroup(value);
          setMessage(undefined);
        }}
      />
      <ul className="teacher-records">
        {students.map((student) => (
          <li key={student.roll}>
            <span>
              <b>{t(student.name, student.bn)}</b>
              <small>
                {t("Roll", "রোল")} {num(student.roll)}
              </small>
            </span>
            <label className="teacher-mark">
              {t("Mark out of 100", "১০০-এর মধ্যে নম্বর")}
              <input
                className="input"
                type="number"
                min={0}
                max={100}
                step={0.5}
                aria-label={
                  t(student.name, student.bn) +
                  " · " +
                  t("Mark out of 100", "১০০-এর মধ্যে নম্বর")
                }
                value={
                  draft[key(student.roll)] ?? marks[key(student.roll)] ?? ""
                }
                onChange={(event) => {
                  setDraft((current) => ({
                    ...current,
                    [key(student.roll)]: event.target.value,
                  }));
                  setMessage(undefined);
                }}
              />
            </label>
          </li>
        ))}
      </ul>
      <div className="teacher-submit">
        <button
          className="btn-primary"
          type="submit"
          disabled={!changed.length}
        >
          <Icon name="floppy-disk" />
          {t("Save marks draft", "নম্বরের খসড়া সংরক্ষণ")}
        </button>
        <Feedback message={message} />
      </div>
    </form>
  );
}
