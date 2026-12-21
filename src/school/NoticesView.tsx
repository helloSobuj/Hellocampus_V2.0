import type { AcademicSession } from "./academic-data";
import { useState } from "react";
import { Icon, Modal, Tile, useLocale } from "../shared/ui";
import type { SchoolStudent, SchoolTeacher } from "./data";
import { studentId, teacherId } from "./detail-records";
import { stuClsLabel } from "./lists";
import { SchoolTable } from "./SchoolTable";
import {
  audienceLabels,
  type Audience,
  type AudienceRole,
  type Notice,
} from "./school-operations";

const defaultAudience: Audience = { role: "all", grade: "", section: "" };
const roles = Object.keys(audienceLabels) as AudienceRole[];

function audienceText(
  audience: Audience,
  bn: boolean,
  t: ReturnType<typeof useLocale>["t"],
) {
  const role = t(...audienceLabels[audience.role]);
  if (!audience.grade) return role + " · " + t("All school", "পুরো স্কুল");
  return (
    role +
    " · " +
    stuClsLabel({ cls: Number(audience.grade), sec: audience.section }, bn)
  );
}

export function NoticesView({
  notices,
  session,
  students,
  teachers,
  save,
}: {
  notices: Notice[];
  session: AcademicSession;
  students: SchoolStudent[];
  teachers: SchoolTeacher[];
  save: (notice: Notice) => boolean;
}) {
  const { t, num, bn } = useLocale();
  const [composing, setComposing] = useState(false);
  const [selected, setSelected] = useState<Notice>();
  const [published, setPublished] = useState(false);
  const open = (notice: Notice) => setSelected(notice);
  return (
    <section className="card school-ops-card">
      <div className="school-ops-heading">
        <div className="card-head">
          <Tile name="megaphone-simple" tone="blue" />
          <div>
            <h2 className="card-title">
              {t("Published notices", "প্রকাশিত নোটিশ")}
            </h2>
            <p className="card-sub">
              {t("Demo publication history", "ডেমো প্রকাশনার ইতিহাস")}
            </p>
          </div>
        </div>
        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            setPublished(false);
            setComposing(true);
          }}
        >
          <Icon name="plus" /> {t("Compose notice", "নোটিশ লিখুন")}
        </button>
      </div>
      {published && (
        <p className="school-ops-feedback" role="status">
          {t(
            "Demo notice saved on this device.",
            "ডেমো নোটিশ এই ডিভাইসে সংরক্ষিত হয়েছে।",
          )}
        </p>
      )}
      <SchoolTable
        label={t("Published notices", "প্রকাশিত নোটিশ")}
        rows={notices}
        rowKey={(notice) => notice.id}
        columns={[
          {
            label: t("Notice", "নোটিশ"),
            render: (notice) => (
              <button
                type="button"
                className="school-record-link"
                onClick={() => open(notice)}
              >
                {notice.title}
              </button>
            ),
          },
          {
            label: t("Audience", "প্রাপক গোষ্ঠী"),
            render: (notice) => audienceText(notice.audience, bn, t),
          },
          {
            label: t("Recipients", "প্রাপক"),
            render: (notice) => num(notice.recipientCount),
          },
          {
            label: t("Published", "প্রকাশের তারিখ"),
            render: (notice) =>
              new Date(notice.publishedAt).toLocaleDateString(
                bn ? "bn-BD" : "en-GB",
              ),
          },
        ]}
        actions={(notice) => ({
          label: t("Actions for ", "অ্যাকশন ") + notice.title,
          items: [[t("View notice", "নোটিশ দেখুন"), () => open(notice)]],
        })}
        empty={t("No notices published yet.", "এখনও কোনো নোটিশ প্রকাশিত হয়নি।")}
      />
      {composing && (
        <NoticeComposer
          session={session}
          students={students}
          teachers={teachers}
          close={() => setComposing(false)}
          publish={(notice) => {
            if (!save(notice)) return false;
            setComposing(false);
            setPublished(true);
            return true;
          }}
        />
      )}
      {selected && (
        <Modal
          title={selected.title}
          close={() => setSelected(undefined)}
          className="school-ops-modal"
        >
          <p className="card-sub">
            {audienceText(selected.audience, bn, t)} ·{" "}
            {num(selected.recipientCount)} {t("recipients", "জন প্রাপক")}
          </p>
          <p className="school-notice-message">{selected.message}</p>
        </Modal>
      )}
    </section>
  );
}

function NoticeComposer({
  students,
  session,
  teachers,
  close,
  publish,
}: {
  students: SchoolStudent[];
  session: AcademicSession;
  teachers: SchoolTeacher[];
  close: () => void;
  publish: (notice: Notice) => boolean;
}) {
  const { t, num, bn } = useLocale();
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [audience, setAudience] = useState(defaultAudience);
  const [preview, setPreview] = useState(false);
  const [error, setError] = useState("");
  const targeted = Boolean(audience.grade);
  const sections =
    session.classes.find(({ grade }) => String(grade) === audience.grade)
      ?.sections ?? [];
  const matchingStudents = students.filter(
    (student) =>
      (!targeted || String(student.cls) === audience.grade) &&
      (!audience.section || student.sec === audience.section),
  );
  const recipients = [
    ...(audience.role === "all" || audience.role === "students"
      ? matchingStudents.map((student) => ({
          id: "student-" + studentId(student),
          label: t(student.name, student.bn),
          description:
            t("Student", "শিক্ষার্থী") + " · " + stuClsLabel(student, bn),
        }))
      : []),
    ...(audience.role === "all" || audience.role === "guardians"
      ? matchingStudents.map((student) => ({
          id: "guardian-" + studentId(student),
          label: t("Guardian of ", "অভিভাবক · ") + t(student.name, student.bn),
          description: stuClsLabel(student, bn),
        }))
      : []),
    ...((audience.role === "all" && !targeted) || audience.role === "teachers"
      ? teachers.map((teacher) => ({
          id: "teacher-" + teacherId(teacher),
          label: t(teacher.name, teacher.bn),
          description: t("Teacher", "শিক্ষক"),
        }))
      : []),
  ];

  return (
    <Modal
      title={
        preview
          ? t("Notice preview", "নোটিশের প্রিভিউ")
          : t("Compose notice", "নোটিশ লিখুন")
      }
      close={close}
      className="school-ops-modal"
    >
      {preview ? (
        <div className="school-ops-form">
          <div className="school-notice-preview">
            <h3>{title.trim()}</h3>
            <p className="school-notice-message">{message.trim()}</p>
          </div>
          <div>
            <h3 className="card-title">
              {t("Recipients", "প্রাপক")} · {num(recipients.length)}
            </h3>
            <p className="card-sub">{audienceText(audience, bn, t)}</p>
            {recipients.length ? (
              <ul className="school-recipient-list">
                {recipients.map((recipient) => (
                  <li key={recipient.id}>
                    <strong>{recipient.label}</strong>
                    <small>{recipient.description}</small>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="demo-empty">
                {t(
                  "No demo recipients match this audience.",
                  "এই গোষ্ঠীতে কোনো ডেমো প্রাপক নেই।",
                )}
              </p>
            )}
          </div>
          {error && <p role="alert">{error}</p>}
          <div className="school-ops-buttons">
            <button
              type="button"
              className="school-quick-action"
              onClick={() => {
                setError("");
                setPreview(false);
              }}
            >
              <Icon name="arrow-left" /> {t("Back to editing", "সম্পাদনায় ফিরুন")}
            </button>
            <button
              type="button"
              className="btn-primary"
              disabled={!recipients.length}
              onClick={() => {
                if (
                  !publish({
                    id: crypto.randomUUID(),
                    title: title.trim(),
                    message: message.trim(),
                    audience,
                    recipientCount: recipients.length,
                    publishedAt: new Date().toISOString(),
                  })
                )
                  setError(
                    t(
                      "Could not save on this device.",
                      "এই ডিভাইসে সংরক্ষণ করা যায়নি।",
                    ),
                  );
              }}
            >
              <Icon name="paper-plane-tilt" />{" "}
              {t("Publish demo notice", "ডেমো নোটিশ প্রকাশ করুন")}
            </button>
          </div>
        </div>
      ) : (
        <form
          className="school-ops-form"
          onSubmit={(event) => {
            event.preventDefault();
            if (!title.trim() || !message.trim()) {
              setError(
                t("Enter a title and message.", "শিরোনাম ও বার্তা লিখুন।"),
              );
              return;
            }
            setError("");
            setPreview(true);
          }}
        >
          <label className="field">
            <span className="field-label">{t("Title", "শিরোনাম")}</span>
            <input
              className="input"
              required
              maxLength={140}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </label>
          <label className="field">
            <span className="field-label">{t("Message", "বার্তা")}</span>
            <textarea
              className="input"
              required
              maxLength={2000}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
            />
          </label>
          <div className="school-ops-fields">
            <label className="field">
              <span className="field-label">
                {t("Recipient role", "প্রাপকের ভূমিকা")}
              </span>
              <select
                className="input"
                value={audience.role}
                onChange={(event) => {
                  const role = event.target.value as AudienceRole;
                  setAudience(
                    role === "teachers"
                      ? { ...defaultAudience, role }
                      : { ...audience, role },
                  );
                }}
              >
                {roles.map((role) => (
                  <option key={role} value={role}>
                    {t(...audienceLabels[role])}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="field-label">{t("Class", "শ্রেণি")}</span>
              <select
                className="input"
                value={audience.grade}
                disabled={audience.role === "teachers"}
                onChange={(event) =>
                  setAudience({
                    ...audience,
                    grade: event.target.value,
                    section: "",
                  })
                }
              >
                <option value="">{t("All classes", "সব শ্রেণি")}</option>
                {session.classes.map((group) => (
                  <option key={group.grade} value={group.grade}>
                    {t(group.name, group.bn)}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="field-label">{t("Section", "শাখা")}</span>
              <select
                className="input"
                value={audience.section}
                disabled={!targeted}
                onChange={(event) =>
                  setAudience({ ...audience, section: event.target.value })
                }
              >
                <option value="">{t("All sections", "সব শাখা")}</option>
                {sections.map((section) => (
                  <option key={section.code} value={section.code}>
                    {t(section.name, section.bn)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {error && <p role="alert">{error}</p>}
          <div className="school-ops-buttons">
            <button
              type="button"
              className="school-quick-action"
              onClick={close}
            >
              {t("Cancel", "বাতিল")}
            </button>
            <button type="submit" className="btn-primary">
              <Icon name="eye" />{" "}
              {t("Preview recipients and notice", "প্রাপক ও নোটিশ দেখুন")}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
