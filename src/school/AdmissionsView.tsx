import { useState, type FormEvent } from "react";
import { Icon, Modal, Tile, useLocale } from "../shared/ui";
import { SchoolTable } from "./SchoolTable";
import {
  admissionLabels,
  admissionStatuses,
  admissionTones,
  grades,
  type Admission,
  type AdmissionStatus,
} from "./school-operations";

export function AdmissionsView({
  admissions,
  recordId,
  pendingOnly,
  navigate,
  save,
}: {
  admissions: Admission[];
  recordId?: string;
  pendingOnly: boolean;
  navigate: (route: string) => void;
  save: (admission: Admission) => boolean;
}) {
  const { t, num } = useLocale();
  const [filter, setFilter] = useState(pendingOnly ? "pending" : "all");
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);
  const open = (admission: Admission) =>
    navigate("admissions/details/" + admission.id);
  const record = admissions.find((admission) => admission.id === recordId);
  const records = admissions.filter(
    (admission) =>
      (filter === "all" ||
        admission.status === filter ||
        (filter === "pending" &&
          ["submitted", "review"].includes(admission.status))) &&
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
        >
          <Icon name="plus" /> {t("New application", "নতুন আবেদন")}
        </button>
      </div>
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
      {adding && (
        <ApplicationForm
          close={() => setAdding(false)}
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
  close,
  submit,
}: {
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
              {grades.map((grade) => (
                <option key={grade} value={grade}>
                  {num(grade)}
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
}: {
  record: Admission;
  back: () => void;
  save: (record: Admission) => boolean;
}) {
  const { t, num } = useLocale();
  const [draft, setDraft] = useState(record);
  const [feedback, setFeedback] = useState<"saved" | "error">();
  const update = (patch: Partial<Admission>) => {
    setDraft((previous) => ({ ...previous, ...patch }));
    setFeedback(undefined);
  };
  const documentsVerified = draft.birthCertificate && draft.previousRecord;
  const validDecision = draft.status !== "selected" || documentsVerified;
  const startReview = record.status === "submitted";
  const decisionStates = admissionStatuses.filter(
    (status) => status !== "submitted",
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
            {record.id} · {t("Class", "শ্রেণি")} {num(record.grade)}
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
      {startReview ? (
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
