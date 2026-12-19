import type { LayoutProps } from "./layout";
export function RoutineView({ t, number, slots }: LayoutProps) {
  return (
    <>
      <div className="bento view" id="viewRoutine">
        <section className="card g3" style={{ animationDelay: ".02s" }}>
          <div className="kpi-row">
            <div>
              <div className="big-num">
                <span className="js-num" data-raw="6">
                  {number("6")}
                </span>
              </div>
              <div className="kpi-label">
                {t("Periods Today", "আজকের পিরিয়ড")}
              </div>
            </div>
            <div
              className="card-ic"
              style={{
                background: "var(--green-soft)",
                color: "var(--green-deep)",
              }}
            >
              <i className="ph-bold ph-calendar-blank"></i>
            </div>
          </div>
          <div className="kpi-foot">
            <span className="chip green">
              <span className="live-dot"></span>
              <span>{t("3 running now", "৩টি চলছে")}</span>
            </span>
          </div>
        </section>
        <section className="card g3" style={{ animationDelay: ".06s" }}>
          <div className="kpi-row">
            <div>
              <div className="big-num">
                <span className="js-num" data-raw="19">
                  {number("19")}
                </span>
              </div>
              <div className="kpi-label">
                {t("Classes Running", "চলমান শ্রেণি")}
              </div>
            </div>
            <div
              className="card-ic"
              style={{
                background: "var(--blue-soft)",
                color: "var(--blue-ink)",
              }}
            >
              <i className="ph-bold ph-chalkboard-teacher"></i>
            </div>
          </div>
          <div className="kpi-foot">
            <span className="chip blue">
              <span className="js-num" data-raw="24">
                {number("24")}
              </span>{" "}
              <span>{t("sections total", "মোট শাখা")}</span>
            </span>
          </div>
        </section>
        <section className="card g3" style={{ animationDelay: ".1s" }}>
          <div className="kpi-row">
            <div>
              <div className="big-num">
                <span className="js-num" data-raw="5">
                  {number("5")}
                </span>
              </div>
              <div className="kpi-label">{t("Days / Week", "সপ্তাহে দিন")}</div>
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
              <span>{t("Sun – Thu", "রবি – বৃহস্পতি")}</span>
            </span>
          </div>
        </section>
        <section className="card g3" style={{ animationDelay: ".14s" }}>
          <div className="kpi-row">
            <div>
              <div className="big-num">
                <span className="js-num" data-raw="08:00">
                  {number("08:00")}
                </span>
              </div>
              <div className="kpi-label">{t("School Starts", "স্কুল শুরু")}</div>
            </div>
            <div
              className="card-ic"
              style={{
                background: "var(--amber-soft)",
                color: "var(--amber-ink)",
              }}
            >
              <i className="ph-bold ph-clock"></i>
            </div>
          </div>
          <div className="kpi-foot">
            <span className="chip amber">
              <span>{t("Ends 1:30 PM", "শেষ দুপুর ১:৩০")}</span>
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
              <i className="ph-bold ph-calendar-blank"></i>
            </div>
            <div>
              <div className="card-title">
                {t("Today's Class Routine", "আজকের ক্লাস রুটিন")}
              </div>
              <div className="card-sub">
                <span>{t("Sunday", "রবিবার")}</span> ·{" "}
                <span className="js-num" data-raw="08 Dec">
                  {number("08 Dec")}
                </span>
              </div>
            </div>
            <div className="sp"></div>
            <span className="chip green">
              <span className="live-dot"></span>
              <span>{t("LIVE", "চলছে")}</span>
            </span>
          </div>
          <div id="routineFullList">{slots["routineFullList"]}</div>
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
              <i className="ph-bold ph-clock"></i>
            </div>
            <div>
              <div className="card-title">{t("Now Running", "এখন চলছে")}</div>
              <div className="card-sub">
                {t("Live periods by class", "শ্রেণি অনুযায়ী চলমান পিরিয়ড")}
              </div>
            </div>
          </div>
          <div id="routineNowList">{slots["routineNowList"]}</div>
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
              <i className="ph-bold ph-wall-clock"></i>
            </div>
            <div>
              <div className="card-title">
                {t("Weekly Routine Overview", "সাপ্তাহিক রুটিন সারসংক্ষেপ")}
              </div>
              <div className="card-sub">
                {t(
                  "Periods per subject · this week",
                  "বিষয় অনুযায়ী পিরিয়ড · এই সপ্তাহ",
                )}
              </div>
            </div>
            <div className="sp"></div>
            <span className="chip violet">
              <span>{t("30 periods / week", "সপ্তাহে ৩০ পিরিয়ড")}</span>
            </span>
          </div>
          <div className="data-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t("Subject", "বিষয়")}</th>
                  <th>{t("Mon", "সোম")}</th>
                  <th>{t("Tue", "মঙ্গল")}</th>
                  <th>{t("Wed", "বুধ")}</th>
                  <th>{t("Thu", "বৃহস্পতি")}</th>
                  <th>{t("Sun", "রবি")}</th>
                  <th>
                    <span>{t("Total", "মোট")}</span>
                  </th>
                </tr>
              </thead>
              <tbody id="routineWeekBody">{slots["routineWeekBody"]}</tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  );
}
