import type { LayoutProps } from "./layout";
export function ReportsView({ t, number, slots }: LayoutProps) {
  return (
    <>
      <div className="bento view" id="viewReports">
        <section className="card g3" style={{ animationDelay: ".02s" }}>
          <div className="kpi-row">
            <div>
              <div className="big-num">
                <span className="js-num" data-raw="12">
                  {number("12")}
                </span>
              </div>
              <div className="kpi-label">
                {t("Report Templates", "রিপোর্ট টেমপ্লেট")}
              </div>
            </div>
            <div
              className="card-ic"
              style={{
                background: "var(--green-soft)",
                color: "var(--green-deep)",
              }}
            >
              <i className="ph-bold ph-chart-bar"></i>
            </div>
          </div>
          <div className="kpi-foot">
            <span className="chip green">
              <span>{t("PDF · Excel · Print", "পিডিএফ · এক্সেল · প্রিন্ট")}</span>
            </span>
          </div>
        </section>
        <section className="card g3" style={{ animationDelay: ".06s" }}>
          <div className="kpi-row">
            <div>
              <div className="big-num">
                <span className="js-num" data-raw="48">
                  {number("48")}
                </span>
              </div>
              <div className="kpi-label">
                {t("Generated This Month", "এ মাসে তৈরি")}
              </div>
            </div>
            <div
              className="card-ic"
              style={{
                background: "var(--blue-soft)",
                color: "var(--blue-ink)",
              }}
            >
              <i className="ph-bold ph-file-text"></i>
            </div>
          </div>
          <div className="kpi-foot">
            <span className="chip blue">
              <span>{t("Last generated today", "আজ শেষ তৈরি")}</span>
            </span>
          </div>
        </section>
        <section className="card g3" style={{ animationDelay: ".1s" }}>
          <div className="kpi-row">
            <div>
              <div className="big-num">
                <span className="js-num" data-raw="6">
                  {number("6")}
                </span>
              </div>
              <div className="kpi-label">
                {t("Scheduled Reports", "নির্ধারিত রিপোর্ট")}
              </div>
            </div>
            <div
              className="card-ic"
              style={{
                background: "var(--violet-soft)",
                color: "var(--violet-ink)",
              }}
            >
              <i className="ph-bold ph-calendar-check"></i>
            </div>
          </div>
          <div className="kpi-foot">
            <span className="chip violet">
              <span>{t("Monthly auto-send", "মাসিক অটো প্রেরণ")}</span>
            </span>
          </div>
        </section>
        <section className="card g3" style={{ animationDelay: ".14s" }}>
          <div className="kpi-row">
            <div>
              <div className="big-num">
                <span className="js-num" data-raw="3">
                  {number("3")}
                </span>
              </div>
              <div className="kpi-label">
                {t("Export Formats", "রপ্তানি ফরম্যাট")}
              </div>
            </div>
            <div
              className="card-ic"
              style={{
                background: "var(--amber-soft)",
                color: "var(--amber-ink)",
              }}
            >
              <i className="ph-bold ph-download-simple"></i>
            </div>
          </div>
          <div className="kpi-foot">
            <span className="chip amber">
              <span>
                {t("PDF · XLSX · CSV", "পিডিএফ · এক্সএলএসএক্স · সিএসভি")}
              </span>
            </span>
          </div>
        </section>
        <section className="card g12" style={{ animationDelay: ".18s" }}>
          <div className="card-head">
            <div
              className="card-ic"
              style={{
                background: "var(--green-soft)",
                color: "var(--green-deep)",
              }}
            >
              <i className="ph-bold ph-chart-bar"></i>
            </div>
            <div>
              <div className="card-title">
                {t("Report Library", "রিপোর্ট লাইব্রেরি")}
              </div>
              <div className="card-sub">
                {t(
                  "Pre-built reports for every module",
                  "প্রতিটি মডিউলের প্রস্তুত রিপোর্ট",
                )}
              </div>
            </div>
            <div className="sp"></div>
            <span className="chip green">
              <span className="js-num" data-raw="12">
                {number("12")}
              </span>{" "}
              <span>{t("templates", "টেমপ্লেট")}</span>
            </span>
          </div>
          <div className="report-grid" id="reportCards">
            {slots["reportCards"]}
          </div>
        </section>
        <section className="card g12" style={{ animationDelay: ".22s" }}>
          <div className="card-head">
            <div
              className="card-ic"
              style={{
                background: "var(--blue-soft)",
                color: "var(--blue-ink)",
              }}
            >
              <i className="ph-bold ph-clock-counter-clockwise"></i>
            </div>
            <div>
              <div className="card-title">
                {t("Recently Generated", "সাম্প্রতিক তৈরি রিপোর্ট")}
              </div>
              <div className="card-sub">
                {t(
                  "History of downloads & exports",
                  "ডাউনলোড ও রপ্তানির ইতিহাস",
                )}
              </div>
            </div>
          </div>
          <div className="data-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t("Report", "রিপোর্ট")}</th>
                  <th>{t("Generated By", "তৈরি করেছেন")}</th>
                  <th>{t("Date", "তারিখ")}</th>
                  <th>{t("Format", "ফরম্যাট")}</th>
                  <th>
                    <span>{t("Status", "অবস্থা")}</span>
                  </th>
                </tr>
              </thead>
              <tbody id="reportHistoryBody">{slots["reportHistoryBody"]}</tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  );
}
