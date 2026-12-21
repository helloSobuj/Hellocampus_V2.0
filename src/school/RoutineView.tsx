import { useState, type FormEvent } from "react";
import { Icon, Modal, Tile, useLocale } from "../shared/ui";
import { assignmentKey, type AcademicSession } from "./academic-data";
import type { SchoolTeacher } from "./data";
import { RoutineAgenda, routineTime } from "./RoutineAgenda";
import {
  compareRoutineSlots,
  routineAssignment,
  routineConflicts,
  weekdays,
  type Routine,
  type RoutineChange,
  type RoutineConflict,
  type RoutineIssue,
  type RoutineSlot,
} from "./routine-data";
import { SchoolTable } from "./SchoolTable";

const conflictLabels: Record<RoutineConflict, [string, string]> = {
  section: ["Section overlap", "শাখার সময় মিলে গেছে"],
  teacher: ["Teacher overlap", "শিক্ষকের সময় মিলে গেছে"],
  room: ["Room overlap", "কক্ষের সময় মিলে গেছে"],
};
const issueLabels: Record<RoutineIssue, [string, string]> = {
  invalid: [
    "Enter a valid period, room, and time range.",
    "সঠিক পিরিয়ড, কক্ষ ও সময়সীমা দিন।",
  ],
  "missing-assignment": [
    "A teacher assignment has changed. Update the affected period.",
    "শিক্ষক বরাদ্দ বদলেছে। সংশ্লিষ্ট পিরিয়ড আপডেট করুন।",
  ],
  empty: [
    "Add at least one period to publish the routine.",
    "রুটিন প্রকাশ করতে অন্তত একটি পিরিয়ড যোগ করুন।",
  ],
  conflict: [
    "Resolve all scheduling conflicts before publishing.",
    "রুটিন প্রকাশের আগে সব সময়ের সংঘাত ঠিক করুন।",
  ],
  stale: [
    "This draft changed in another tab. Close the form and review the latest draft.",
    "অন্য ট্যাবে খসড়া বদলেছে। ফর্ম বন্ধ করে সর্বশেষ খসড়া দেখুন।",
  ],
  storage: [
    "Could not save the routine on this device.",
    "এই ডিভাইসে রুটিন সংরক্ষণ করা যায়নি।",
  ],
};

type Editor = { slot?: RoutineSlot; revision: number };

export function RoutineView({
  session,
  teachers,
  routine,
  save,
  openAcademic,
  openDetails,
}: {
  session: AcademicSession;
  teachers: SchoolTeacher[];
  routine: Routine;
  save: (change: RoutineChange, revision: number) => RoutineIssue | undefined;
  openAcademic: () => void;
  openDetails: () => void;
}) {
  const { t, bn, num } = useLocale();
  const [day, setDay] = useState("all");
  const [group, setGroup] = useState("all");
  const [view, setView] = useState<"draft" | "published">("draft");
  const [editor, setEditor] = useState<Editor>();
  const [remove, setRemove] = useState<Editor>();
  const [publish, setPublish] = useState<number>();
  const [error, setError] = useState<RoutineIssue>();
  const [feedback, setFeedback] = useState("");
  const conflicts = routineConflicts(routine.draft);
  const publication = routine.published;
  const pending = routine.draftRevision !== publication?.draftRevision;
  const assignments = session.assignments.flatMap((assignment) => {
    const labels = routineAssignment(session, assignment, teachers);
    return labels ? [{ assignment, labels }] : [];
  });
  const getLabels = (slot: RoutineSlot) =>
    routineAssignment(session, slot, teachers);
  const activeAssignment = (slot: RoutineSlot) =>
    assignments.some(
      ({ assignment }) =>
        assignmentKey(assignment) === assignmentKey(slot) &&
        assignment.teacher === slot.teacher,
    );
  const missing = routine.draft.filter(
    (slot) => !activeAssignment(slot),
  ).length;
  const canPublish =
    routine.draft.length > 0 && pending && !conflicts.size && !missing;
  const filter = (slot: RoutineSlot) =>
    (day === "all" || String(slot.day) === day) &&
    (group === "all" || slot.grade + ":" + slot.section === group);
  const draftRows = routine.draft.filter(filter).sort(compareRoutineSlots);
  const publishedRows =
    publication?.slots.filter(({ slot }) => filter(slot)) ?? [];
  const publishLabel = t("Publish routine", "রুটিন প্রকাশ করুন");
  const heading = t("Weekly routine", "সাপ্তাহিক রুটিন");
  const change = (input: RoutineChange, revision: number) => {
    const issue = save(input, revision);
    setError(issue);
    if (!issue) {
      setFeedback(
        input.kind === "publish"
          ? t("Routine published.", "রুটিন প্রকাশিত হয়েছে।")
          : t("Draft saved on this device.", "খসড়া এই ডিভাইসে সংরক্ষিত হয়েছে।"),
      );
    } else setFeedback("");
    return issue;
  };

  return (
    <section className="card school-ops-card routine-workspace">
      <div className="school-ops-heading">
        <div className="card-head">
          <Tile name="calendar-blank" />
          <div>
            <h2 className="card-title">{heading}</h2>
            <p className="card-sub">
              {t("Academic year", "শিক্ষাবর্ষ")} {num(session.year)}
            </p>
          </div>
        </div>
        <div className="school-ops-buttons">
          <button
            className="school-quick-action"
            type="button"
            onClick={openDetails}
          >
            <Icon name="list-magnifying-glass" />{" "}
            {t("View period details", "পিরিয়ডের বিবরণ দেখুন")}
          </button>
          <button
            className="school-quick-action"
            type="button"
            disabled={!assignments.length}
            onClick={() => setEditor({ revision: routine.draftRevision })}
          >
            <Icon name="plus" /> {t("Add period", "পিরিয়ড যোগ করুন")}
          </button>
          <button
            className="btn-primary"
            type="button"
            disabled={!canPublish}
            onClick={() => {
              setError(undefined);
              setPublish(routine.draftRevision);
            }}
          >
            <Icon name="paper-plane-tilt" /> {publishLabel}
          </button>
        </div>
      </div>
      {!assignments.length && (
        <p className="routine-note">
          {t(
            "Assign a teacher to a subject and section before adding periods.",
            "পিরিয়ড যোগ করার আগে বিষয় ও শাখায় শিক্ষক বরাদ্দ করুন।",
          )}{" "}
          <button
            className="school-record-link"
            type="button"
            onClick={openAcademic}
          >
            {t("Open teacher assignments", "শিক্ষক বরাদ্দ খুলুন")}
          </button>
        </p>
      )}
      <div className="routine-toolbar">
        <nav
          className="school-academic-tabs"
          aria-label={t("Routine views", "রুটিনের বিভাগ")}
        >
          <button
            type="button"
            className={"filter-chip" + (view === "draft" ? " on" : "")}
            aria-pressed={view === "draft"}
            onClick={() => setView("draft")}
          >
            {t("Draft", "খসড়া")}
          </button>
          <button
            type="button"
            className={"filter-chip" + (view === "published" ? " on" : "")}
            aria-pressed={view === "published"}
            onClick={() => setView("published")}
          >
            {t("Published", "প্রকাশিত")}
          </button>
        </nav>
        <label className="field">
          <span className="field-label">
            {t("Filter by day", "দিন দিয়ে ফিল্টার করুন")}
          </span>
          <select
            className="input"
            value={day}
            onChange={(event) => setDay(event.target.value)}
          >
            <option value="all">{t("All days", "সব দিন")}</option>
            {weekdays.map((label, index) => (
              <option key={index} value={index}>
                {t(...label)}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span className="field-label">
            {t("Filter by section", "শাখা দিয়ে ফিল্টার করুন")}
          </span>
          <select
            className="input"
            value={group}
            onChange={(event) => setGroup(event.target.value)}
          >
            <option value="all">{t("All sections", "সব শাখা")}</option>
            {session.classes.flatMap((grade) =>
              grade.sections.map((section) => (
                <option
                  key={grade.grade + ":" + section.code}
                  value={grade.grade + ":" + section.code}
                >
                  {t(grade.name, grade.bn)} · {t(section.name, section.bn)}
                </option>
              )),
            )}
          </select>
        </label>
      </div>
      {publication && (
        <p className="routine-note">
          <span className="chip green">
            {t("Published version", "প্রকাশিত সংস্করণ")}{" "}
            {num(publication.version)}
          </span>{" "}
          {pending &&
            t(
              "Unpublished changes in the draft.",
              "খসড়ায় অপ্রকাশিত পরিবর্তন আছে।",
            )}
        </p>
      )}
      {conflicts.size > 0 && (
        <p className="routine-note routine-conflicts" role="status">
          {num(conflicts.size)}{" "}
          {t(
            "periods have scheduling conflicts. Resolve them before publishing.",
            "টি পিরিয়ডে সময়ের সংঘাত আছে। প্রকাশের আগে সেগুলো ঠিক করুন।",
          )}
        </p>
      )}
      {missing > 0 && (
        <p className="routine-note routine-conflicts">
          {t(
            "Some draft periods no longer match teacher assignments.",
            "খসড়ার কিছু পিরিয়ড বর্তমান শিক্ষক বরাদ্দের সঙ্গে মিলছে না।",
          )}
        </p>
      )}
      {error && !editor && !remove && publish === undefined && (
        <p role="alert">{t(...issueLabels[error])}</p>
      )}
      {feedback && (
        <p className="school-ops-feedback" role="status">
          {feedback}
        </p>
      )}
      {view === "draft" ? (
        <SchoolTable
          label={t("Draft routine", "খসড়া রুটিন")}
          rows={draftRows}
          rowKey={(slot) => slot.id}
          columns={[
            {
              label: t("Day & period", "দিন ও পিরিয়ড"),
              render: (slot) => (
                <>
                  {t(...weekdays[slot.day])} · {num(slot.period)}
                  <br />
                  {routineTime(slot, bn)}
                </>
              ),
            },
            {
              label: t("Class & section", "শ্রেণি ও শাখা"),
              render: (slot) => {
                const labels = getLabels(slot);
                return labels
                  ? t(...labels.group)
                  : num(slot.grade) + " · " + slot.section;
              },
            },
            {
              label: t("Subject & teacher", "বিষয় ও শিক্ষক"),
              render: (slot) => {
                const labels = getLabels(slot);
                return labels ? (
                  <>
                    {t(...labels.subject)}
                    <br />
                    {t(...labels.teacher)}
                  </>
                ) : (
                  slot.subject
                );
              },
            },
            { label: t("Room", "কক্ষ"), render: (slot) => slot.room },
            {
              label: t("Status", "অবস্থা"),
              render: (slot) => (
                <div className="routine-status">
                  {[...(conflicts.get(slot.id) ?? [])].map((reason) => (
                    <span className="chip rose" key={reason}>
                      {t(...conflictLabels[reason])}
                    </span>
                  ))}
                  {!activeAssignment(slot) && (
                    <span className="chip amber">
                      {t("Assignment changed", "বরাদ্দ বদলেছে")}
                    </span>
                  )}
                  {activeAssignment(slot) && !conflicts.has(slot.id) && (
                    <span className="chip green">{t("Ready", "প্রস্তুত")}</span>
                  )}
                </div>
              ),
            },
          ]}
          actions={(slot) => ({
            label:
              t("Actions for ", "অ্যাকশন ") +
              t(...weekdays[slot.day]) +
              " · " +
              num(slot.period) +
              " · " +
              slot.room,
            items: [
              [
                t("Edit period", "পিরিয়ড সম্পাদনা"),
                () => setEditor({ slot, revision: routine.draftRevision }),
              ],
              [
                t("Remove draft period", "খসড়া পিরিয়ড সরান"),
                () => {
                  setError(undefined);
                  setRemove({ slot, revision: routine.draftRevision });
                },
              ],
            ],
          })}
          empty={
            routine.draft.length
              ? t(
                  "No periods match these filters.",
                  "এই ফিল্টারে কোনো পিরিয়ড মেলেনি।",
                )
              : t(
                  "Add the first period to this draft.",
                  "খসড়ায় প্রথম পিরিয়ডটি যোগ করুন।",
                )
          }
        />
      ) : (
        <RoutineAgenda
          rows={publishedRows}
          empty={
            publication
              ? t(
                  "No published periods match these filters.",
                  "এই ফিল্টারে কোনো প্রকাশিত পিরিয়ড মেলেনি।",
                )
              : undefined
          }
        />
      )}
      {editor && (
        <PeriodEditor
          editor={editor}
          defaultDay={day === "all" ? 0 : Number(day)}
          assignments={assignments}
          session={session}
          close={() => {
            setError(undefined);
            setEditor(undefined);
          }}
          submit={(slot) => {
            const issue = change({ kind: "save", slot }, editor.revision);
            if (!issue) {
              setEditor(undefined);
              setView("draft");
            }
            return issue;
          }}
        />
      )}
      {remove?.slot && (
        <RoutineConfirm
          title={t("Remove draft period", "খসড়া পিরিয়ড সরান")}
          description={t(
            "This period will be removed from the draft.",
            "পিরিয়ডটি খসড়া থেকে সরানো হবে।",
          )}
          confirm={t("Remove period", "পিরিয়ড সরান")}
          close={() => {
            setError(undefined);
            setRemove(undefined);
          }}
          submit={() => {
            if (
              remove.slot &&
              !change({ kind: "remove", id: remove.slot.id }, remove.revision)
            )
              setRemove(undefined);
          }}
          error={error}
        />
      )}
      {publish !== undefined && (
        <RoutineConfirm
          title={publishLabel}
          description={t(
            "Teacher, student and guardian demos will show this version after publication.",
            "প্রকাশের পর শিক্ষক, শিক্ষার্থী ও অভিভাবকের ডেমোতে এই সংস্করণটি দেখা যাবে।",
          )}
          confirm={t("Confirm publication", "প্রকাশ নিশ্চিত করুন")}
          close={() => {
            setError(undefined);
            setPublish(undefined);
          }}
          submit={() => {
            if (!change({ kind: "publish" }, publish)) {
              setPublish(undefined);
              setView("published");
            }
          }}
          error={error}
        />
      )}
    </section>
  );
}

function RoutineConfirm({
  title,
  description,
  confirm,
  close,
  submit,
  error,
}: {
  title: string;
  description: string;
  confirm: string;
  close: () => void;
  submit: () => void;
  error?: RoutineIssue;
}) {
  const { t } = useLocale();
  return (
    <Modal title={title} close={close} className="school-ops-modal">
      <div className="school-ops-form">
        <p>{description}</p>
        {error && <p role="alert">{t(...issueLabels[error])}</p>}
        <div className="school-ops-buttons">
          <button type="button" className="school-quick-action" onClick={close}>
            {t("Cancel", "বাতিল")}
          </button>
          <button type="button" className="btn-primary" onClick={submit}>
            {confirm}
          </button>
        </div>
      </div>
    </Modal>
  );
}

function PeriodEditor({
  editor,
  defaultDay,
  assignments,
  session,
  close,
  submit,
}: {
  editor: Editor;
  defaultDay: number;
  assignments: {
    assignment: AcademicSession["assignments"][number];
    labels: NonNullable<ReturnType<typeof routineAssignment>>;
  }[];
  session: AcademicSession;
  close: () => void;
  submit: (slot: RoutineSlot) => RoutineIssue | undefined;
}) {
  const { t } = useLocale();
  const slot = editor.slot;
  const key = (assignment: AcademicSession["assignments"][number]) =>
    assignmentKey(assignment) + ":" + assignment.teacher;
  const [selection, setSelection] = useState(slot ? key(slot) : "");
  const [room, setRoom] = useState(slot?.room ?? "");
  const [issue, setIssue] = useState<RoutineIssue>();
  const selected = assignments.find(
    ({ assignment }) => key(assignment) === selection,
  );
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected) {
      setIssue("missing-assignment");
      return;
    }
    const data = new FormData(event.currentTarget);
    const start = String(data.get("start"));
    const end = String(data.get("end"));
    setIssue(
      submit({
        ...selected.assignment,
        id: slot?.id ?? crypto.randomUUID(),
        day: Number(data.get("day")),
        period: Number(data.get("period")),
        start,
        end,
        room,
      }),
    );
  };
  return (
    <Modal
      title={
        slot
          ? t("Edit period", "পিরিয়ড সম্পাদনা")
          : t("Add period", "পিরিয়ড যোগ করুন")
      }
      close={close}
      className="school-ops-modal"
    >
      <form className="school-ops-form" onSubmit={save}>
        <label className="field">
          <span className="field-label">
            {t("Teaching assignment", "শিক্ষক বরাদ্দ")}
          </span>
          <select
            className="input"
            required
            value={selected ? selection : ""}
            onChange={(event) => {
              setSelection(event.target.value);
              const assignment = assignments.find(
                (row) => key(row.assignment) === event.target.value,
              )?.assignment;
              if (assignment)
                setRoom(
                  session.classes
                    .find(({ grade }) => grade === assignment.grade)
                    ?.sections.find(({ code }) => code === assignment.section)
                    ?.room || room,
                );
            }}
          >
            <option value="" disabled>
              {t(
                "Choose class, subject and teacher",
                "শ্রেণি, বিষয় ও শিক্ষক বাছুন",
              )}
            </option>
            {assignments.map(({ assignment, labels }) => (
              <option value={key(assignment)} key={key(assignment)}>
                {t(...labels.group)} · {t(...labels.subject)} ·{" "}
                {t(...labels.teacher)}
              </option>
            ))}
          </select>
        </label>
        <div className="school-ops-fields">
          <label className="field">
            <span className="field-label">{t("Day", "দিন")}</span>
            <select
              className="input"
              name="day"
              defaultValue={slot?.day ?? defaultDay}
            >
              {weekdays.map((label, index) => (
                <option key={index} value={index}>
                  {t(...label)}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span className="field-label">
              {t("Period number", "পিরিয়ড নম্বর")}
            </span>
            <input
              className="input"
              type="number"
              name="period"
              min={1}
              max={20}
              defaultValue={slot?.period ?? 1}
              required
            />
          </label>
          <label className="field">
            <span className="field-label">{t("Start time", "শুরুর সময়")}</span>
            <input
              className="input"
              type="time"
              name="start"
              defaultValue={slot?.start ?? "09:00"}
              required
            />
          </label>
          <label className="field">
            <span className="field-label">{t("End time", "শেষের সময়")}</span>
            <input
              className="input"
              type="time"
              name="end"
              defaultValue={slot?.end ?? "09:40"}
              required
            />
          </label>
        </div>
        <label className="field">
          <span className="field-label">{t("Room", "কক্ষ")}</span>
          <input
            className="input"
            maxLength={50}
            value={room}
            onChange={(event) => setRoom(event.target.value)}
            required
          />
        </label>
        {issue && <p role="alert">{t(...issueLabels[issue])}</p>}
        <div className="school-ops-buttons">
          <button type="button" className="school-quick-action" onClick={close}>
            {t("Cancel", "বাতিল")}
          </button>
          <button type="submit" className="btn-primary">
            {t("Save period", "পিরিয়ড সংরক্ষণ করুন")}
          </button>
        </div>
      </form>
    </Modal>
  );
}
