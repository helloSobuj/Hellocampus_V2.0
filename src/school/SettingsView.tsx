import type { LayoutProps } from "./layout";
export function SettingsView({ t, number, school }: LayoutProps) {
  return (
    <>
      <div className="bento view" id="viewSettings">
        <section className="card g8" style={{ animationDelay: ".02s" }}>
          <div className="card-head">
            <div
              className="card-ic"
              style={{
                background: "var(--green-soft)",
                color: "var(--green-deep)",
              }}
            >
              <i className="ph-bold ph-buildings"></i>
            </div>
            <div>
              <div className="card-title">
                {t("School Information", "স্কুলের তথ্য")}
              </div>
              <div className="card-sub">
                {t(
                  "Basic details shown across the system",
                  "সিস্টেমজুড়ে দেখানো মৌলিক তথ্য",
                )}
              </div>
            </div>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "0 16px",
            }}
          >
            <div className="field">
              <label className="field-label">
                {t("School Name", "স্কুলের নাম")}
              </label>
              <input className="input" value={school.name} readOnly />
            </div>
            <div className="field">
              <label className="field-label">
                {t("EIIN Number", "ইআইআইএন নম্বর")}
              </label>
              <input
                className="input"
                value={school.contact?.code ?? ""}
                readOnly
              />
            </div>
            <div className="field">
              <label className="field-label">{t("Session", "সেশন")}</label>
              <select className="input">
                <option>2026</option>
                <option>2025</option>
                <option>2027</option>
              </select>
            </div>
            <div className="field">
              <label className="field-label">{t("Phone", "ফোন")}</label>
              <input
                className="input"
                value={school.contact?.phone ?? ""}
                readOnly
              />
            </div>
            <div className="field">
              <label className="field-label">{t("Email", "ইমেইল")}</label>
              <input
                className="input"
                value={school.contact?.email ?? ""}
                readOnly
              />
            </div>
            <div className="field">
              <label className="field-label">{t("Address", "ঠিকানা")}</label>
              <input
                className="input"
                value={school.contact?.address ?? ""}
                readOnly
              />
            </div>
          </div>
          <div className="field">
            <label className="field-label">
              {t("Notice / Announcement", "নোটিশ / ঘোষণা")}
            </label>
            <textarea
              className="input"
              defaultValue={t(
                "Term 2 exam starts 26 December 2026. Please collect admit cards from the office.",
                "দ্বিতীয় সাময়িক পরীক্ষা ২৬ ডিসেম্বর ২০২৬ শুরু হবে। অফিস থেকে প্রবেশপত্র সংগ্রহ করুন।",
              )}
            />
          </div>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <button disabled className="btn-primary">
              <i className="ph-bold ph-floppy-disk"></i>
              <span>{t("Save Changes", "পরিবর্তন সংরক্ষণ করুন")}</span>
            </button>
            <button
              disabled
              className="btn-primary"
              style={{
                background: "var(--surface-soft)",
                color: "var(--ink)",
                border: "1px solid var(--border)",
              }}
            >
              <i className="ph-bold ph-arrow-counter-clockwise"></i>
              <span>{t("Reset", "রিসেট")}</span>
            </button>
          </div>
        </section>
        <section className="card g4" style={{ animationDelay: ".06s" }}>
          <div className="card-head">
            <div
              className="card-ic"
              style={{
                background: "var(--amber-soft)",
                color: "var(--amber-ink)",
              }}
            >
              <i className="ph-bold ph-bell"></i>
            </div>
            <div>
              <div className="card-title">
                {t("Notifications", "নোটিফিকেশন")}
              </div>
              <div className="card-sub">
                {t("Alerts & reminders", "সতর্কতা ও স্মরণ")}
              </div>
            </div>
          </div>
          <div className="set-row">
            <div className="st">
              <div className="a">{t("Fee due reminders", "ফি বাকির স্মরণ")}</div>
              <div className="b">
                {t(
                  "SMS & push 3 days before deadline",
                  "মেয়াদের ৩ দিন আগে এসএমএস ও পুশ",
                )}
              </div>
            </div>
            <label className="switch">
              <input type="checkbox" defaultChecked />
              <span className="trk"></span>
            </label>
          </div>
          <div className="set-row">
            <div className="st">
              <div className="a">
                {t("Attendance alerts", "উপস্থিতি সতর্কতা")}
              </div>
              <div className="b">
                {t(
                  "Notify guardians when absent",
                  "অনুপস্থিত হলে অভিভাবককে জানান",
                )}
              </div>
            </div>
            <label className="switch">
              <input type="checkbox" defaultChecked />
              <span className="trk"></span>
            </label>
          </div>
          <div className="set-row">
            <div className="st">
              <div className="a">{t("Result publication", "ফলাফল প্রকাশ")}</div>
              <div className="b">
                {t(
                  "Announce when results are published",
                  "ফলাফল প্রকাশ হলে ঘোষণা করুন",
                )}
              </div>
            </div>
            <label className="switch">
              <input type="checkbox" />
              <span className="trk"></span>
            </label>
          </div>
          <div className="set-row">
            <div className="st">
              <div className="a">
                {t("Weekly summary email", "সাপ্তাহিক সারসংক্ষেপ ইমেইল")}
              </div>
              <div className="b">
                {t(
                  "Monday 9 AM digest to staff",
                  "সোমবার সকাল ৯টায় কর্মীদের সারসংক্ষেপ",
                )}
              </div>
            </div>
            <label className="switch">
              <input type="checkbox" defaultChecked />
              <span className="trk"></span>
            </label>
          </div>
        </section>
        <section className="card g4" style={{ animationDelay: ".1s" }}>
          <div className="card-head">
            <div
              className="card-ic"
              style={{
                background: "var(--blue-soft)",
                color: "var(--blue-ink)",
              }}
            >
              <i className="ph-bold ph-gear-six"></i>
            </div>
            <div>
              <div className="card-title">
                {t("Academic Settings", "একাডেমিক সেটিংস")}
              </div>
              <div className="card-sub">
                {t("Terms, grading & pass marks", "টার্ম, গ্রেডিং ও পাস নম্বর")}
              </div>
            </div>
          </div>
          <div className="mini-stat">
            <span>{t("Pass mark", "পাস নম্বর")}</span>
            <b>
              <span className="js-num" data-raw="33%">
                {number("33%")}
              </span>
            </b>
          </div>
          <div className="mini-stat">
            <span>{t("Academic year", "শিক্ষাবর্ষ")}</span>
            <b>
              <span className="js-num" data-raw="Jan – Dec">
                {number("Jan – Dec")}
              </span>
            </b>
          </div>
          <div className="mini-stat">
            <span>{t("Terms per year", "বছরে টার্ম")}</span>
            <b>
              <span className="js-num" data-raw="3">
                {number("3")}
              </span>
            </b>
          </div>
          <div className="mini-stat">
            <span>{t("Grading scale", "গ্রেডিং")}</span>
            <b>GPA 5.00</b>
          </div>
        </section>
        <section className="card g4" style={{ animationDelay: ".14s" }}>
          <div className="card-head">
            <div
              className="card-ic"
              style={{
                background: "var(--violet-soft)",
                color: "var(--violet-ink)",
              }}
            >
              <i className="ph-bold ph-shield-check"></i>
            </div>
            <div>
              <div className="card-title">
                {t("Security & Access", "নিরাপত্তা ও অ্যাক্সেস")}
              </div>
              <div className="card-sub">
                {t("Roles & permissions", "ভূমিকা ও অনুমতি")}
              </div>
            </div>
          </div>
          <div className="mini-stat">
            <span>{t("Admin users", "অ্যাডমিন ব্যবহারকারী")}</span>
            <b>
              <span className="js-num" data-raw="4">
                {number("4")}
              </span>
            </b>
          </div>
          <div className="mini-stat">
            <span>{t("Teacher logins", "শিক্ষক লগইন")}</span>
            <b>
              <span className="js-num" data-raw="68">
                {number("68")}
              </span>
            </b>
          </div>
          <div className="mini-stat">
            <span>{t("Two-factor auth", "দুই ধাপ যাচাই")}</span>
            <b>
              <span className="chip green">{t("Enabled", "চালু")}</span>
            </b>
          </div>
          <div className="mini-stat">
            <span>{t("Last backup", "শেষ ব্যাকআপ")}</span>
            <b>
              <span className="js-num" data-raw="Today 2 AM">
                {number("Today 2 AM")}
              </span>
            </b>
          </div>
        </section>
        <section className="card g4" style={{ animationDelay: ".18s" }}>
          <div className="card-head">
            <div
              className="card-ic"
              style={{
                background: "var(--rose-soft)",
                color: "var(--rose-ink)",
              }}
            >
              <i className="ph-bold ph-palette"></i>
            </div>
            <div>
              <div className="card-title">{t("Appearance", "চেহারা")}</div>
              <div className="card-sub">
                {t("Theme & language defaults", "থিম ও ভাষার ডিফল্ট")}
              </div>
            </div>
          </div>
          <div className="set-row">
            <div className="st">
              <div className="a">{t("Default language", "ডিফল্ট ভাষা")}</div>
              <div className="b">{t("Opens in English", "ইংরেজিতে খোলে")}</div>
            </div>
            <span className="chip blue">EN</span>
          </div>
          <div className="set-row">
            <div className="st">
              <div className="a">{t("Compact cards", "সংক্ষিপ্ত কার্ড")}</div>
              <div className="b">
                {t("Denser dashboard layout", "ঘন ড্যাশবোর্ড লেআউট")}
              </div>
            </div>
            <label className="switch">
              <input type="checkbox" />
              <span className="trk"></span>
            </label>
          </div>
          <div className="set-row">
            <div className="st">
              <div className="a">{t("Reduce motion", "মোশন কমান")}</div>
              <div className="b">
                {t(
                  "Follows your system setting",
                  "আপনার সিস্টেম সেটিং অনুসরণ করে",
                )}
              </div>
            </div>
            <label className="switch">
              <input type="checkbox" />
              <span className="trk"></span>
            </label>
          </div>
        </section>
      </div>
    </>
  );
}
