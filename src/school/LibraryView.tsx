import type { LayoutProps } from "./layout";
export function LibraryView({ t, number, slots }: LayoutProps) {
  return (
    <>
      <div className="bento view" id="viewLibrary">
        <section className="card g3" style={{ animationDelay: ".02s" }}>
          <div className="kpi-row">
            <div>
              <div className="big-num">
                <span className="js-num" data-raw="4,280">
                  {number("4,280")}
                </span>
              </div>
              <div className="kpi-label">{t("Total Books", "মোট বই")}</div>
            </div>
            <div
              className="card-ic"
              style={{
                background: "var(--green-soft)",
                color: "var(--green-deep)",
              }}
            >
              <i className="ph-bold ph-book-open"></i>
            </div>
          </div>
          <div className="kpi-foot">
            <span className="chip green">
              <span className="js-num" data-raw="312">
                {number("312")}
              </span>{" "}
              <span>{t("new this year", "এ বছর নতুন")}</span>
            </span>
          </div>
        </section>
        <section className="card g3" style={{ animationDelay: ".06s" }}>
          <div className="kpi-row">
            <div>
              <div className="big-num">
                <span className="js-num" data-raw="186">
                  {number("186")}
                </span>
              </div>
              <div className="kpi-label">{t("Issued Today", "আজ ইস্যু")}</div>
            </div>
            <div
              className="card-ic"
              style={{
                background: "var(--blue-soft)",
                color: "var(--blue-ink)",
              }}
            >
              <i className="ph-bold ph-bookmark-simple"></i>
            </div>
          </div>
          <div className="kpi-foot">
            <span className="chip blue">
              <span>{t("42 due this week", "এ সপ্তাহে ৪২টির মেয়াদ")}</span>
            </span>
          </div>
        </section>
        <section className="card g3" style={{ animationDelay: ".1s" }}>
          <div className="kpi-row">
            <div>
              <div className="big-num">
                <span className="js-num" data-raw="3,964">
                  {number("3,964")}
                </span>
              </div>
              <div className="kpi-label">{t("Available", "উপলব্ধ")}</div>
            </div>
            <div
              className="card-ic"
              style={{
                background: "var(--amber-soft)",
                color: "var(--amber-ink)",
              }}
            >
              <i className="ph-bold ph-stack"></i>
            </div>
          </div>
          <div className="kpi-foot">
            <span className="chip amber">
              <span className="js-num" data-raw="92%">
                {number("92%")}
              </span>{" "}
              <span>{t("on shelf", "শেলফে আছে")}</span>
            </span>
          </div>
        </section>
        <section className="card g3" style={{ animationDelay: ".14s" }}>
          <div className="kpi-row">
            <div>
              <div className="big-num">
                <span className="js-num" data-raw="23">
                  {number("23")}
                </span>
              </div>
              <div className="kpi-label">{t("Overdue", "মেয়াদোত্তীর্ণ")}</div>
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
              <span>{t("Send reminders", "স্মরণপত্র পাঠান")}</span>
            </span>
          </div>
        </section>
        <section className="card g8" style={{ animationDelay: ".18s" }}>
          <div className="card-head">
            <div
              className="card-ic"
              style={{
                background: "var(--green-soft)",
                color: "var(--green-deep)",
              }}
            >
              <i className="ph-bold ph-books"></i>
            </div>
            <div>
              <div className="card-title">
                {t("Book Collection", "বই সংগ্রহ")}
              </div>
              <div className="card-sub">
                {t(
                  "By category · tap to filter recent issues",
                  "বিভাগ অনুযায়ী · সাম্প্রতিক ইস্যু ফিল্টার করুন",
                )}
              </div>
            </div>
            <div className="sp"></div>
            <span className="chip green">
              <span className="js-num" data-raw="8">
                {number("8")}
              </span>{" "}
              <span>{t("categories", "বিভাগ")}</span>
            </span>
          </div>
          <div className="book-grid" id="bookCards">
            {slots["bookCards"]}
          </div>
        </section>
        <section className="card g4" style={{ animationDelay: ".22s" }}>
          <div className="card-head">
            <div
              className="card-ic"
              style={{
                background: "var(--blue-soft)",
                color: "var(--blue-ink)",
              }}
            >
              <i className="ph-bold ph-bookmark-simple"></i>
            </div>
            <div>
              <div className="card-title">
                {t("Recent Issues", "সাম্প্রতিক ইস্যু")}
              </div>
              <div className="card-sub">
                {t("Today · last 5 issues", "আজ · শেষ ৫টি ইস্যু")}
              </div>
            </div>
          </div>
          <div id="bookIssueList">{slots["bookIssueList"]}</div>
        </section>
        <section className="card g12" style={{ animationDelay: ".26s" }}>
          <div className="card-head">
            <div
              className="card-ic"
              style={{
                background: "var(--violet-soft)",
                color: "var(--violet-ink)",
              }}
            >
              <i className="ph-bold ph-list"></i>
            </div>
            <div>
              <div className="card-title">
                {t("Popular Books This Month", "এ মাসের জনপ্রিয় বই")}
              </div>
              <div className="card-sub">
                {t("Most issued titles", "সর্বাধিক ইস্যুকৃত বই")}
              </div>
            </div>
          </div>
          <div className="data-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t("Book", "বই")}</th>
                  <th>{t("Author", "লেখক")}</th>
                  <th>{t("Category", "বিভাগ")}</th>
                  <th>{t("Copies", "কপি")}</th>
                  <th>
                    <span>{t("Issued", "ইস্যু")}</span>
                  </th>
                </tr>
              </thead>
              <tbody id="popularBooksBody">{slots["popularBooksBody"]}</tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  );
}
