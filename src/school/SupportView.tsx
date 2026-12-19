import type { LayoutProps } from "./layout";
export function SupportView({
  t,
  number,
  actions,
  slots,
  visible,
}: LayoutProps) {
  return (
    <>
      <div className="bento view" id="viewSupport">
        <section className="card g3" style={{ animationDelay: ".02s" }}>
          <div className="kpi-row">
            <div>
              <div className="big-num">
                <span className="js-num" data-raw="3">
                  {number("3")}
                </span>
              </div>
              <div className="kpi-label">{t("Open Tickets", "খোলা টিকিট")}</div>
            </div>
            <div
              className="card-ic"
              style={{
                background: "var(--amber-soft)",
                color: "var(--amber-ink)",
              }}
            >
              <i className="ph-bold ph-ticket"></i>
            </div>
          </div>
          <div className="kpi-foot">
            <span className="chip amber">
              <span>{t("Avg reply within 2 hrs", "গড় উত্তর ২ ঘণ্টার মধ্যে")}</span>
            </span>
          </div>
        </section>
        <section className="card g3" style={{ animationDelay: ".06s" }}>
          <div className="kpi-row">
            <div>
              <div className="big-num">
                <span className="js-num" data-raw="14">
                  {number("14")}
                </span>
              </div>
              <div className="kpi-label">
                {t("Resolved This Month", "এ মাসে সমাধান")}
              </div>
            </div>
            <div
              className="card-ic"
              style={{
                background: "var(--green-soft)",
                color: "var(--green-deep)",
              }}
            >
              <i className="ph-bold ph-check-circle"></i>
            </div>
          </div>
          <div className="kpi-foot">
            <span className="chip green">
              <span className="js-num" data-raw="94%">
                {number("94%")}
              </span>{" "}
              <span>{t("satisfaction", "সন্তুষ্টি")}</span>
            </span>
          </div>
        </section>
        <section className="card g3" style={{ animationDelay: ".1s" }}>
          <div className="kpi-row">
            <div>
              <div className="big-num">
                <span className="js-num" data-raw="24/7">
                  {number("24/7")}
                </span>
              </div>
              <div className="kpi-label">
                {t("Support Available", "সাপোর্ট उपलब्ध")}
              </div>
            </div>
            <div
              className="card-ic"
              style={{
                background: "var(--blue-soft)",
                color: "var(--blue-ink)",
              }}
            >
              <i className="ph-bold ph-headset"></i>
            </div>
          </div>
          <div className="kpi-foot">
            <span className="chip blue">
              <span>{t("Chat · Email · Phone", "চ্যাট · ইমেইল · ফোন")}</span>
            </span>
          </div>
        </section>
        <section className="card g3" style={{ animationDelay: ".14s" }}>
          <div className="kpi-row">
            <div>
              <div className="big-num">
                <span className="js-num" data-raw="2.1h">
                  {number("2.1h")}
                </span>
              </div>
              <div className="kpi-label">
                {t("Avg First Response", "প্রথম উত্তরে গড় সময়")}
              </div>
            </div>
            <div
              className="card-ic"
              style={{
                background: "var(--violet-soft)",
                color: "var(--violet-ink)",
              }}
            >
              <i className="ph-bold ph-timer"></i>
            </div>
          </div>
          <div className="kpi-foot">
            <span className="chip violet">
              <span>{t("Target under 4 hrs", "লক্ষ্য ৪ ঘণ্টার কম")}</span>
            </span>
          </div>
        </section>
        <section className="card g7" style={{ animationDelay: ".18s" }}>
          <div className="card-head">
            <div
              className="card-ic"
              style={{
                background: "var(--green-soft)",
                color: "var(--green-deep)",
              }}
            >
              <i className="ph-bold ph-chat-circle-text"></i>
            </div>
            <div>
              <div className="card-title">
                {t("Contact Support", "সাপোর্টে যোগাযোগ করুন")}
              </div>
              <div className="card-sub">
                {t(
                  "We usually reply within a few hours",
                  "আমরা সাধারণত কয়েক ঘণ্টার মধ্যে উত্তর দিই",
                )}
              </div>
            </div>
          </div>
          <div className="field">
            <label className="field-label">{t("Subject", "বিষয়")}</label>
            <select className="input">
              <option>{t("Fees & Payments", "ফি ও পেমেন্ট")}</option>
              <option>{t("Attendance", "উপস্থিতি")}</option>
              <option>{t("Exams & Results", "পরীক্ষা ও ফলাফল")}</option>
              <option>{t("Account & Login", "অ্যাকাউন্ট ও লগইন")}</option>
              <option>{t("Other", "অন্যান্য")}</option>
            </select>
          </div>
          <div className="field">
            <label className="field-label">
              {t("Your Message", "আপনার বার্তা")}
            </label>
            <textarea
              className="input"
              placeholder="Describe the issue…"
            ></textarea>
          </div>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <button className="btn-primary" id="supportSendBtn" disabled>
              <i className="ph-bold ph-paper-plane-tilt"></i>
              <span>{t("Send Message", "বার্তা পাঠান")}</span>
            </button>
            <span className="chip blue" style={{ alignSelf: "center" }}>
              <i className="ph-bold ph-phone"></i> +880 1700-000000
            </span>
            <span className="chip green" style={{ alignSelf: "center" }}>
              <i className="ph-bold ph-envelope-simple"></i>{" "}
              support@pathshala.edu.bd
            </span>
          </div>
        </section>
        <section className="card g5" style={{ animationDelay: ".22s" }}>
          <div className="card-head">
            <div
              className="card-ic"
              style={{
                background: "var(--amber-soft)",
                color: "var(--amber-ink)",
              }}
            >
              <i className="ph-bold ph-ticket"></i>
            </div>
            <div>
              <div className="card-title">{t("My Tickets", "আমার টিকিট")}</div>
              <div className="card-sub">
                {t("Recent support requests", "সাম্প্রতিক সাপোর্ট অনুরোধ")}
              </div>
            </div>
          </div>
          <div id="supportTicketList">{slots["supportTicketList"]}</div>
        </section>
        <section className="card g12" style={{ animationDelay: ".26s" }}>
          <div className="card-head">
            <div
              className="card-ic"
              style={{
                background: "var(--blue-soft)",
                color: "var(--blue-ink)",
              }}
            >
              <i className="ph-bold ph-question"></i>
            </div>
            <div>
              <div className="card-title">
                {t("Frequently Asked Questions", "সাধারণ প্রশ্ন")}
              </div>
              <div className="card-sub">
                {t(
                  "Quick answers to common questions",
                  "সাধারণ প্রশ্নের দ্রুত উত্তর",
                )}
              </div>
            </div>
          </div>
          <div id="faqList">{slots["faqList"]}</div>
        </section>
      </div>
    </>
  );
}
