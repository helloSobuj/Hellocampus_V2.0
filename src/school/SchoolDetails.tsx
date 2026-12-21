import { useState, type ChangeEvent, type ReactNode } from "react";
import { downloadCsv } from "../platform/demo";
import { Icon, Tile, useLocale } from "../shared/ui";
import {
  getSchoolPhoto,
  prepareProfilePhoto,
  type SchoolPhotos,
} from "./detail-photos";
import {
  schoolTabs,
  type DetailRecord,
  type SchoolTab,
} from "./detail-records";
import "./school-details.css";

type Props = {
  tab: SchoolTab;
  records: DetailRecord[];
  navigate: (hash: string) => void;
  photos: SchoolPhotos;
  changePhoto: (key: string, photo?: string) => void;
};

export function SchoolAvatar({
  name,
  photo,
  big = false,
}: {
  name: string;
  photo?: string;
  big?: boolean;
}) {
  return (
    <span
      className={
        "avatar school-detail-avatar" +
        (big ? " school-detail-avatar-large" : "")
      }
      aria-hidden
    >
      {photo ? (
        <img src={photo} alt="" />
      ) : (
        name
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((part) => part[0])
          .join("")
      )}
    </span>
  );
}

export function SchoolDetailDirectory({
  tab,
  records,
  navigate,
  photos,
}: Omit<Props, "changePhoto">) {
  const { t, num } = useLocale();
  const [query, setQuery] = useState("");
  const [en, bn, icon] = schoolTabs[tab];
  const match = query.trim().toLowerCase();
  const visible = records.filter((record) =>
    (record.title + " " + record.summary).toLowerCase().includes(match),
  );

  return (
    <section className="card school-detail-page">
      <button
        type="button"
        className="school-detail-back"
        onClick={() => navigate(tab)}
      >
        <Icon name="arrow-left" />
        {t("Back to overview", "সারসংক্ষেপে ফিরুন")}
      </button>
      <header className="school-detail-heading">
        <Tile name={icon} />
        <div>
          <h1>
            {t(en, bn)} · {t("Details", "বিস্তারিত")}
          </h1>
          <p>
            {num(records.length)} {t("records", "টি রেকর্ড")}
          </p>
        </div>
      </header>
      {records.length > 1 && (
        <label className="school-detail-search">
          {t("Search records", "রেকর্ড খুঁজুন")}
          <input
            className="input"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      )}
      <ul className="school-detail-records">
        {visible.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => navigate(tab + "/details/" + item.id)}
            >
              {item.photoKey && (
                <SchoolAvatar
                  name={item.title}
                  photo={getSchoolPhoto(photos, item.photoKey)}
                />
              )}
              <span>
                <b>{item.title}</b>
                <small>{item.summary}</small>
              </span>
              <Icon name="caret-right" />
            </button>
          </li>
        ))}
      </ul>
      {!visible.length && (
        <p className="demo-empty">
          {t("No matching records", "মিলে এমন কোনো রেকর্ড নেই")}
        </p>
      )}
    </section>
  );
}

export function SchoolRecordDetail({
  tab,
  record,
  navigate,
  photos,
  changePhoto,
  children,
}: Omit<Props, "records"> & {
  record?: DetailRecord;
  children?: ReactNode;
}) {
  const { t } = useLocale();
  const [photoError, setPhotoError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [en, bn, icon] = schoolTabs[tab];
  const photoKey = record?.photoKey;
  const currentPhoto = photoKey ? getSchoolPhoto(photos, photoKey) : undefined;
  async function pickPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file || !photoKey) return;
    setPhotoError("");
    setUploading(true);
    try {
      changePhoto(photoKey, await prepareProfilePhoto(file));
    } catch (error) {
      setPhotoError(
        error instanceof Error && error.message === "photo-format"
          ? t(
              "Choose a PNG, JPEG or WebP image up to 4 MB.",
              "সর্বোচ্চ ৪ এমবি PNG, JPEG বা WebP ছবি বাছুন।",
            )
          : t(
              "The photo could not be saved on this device.",
              "এই ডিভাইসে ছবি সংরক্ষণ করা যায়নি।",
            ),
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <section className="card school-detail-page">
      <button
        type="button"
        className="school-detail-back"
        onClick={() => navigate(tab + "/details")}
      >
        <Icon name="arrow-left" />
        {t(en, bn)} · {t("All details", "সব বিবরণ")}
      </button>
      {!record ? (
        <h1>{t("Record unavailable", "রেকর্ডটি পাওয়া যায়নি")}</h1>
      ) : (
        <>
          <header className="school-detail-heading">
            {photoKey ? (
              <SchoolAvatar name={record.title} photo={currentPhoto} big />
            ) : (
              <Tile name={icon} />
            )}
            <div>
              <h1>{record.title}</h1>
              <p>{record.summary}</p>
            </div>
          </header>
          <dl className="school-detail-fields">
            {record.fields.map(([label, value], index) => (
              <div key={label + index}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          {photoKey && (
            <div className="school-detail-photo-controls">
              <label>
                {t("Placeholder photo", "নমুনা প্রোফাইল ছবি")}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={pickPhoto}
                  disabled={uploading}
                />
              </label>
              {photos[photoKey] && (
                <button
                  type="button"
                  className="school-detail-back"
                  disabled={uploading}
                  onClick={() => {
                    try {
                      changePhoto(photoKey);
                      setPhotoError("");
                    } catch {
                      setPhotoError(
                        t(
                          "The photo could not be removed.",
                          "ছবিটি সরানো যায়নি।",
                        ),
                      );
                    }
                  }}
                >
                  {t("Remove photo", "ছবি সরান")}
                </button>
              )}
              {photoError && (
                <p role="alert" className="chip rose">
                  {photoError}
                </p>
              )}
            </div>
          )}
          <div className="school-detail-actions">
            {children}
            {record.related && (
              <button
                type="button"
                className="school-detail-back"
                onClick={() => navigate(record.related!)}
              >
                {t("Open related records", "সংশ্লিষ্ট রেকর্ড দেখুন")}{" "}
                <Icon name="arrow-right" />
              </button>
            )}
            {record.report && (
              <button
                type="button"
                className="btn-primary"
                onClick={() =>
                  record.report &&
                  downloadCsv(record.report.rows, record.report.filename)
                }
              >
                <Icon name="download-simple" />
                {t("Download CSV", "CSV ডাউনলোড")}
              </button>
            )}
          </div>
        </>
      )}
    </section>
  );
}
