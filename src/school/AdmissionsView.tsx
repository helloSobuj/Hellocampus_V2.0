import { useState, type FormEvent } from "react";
import { Icon, Modal, Tile, useLocale } from "../shared/ui";
import {
  demoYear,
  selectedSession,
  type AcademicSession,
  type AcademicSetup,
  type Enrollment,
} from "./academic-data";
import { SchoolTable } from "./SchoolTable";
import {
  admissionLabels,
  admissionStatuses,
  admissionTones,
  isAdmissionPending,
  type EnrollmentIssue,
  type Admission,
  type AdmissionStatus,
} from "./school-operations";

export function AdmissionsView({
  admissions,
  academic,
  newApplication,
  enroll,
  recordId,
  pendingOnly,
  navigate,
  save,
}: {
  admissions: Admission[];
  academic: AcademicSetup;
  newApplication: boolean;
  enroll: (
    id: string,
    section: string,
    roll: number,
  ) => EnrollmentIssue | undefined;
  recordId?: string;
  pendingOnly: boolean;
  navigate: (route: string) => void;
  save: (admission: Admission) => boolean;
}) {
  const { t, num } = useLocale();
  const [filter, setFilter] = useState(pendingOnly ? "pending" : "all");
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(newApplication);
  const session = selectedSession(academic);
  const closeApplication = () => {
    if (newApplication) navigate("admissions");
    else setAdding(false);
  };
  const open = (admission: Admission) =>
    navigate("admissions/details/" + admission.id);
  const record = admissions.find((admission) => admission.id === recordId);
  const records = admissions.filter(
    (admission) =>
      (filter === "all" ||
        admission.status === filter ||
        (filter === "pending" && isAdmissionPending(admission.status))) &&
      (admission.name + " " + admission.guardian + " " + admission.id)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );

  if (recordId)
    return record ? (
      <AdmissionDetail
        key={record.id}
        record={record}
        save={save}
        session={academic.sessions.find(
          (session) => session.year === (record.year ?? demoYear),
        )}
        enrollment={academic.enrollments.find(
          ({ admissionId }) => admissionId === record.id,
        )}
        enroll={(section, roll) => enroll(record.id, section, roll)}
        viewStudent={(enrollment) =>
          navigate("students/details/enrollment-" + enrollment.admissionId)
        }
        openSetup={() => navigate("classes")}
        back={() => navigate("admissions")}
      />
    ) : (
      <section className="card school-ops-card">
        <button
          type="button"
          className="school-quick-action"
          onClick={() => navigate("admissions")}
        >
          <Icon name="arrow-left" /> {t("All applications", "সব আবেদন")}
        </button>
        <p className="demo-empty">
          {t("Application unavailable", "আবেদনটি পাওয়া যায়নি")}
        </p>
      </section>
    );

  return (
    <section className="card school-ops-card">
      <div className="school-ops-heading">
        <div className="card-head">
          <Tile name="identification-card" tone="blue" />
          <div>
            <h2 className="card-title">{t("Applications", "ভর্তির আবেদন")}</h2>
            <p className="card-sub" role="status">
              {num(records.length)} {t("applications", "টি আবেদন")}
            </p>
          </div>
        </div>
        <button
          type="button"
          className="btn-primary"
          onClick={() => setAdding(true)}
          disabled={session.classes.length === 0}
        >
          <Icon name="plus" /> {t("New application", "নতুন আবেদন")}
        </button>
      </div>
      {session.classes.length === 0 && (
        <p className="card-sub">
          {t(
            "Add a class for the selected academic year to accept applications.",
            "নতুন আবেদন নিতে নির্বাচিত শিক্ষাবর্ষে একটি শ্রেণি যোগ করুন।",
          )}{" "}
          <button
            type="button"
            className="school-record-link"
            onClick={() => navigate("classes")}
          >
            {t("Open academic setup", "একাডেমিক সেটআপ খুলুন")}
          </button>
        </p>
      )}
      <div className="school-ops-fields">
        <label className="field">
          <span className="field-label">
            {t("Search applications", "আবেদন খুঁজুন")}
          </span>
          <input
            className="input"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <label className="field">
          <span className="field-label">{t("Status", "অবস্থা")}</span>
          <select
            className="input"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="all">{t("All statuses", "সব অবস্থা")}</option>
            <option value="pending">
              {t("Needs review", "পর্যালোচনা বাকি")}
            </option>
            {admissionStatuses.map((status) => (
              <option key={status} value={status}>
                {t(...admissionLabels[status])}
              </option>
            ))}
          </select>
        </label>
      </div>
      <SchoolTable
        label={t("Applications", "ভর্তির আবেদন")}
        rows={records}
        rowKey={(admission) => admission.id}
        columns={[
          {
            label: t("Applicant", "আবেদনকারী"),
            render: (admission) => (
              <button
                type="button"
                className="school-record-link"
                onClick={() => open(admission)}
              >
                {admission.name}
                <small>{admission.id}</small>
              </button>
            ),
          },
          {
            label: t("Class", "শ্রেণি"),
            render: (admission) => num(admission.grade),
          },
          {
            label: t("Academic year", "শিক্ষাবর্ষ"),
            render: (admission) => num(admission.year ?? demoYear),
          },
          {
            label: t("Guardian", "অভিভাবক"),
            render: (admission) => admission.guardian,
          },
          {
            label: t("Status", "অবস্থা"),
            render: (admission) => (
              <span className={"chip " + admissionTones[admission.status]}>
                {t(...admissionLabels[admission.status])}
              </span>
            ),
          },
        ]}
        actions={(admission) => ({
          label: t("Actions for ", "অ্যাকশন ") + admission.name,
          items: [[t("Open application", "আবেদন খুলুন"), () => open(admission)]],
        })}
        empty={t(
          "No applications match these filters.",
          "এই ফিল্টারে কোনো আবেদন মেলেনি।",
        )}
      />
      {adding && session.classes.length > 0 && (
        <ApplicationForm
          session={session}
          close={closeApplication}
          submit={(admission) => {
            if (!save(admission)) return false;
            setAdding(false);
            open(admission);
            return true;
          }}
        />
      )}
    </section>
  );
}

function ApplicationForm({
  session,
  close,
  submit,
}: {
  session: AcademicSession;
  close: () => void;
  submit: (record: Admission) => boolean;
}) {
  const { t, num } = useLocale();
  const [error, setError] = useState("");
  const create = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name")).trim();
    const guardian = String(data.get("guardian")).trim();
    const phone = String(data.get("phone")).trim();
    if (!name || !guardian || !phone) {
      setError(
        t(
          "Enter the applicant and guardian details.",
          "আবেদনকারী ও অভিভাবকের তথ্য দিন।",
        ),
      );
      return;
    }
    if (
      !submit({
        id: "ADM-" + crypto.randomUUID().slice(0, 8).toUpperCase(),
        name,
        guardian,
        phone,
        grade: Number(data.get("grade")),
        year: session.year,
        status: "submitted",
        birthCertificate: false,
        previousRecord: false,
        note: "",
      })
    )
      setError(
        t(
          "Could not save the application on this device.",
          "এই ডিভাইসে আবেদন সংরক্ষণ করা যায়নি।",
        ),
      );
  };
  return (
    <Modal
      title={t("New application", "নতুন আবেদন")}
      close={close}
      className="school-ops-modal"
    >
      <form onSubmit={create} className="school-ops-form">
        <p className="card-sub">
          {t("Academic year", "শিক্ষাবর্ষ")} {num(session.year)}
        </p>
        <div className="school-ops-fields">
          <label className="field">
            <span className="field-label">
              {t("Applicant name", "আবেদনকারীর নাম")}
            </span>
            <input className="input" name="name" required maxLength={100} />
          </label>
          <label className="field">
            <span className="field-label">
              {t("Class applying for", "আবেদনের শ্রেণি")}
            </span>
            <select className="input" name="grade">
              {session.classes.map((group) => (
                <option key={group.grade} value={group.grade}>
                  {t(group.name, group.bn)}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span className="field-label">
              {t("Guardian name", "অভিভাবকের নাম")}
            </span>
            <input className="input" name="guardian" required maxLength={100} />
          </label>
          <label className="field">
            <span className="field-label">
              {t("Guardian phone", "অভিভাবকের ফোন")}
            </span>
            <input
              className="input"
              type="tel"
              name="phone"
              required
              maxLength={24}
            />
          </label>
        </div>
        {error && <p role="alert">{error}</p>}
        <div className="school-ops-buttons">
          <button type="button" className="school-quick-action" onClick={close}>
            {t("Cancel", "বাতিল")}
          </button>
          <button type="submit" className="btn-primary">
            {t("Save application", "আবেদন সংরক্ষণ করুন")}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function AdmissionDetail({
  record,
  back,
  save,
  session,
  enrollment,
  enroll,
  viewStudent,
  openSetup,
}: {
  record: Admission;
  back: () => void;
  save: (record: Admission) => boolean;
  session?: AcademicSession;
  enrollment?: Enrollment;
  enroll: (section: string, roll: number) => EnrollmentIssue | undefined;
  viewStudent: (enrollment: Enrollment) => void;
  openSetup: () => void;
}) {
  const { t, num } = useLocale();
  const [draft, setDraft] = useState(record);
  const [enrolling, setEnrolling] = useState(false);
  const group = session?.classes.find(({ grade }) => grade === record.grade);
  const [feedback, setFeedback] = useState<"saved" | "error">();
  const update = (patch: Partial<Admission>) => {
    setDraft((previous) => ({ ...previous, ...patch }));
    setFeedback(undefined);
  };
  const documentsVerified = draft.birthCertificate && draft.previousRecord;
  const validDecision = draft.status !== "selected" || documentsVerified;
  const startReview = record.status === "submitted";
  const decisionStates = admissionStatuses.filter(
    (status) => status !== "submitted" && status !== "admitted",
  );
  return (
    <section className="card school-detail-page">
      <button type="button" className="school-detail-back" onClick={back}>
        <Icon name="arrow-left" /> {t("All applications", "সব আবেদন")}
      </button>
      <header className="school-detail-heading">
        <Tile name="identification-card" tone="blue" />
        <div>
          <h1>{record.name}</h1>
          <p>
            {record.id} · {num(record.year ?? demoYear)} ·{" "}
            {group ? t(group.name, group.bn) : num(record.grade)}
          </p>
        </div>
        <span className={"chip " + admissionTones[record.status]}>
          {t(...admissionLabels[record.status])}
        </span>
      </header>
      <dl className="school-detail-fields">
        <div>
          <dt>{t("Guardian", "অভিভাবক")}</dt>
          <dd>{record.guardian}</dd>
        </div>
        <div>
          <dt>{t("Phone", "ফোন")}</dt>
          <dd>{record.phone}</dd>
        </div>
      </dl>
      {enrollment ? (
        <>
          <dl className="school-detail-fields">
            <div>
              <dt>{t("Section", "শাখা")}</dt>
              <dd>{enrollment.section}</dd>
            </div>
            <div>
              <dt>{t("Roll", "রোল")}</dt>
              <dd>{num(enrollment.roll)}</dd>
            </div>
          </dl>
          <button
            type="button"
            className="btn-primary"
            onClick={() => viewStudent(enrollment)}
          >
            <Icon name="student" />{" "}
            {t("View student profile", "শিক্ষার্থীর প্রোফাইল দেখুন")}
          </button>
        </>
      ) : record.status === "admitted" ? (
        <p className="card-sub">
          {t(
            "The enrollment record is unavailable.",
            "ভর্তির রেকর্ডটি পাওয়া যাচ্ছে না।",
          )}
        </p>
      ) : startReview ? (
        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            const next = { ...record, status: "review" as const };
            if (save(next)) setDraft(next);
            else setFeedback("error");
          }}
        >
          {t("Start review", "পর্যালোচনা শুরু করুন")}
        </button>
      ) : (
        <form
          className="school-ops-form"
          onSubmit={(event) => {
            event.preventDefault();
            if (validDecision) setFeedback(save(draft) ? "saved" : "error");
          }}
        >
          <fieldset className="school-ops-checks">
            <legend>{t("Document verification", "কাগজপত্র যাচাই")}</legend>
            <label>
              <input
                type="checkbox"
                checked={draft.birthCertificate}
                onChange={(event) =>
                  update({ birthCertificate: event.target.checked })
                }
              />{" "}
              {t("Birth certificate verified", "জন্মনিবন্ধন যাচাই হয়েছে")}
            </label>
            <label>
              <input
                type="checkbox"
                checked={draft.previousRecord}
                onChange={(event) =>
                  update({ previousRecord: event.target.checked })
                }
              />{" "}
              {t(
                "Previous school record verified",
                "পূর্ববর্তী স্কুলের রেকর্ড যাচাই হয়েছে",
              )}
            </label>
          </fieldset>
          <label className="field">
            <span className="field-label">{t("Decision", "সিদ্ধান্ত")}</span>
            <select
              className="input"
              value={draft.status}
              onChange={(event) =>
                update({ status: event.target.value as AdmissionStatus })
              }
            >
              {decisionStates.map((status) => (
                <option
                  key={status}
                  value={status}
                  disabled={status === "selected" && !documentsVerified}
                >
                  {t(...admissionLabels[status])}
                </option>
              ))}
            </select>
          </label>
          {!documentsVerified && (
            <p className="card-sub">
              {t(
                "Verify both documents to select an applicant.",
                "আবেদনকারীকে নির্বাচিত করতে দুটি নথিই যাচাই করুন।",
              )}
            </p>
          )}
          <label className="field">
            <span className="field-label">
              {t("Review note", "পর্যালোচনার নোট")}
            </span>
            <textarea
              className="input"
              value={draft.note}
              maxLength={1000}
              onChange={(event) => update({ note: event.target.value })}
            />
          </label>
          <div className="school-ops-buttons">
            <button
              type="submit"
              className="btn-primary"
              disabled={!validDecision}
            >
              {t("Save review", "পর্যালোচনা সংরক্ষণ করুন")}
            </button>
          </div>
        </form>
      )}
      {record.status === "selected" &&
        record.birthCertificate &&
        record.previousRecord &&
        !enrollment && (
          <div className="school-enrollment-action">
            {group?.sections.length ? (
              <button
                type="button"
                className="btn-primary"
                onClick={() => setEnrolling(true)}
              >
                <Icon name="student" />{" "}
                {t("Enroll student", "শিক্ষার্থী ভর্তি করুন")}
              </button>
            ) : (
              <p className="card-sub">
                {t(
                  "Add a section to this class before enrolling.",
                  "ভর্তির আগে এই শ্রেণিতে একটি শাখা যোগ করুন।",
                )}{" "}
                <button
                  className="school-record-link"
                  type="button"
                  onClick={openSetup}
                >
                  {t("Open academic setup", "একাডেমিক সেটআপ খুলুন")}
                </button>
              </p>
            )}
          </div>
        )}
      {enrolling && group && !enrollment && (
        <EnrollmentForm
          group={group}
          close={() => setEnrolling(false)}
          enroll={(section, roll) => {
            const issue = enroll(section, roll);
            if (!issue) {
              setEnrolling(false);
              setFeedback(undefined);
            }
            return issue;
          }}
        />
      )}
      {feedback && (
        <p
          className="school-ops-feedback"
          role={feedback === "error" ? "alert" : "status"}
        >
          {feedback === "saved"
            ? t(
                "Review saved on this device.",
                "এই ডিভাইসে পর্যালোচনা সংরক্ষিত হয়েছে।",
              )
            : t(
                "Could not save on this device.",
                "এই ডিভাইসে সংরক্ষণ করা যায়নি।",
              )}
        </p>
      )}
    </section>
  );
}

function EnrollmentForm({
  group,
  close,
  enroll,
}: {
  group: AcademicSession["classes"][number];
  close: () => void;
  enroll: (section: string, roll: number) => EnrollmentIssue | undefined;
}) {
  const { t } = useLocale();
  const [issue, setIssue] = useState<EnrollmentIssue>();
  const messages: Record<EnrollmentIssue, [string, string]> = {
    "already-enrolled": [
      "This application already has an enrollment.",
      "এই আবেদন থেকে আগেই ভর্তি সম্পন্ন হয়েছে।",
    ],
    "not-selected": [
      "This application must be selected and verified first.",
      "আবেদনটি আগে যাচাই করে নির্বাচিত করুন।",
    ],
    "invalid-section": [
      "Choose a section from this class.",
      "এই শ্রেণির একটি শাখা বাছুন।",
    ],
    "invalid-roll": [
      "Enter a roll from 1 to 9999.",
      "১ থেকে ৯৯৯৯-এর মধ্যে রোল দিন।",
    ],
    "duplicate-roll": [
      "This roll is already in use in this section.",
      "এই শাখায় রোলটি আগে থেকেই ব্যবহৃত হচ্ছে।",
    ],
    storage: [
      "Could not save the enrollment on this device.",
      "এই ডিভাইসে ভর্তি সংরক্ষণ করা যায়নি।",
    ],
  };

  return (
    <Modal
      title={t("Enroll student", "শিক্ষার্থী ভর্তি করুন")}
      close={close}
      className="school-ops-modal"
    >
      <form
        className="school-ops-form"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          setIssue(
            enroll(String(data.get("section")), Number(data.get("roll"))),
          );
        }}
      >
        <div className="school-ops-fields">
          <label className="field">
            <span className="field-label">{t("Section", "শাখা")}</span>
            <select className="input" name="section" required defaultValue="">
              <option value="" disabled>
                {t("Select section", "শাখা বাছুন")}
              </option>
              {group.sections.map((row) => (
                <option key={row.code} value={row.code}>
                  {t(row.name, row.bn)}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span className="field-label">{t("Roll", "রোল")}</span>
            <input
              className="input"
              name="roll"
              type="number"
              min={1}
              max={9999}
              required
            />
          </label>
        </div>
        {issue && <p role="alert">{t(...messages[issue])}</p>}
        <div className="school-ops-buttons">
          <button type="button" className="school-quick-action" onClick={close}>
            {t("Cancel", "বাতিল")}
          </button>
          <button type="submit" className="btn-primary">
            {t("Confirm enrollment", "ভর্তি নিশ্চিত করুন")}
          </button>
        </div>
      </form>
    </Modal>
  );
}
