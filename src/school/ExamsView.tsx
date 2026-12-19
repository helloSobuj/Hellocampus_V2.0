import type { LayoutProps } from "./layout";
export function ExamsView({ t, number, slots }: LayoutProps) {
  return (
    <>
      <div className="bento view" id="viewExams">
        <section className="card g3" style={{ animationDelay: ".02s" }}>
          <div className="kpi-row">
            <div>
              <div className="big-num">
                <span className="js-num" data-raw="3">
                  {number("3")}
                </span>
              </div>
              <div className="kpi-label">
                {t("Exams This Term", "এই টার্মে পরীক্ষা")}
              </div>
            </div>
            <div
              className="card-ic"
              style={{
                background: "var(--violet-soft)",
                color: "var(--violet-ink)",
              }}
            >
              <i className="ph-bold ph-exam"></i>
            </div>
          </div>
          <div className="kpi-foot">
            <span className="chip violet">
              <span>{t("Term 2 in 18 days", "দ্বিতীয় টার্ম ১৮ দিন পর")}</span>
            </span>
          </div>
        </section>
        <section className="card g3" style={{ animationDelay: ".06s" }}>
          <div className="kpi-row">
            <div>
              <div className="big-num">
                <span className="js-num" data-raw="92%">
                  {number("92%")}
                </span>
              </div>
              <div className="kpi-label">
                {t("Pass Rate · Last Exam", "পাসের হার · শেষ পরীক্ষা")}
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
              <i className="ph-bold ph-trend-up"></i>
              <span className="js-num" data-raw="+3%">
                {number("+3%")}
              </span>
            </span>
            <span>{t("vs previous", "আগের তুলনায়")}</span>
          </div>
        </section>
        <section className="card g3" style={{ animationDelay: ".1s" }}>
          <div className="kpi-row">
            <div>
              <div className="big-num">
                <span className="js-num" data-raw="118">
                  {number("118")}
                </span>
              </div>
              <div className="kpi-label">
                {t("Students Below 33%", "৩৩% এর নিচে শিক্ষার্থী")}
              </div>
            </div>
            <div
              className="card-ic"
              style={{
                background: "var(--rose-soft)",
                color: "var(--rose-ink)",
              }}
            >
              <i className="ph-bold ph-warning"></i>
            </div>
          </div>
          <div className="kpi-foot">
            <span className="chip rose">
              <span>{t("Need support plan", "সহায়তা পরিকল্পনা প্রয়োজন")}</span>
            </span>
          </div>
        </section>
        <section className="card g3" style={{ animationDelay: ".14s" }}>
          <div className="kpi-row">
            <div>
              <div className="big-num">
                <span className="js-num" data-raw="76.4%">
                  {number("76.4%")}
                </span>
              </div>
              <div className="kpi-label">{t("Avg Marks", "গড় নম্বর")}</div>
            </div>
            <div
              className="card-ic"
              style={{
                background: "var(--blue-soft)",
                color: "var(--blue-ink)",
              }}
            >
              <i className="ph-bold ph-chart-bar"></i>
            </div>
          </div>
          <div className="kpi-foot">
            <span className="chip blue">
              <span>{t("Term 1 · 2026", "প্রথম টার্ম · ২০২৬")}</span>
            </span>
          </div>
        </section>
        <section className="card g8" style={{ animationDelay: ".18s" }}>
          <div className="card-head">
            <div
              className="card-ic"
              style={{
                background: "var(--violet-soft)",
                color: "var(--violet-ink)",
              }}
            >
              <i className="ph-bold ph-chart-bar"></i>
            </div>
            <div>
              <div className="card-title">
                {t("Average Marks by Subject", "বিষয় অনুযায়ী গড় নম্বর")}
              </div>
              <div className="card-sub">
                {t("Term 1 · Class 6 to 10", "প্রথম টার্ম · ষষ্ঠ থেকে দশম")}
              </div>
            </div>
            <div className="sp"></div>
            <span className="chip violet">
              <span>{t("Avg", "গড়")}</span>{" "}
              <span className="js-num" data-raw="76.4%">
                {number("76.4%")}
              </span>
            </span>
          </div>
          <div className="chart-box sm" style={{ height: "210px" }}>
            {slots["examChart"]}
          </div>
          <div className="legend-row" style={{ marginTop: "12px" }}>
            <span>
              <span className="dot" style={{ background: "#6B5CA5" }}></span>
              <span>{t("Average %", "গড় %")}</span>
            </span>
            <span style={{ marginLeft: "auto", color: "var(--ink-3)" }}>
              <span>{t("Pass mark 33%", "পাস মার্ক ৩৩%")}</span>
            </span>
          </div>
        </section>
        <section className="card g4" style={{ animationDelay: ".22s" }}>
          <div className="card-head">
            <div
              className="card-ic"
              style={{
                background: "var(--amber-soft)",
                color: "var(--amber-ink)",
              }}
            >
              <i className="ph-bold ph-trophy"></i>
            </div>
            <div>
              <div className="card-title">
                {t("Top Performers", "সেরা শিক্ষার্থী")}
              </div>
              <div className="card-sub">
                {t("Term 1 results", "প্রথম টার্মের ফলাফল")}
              </div>
            </div>
          </div>
          <div id="examTopList">{slots["examTopList"]}</div>
        </section>
        <section className="card g12" style={{ animationDelay: ".26s" }}>
          <div className="card-head">
            <div
              className="card-ic"
              style={{
                background: "var(--green-soft)",
                color: "var(--green-deep)",
              }}
            >
              <i className="ph-bold ph-list-checks"></i>
            </div>
            <div>
              <div className="card-title">
                {t("Upcoming Exams", "আসন্ন পরীক্ষা")}
              </div>
              <div className="card-sub">
                {t(
                  "Term 2 schedule · December 2026",
                  "দ্বিতীয় টার্ম সময়সূচি · ডিসেম্বর ২০২৬",
                )}
              </div>
            </div>
            <div className="sp"></div>
            <span className="chip green">
              <span>{t("Starts 26 Dec", "শুরু ২৬ ডিসেম্বর")}</span>
            </span>
          </div>
          <div className="data-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t("Exam", "পরীক্ষা")}</th>
                  <th>{t("Date", "তারিখ")}</th>
                  <th>{t("Classes", "শ্রেণি")}</th>
                  <th>{t("Subjects", "বিষয়")}</th>
                  <th>
                    <span>{t("Status", "অবস্থা")}</span>
                  </th>
                </tr>
              </thead>
              <tbody id="examScheduleBody">{slots["examScheduleBody"]}</tbody>
            </table>
          </div>
        </section>
        <section className="card g7" style={{ animationDelay: ".3s" }}>
          <div className="card-head">
            <div
              className="card-ic"
              style={{
                background: "var(--blue-soft)",
                color: "var(--blue-ink)",
              }}
            >
              <i className="ph-bold ph-chart-pie"></i>
            </div>
            <div>
              <div className="card-title">
                {t("Result Distribution", "ফলাফল বণ্টন")}
              </div>
              <div className="card-sub">
                {t("Term 1 · Grade bands", "প্রথম টার্ম · গ্রেড অনুযায়ী")}
              </div>
            </div>
          </div>
          <div id="examGradeList">{slots["examGradeList"]}</div>
        </section>
        <section className="card g5" style={{ animationDelay: ".34s" }}>
          <div className="card-head">
            <div
              className="card-ic"
              style={{
                background: "var(--rose-soft)",
                color: "var(--rose-ink)",
              }}
            >
              <i className="ph-bold ph-file-text"></i>
            </div>
            <div>
              <div className="card-title">
                {t("Result Actions", "ফলাফল সংক্রান্ত কাজ")}
              </div>
              <div className="card-sub">
                {t("Publish & download", "প্রকাশ ও ডাউনলোড")}
              </div>
            </div>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "12px",
            }}
          >
            <button className="class-card" style={{ textAlign: "center" }}>
              <div
                className="card-ic"
                style={{
                  background: "var(--green-soft)",
                  color: "var(--green-deep)",
                  margin: "0 auto",
                }}
              >
                <i className="ph-bold ph-upload-simple"></i>
              </div>
              <div className="cc-name">{t("Enter Marks", "নম্বর দিন")}</div>
              <div className="cc-sub">
                {t("Subject-wise entry", "বিষয় অনুযায়ী ইনপুট")}
              </div>
            </button>
            <button className="class-card" style={{ textAlign: "center" }}>
              <div
                className="card-ic"
                style={{
                  background: "var(--violet-soft)",
                  color: "var(--violet-ink)",
                  margin: "0 auto",
                }}
              >
                <i className="ph-bold ph-megaphone-simple"></i>
              </div>
              <div className="cc-name">
                {t("Publish Result", "ফলাফল প্রকাশ")}
              </div>
              <div className="cc-sub">
                {t("Notify guardians", "অভিভাবকদের জানান")}
              </div>
            </button>
            <button className="class-card" style={{ textAlign: "center" }}>
              <div
                className="card-ic"
                style={{
                  background: "var(--blue-soft)",
                  color: "var(--blue-ink)",
                  margin: "0 auto",
                }}
              >
                <i className="ph-bold ph-download-simple"></i>
              </div>
              <div className="cc-name">{t("Mark Sheets", "মার্কশিট")}</div>
              <div className="cc-sub">
                {t("Download PDF", "পিডিএফ ডাউনলোড")}
              </div>
            </button>
            <button className="class-card" style={{ textAlign: "center" }}>
              <div
                className="card-ic"
                style={{
                  background: "var(--amber-soft)",
                  color: "var(--amber-ink)",
                  margin: "0 auto",
                }}
              >
                <i className="ph-bold ph-chart-bar"></i>
              </div>
              <div className="cc-name">
                {t("Result Report", "ফলাফল রিপোর্ট")}
              </div>
              <div className="cc-sub">
                {t("Class & subject analysis", "শ্রেণি ও বিষয় বিশ্লেষণ")}
              </div>
            </button>
          </div>
        </section>
      </div>
    </>
  );
}
