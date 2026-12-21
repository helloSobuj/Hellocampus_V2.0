import { demoYear } from "./academic-data";
import type { LayoutProps } from "./layout";
export function StudentsView({
  t,
  session,
  number,
  actions,
  slots,
  fields,
  changeField,
  filters,
  setFilter,
}: LayoutProps) {
  const classes = [...session.classes].sort((a, b) => a.grade - b.grade);
  const sections = [
    ...new Map(
      classes
        .filter(
          ({ grade }) =>
            filters.student === "all" || String(grade) === filters.student,
        )
        .flatMap(({ sections }) =>
          sections.map((section) => [section.code, section] as const),
        ),
    ).values(),
  ];
  const selectClass = (grade: string) => {
    setFilter("student", grade);
    changeField("stuSection", "all");
  };
  return (
    <>
      <div className="bento view" id="viewStudents">
        {session.year === demoYear && (
          <>
            <section className="card s-kpi" style={{ animationDelay: ".02s" }}>
              <div className="kpi-row">
                <div>
                  <div className="big-num js-num" data-raw="1,284">
                    {number("1,284")}
                  </div>
                  <div className="kpi-label">
                    {t("Total Students", "মোট শিক্ষার্থী")}
                  </div>
                </div>
                <div
                  className="card-ic"
                  style={{
                    background: "var(--blue-soft)",
                    color: "var(--blue-ink)",
                  }}
                >
                  <i className="ph-bold ph-users-three"></i>
                </div>
              </div>
              <div className="kpi-foot">
                <span className="chip green">
                  <i className="ph-bold ph-arrow-up-right"></i>
                  <span className="js-num" data-raw="+38">
                    {number("+38")}
                  </span>
                </span>
                <span>{t("new admissions", "নতুন ভর্তি")}</span>
              </div>
            </section>

            <section className="card s-kpi" style={{ animationDelay: ".06s" }}>
              <div className="kpi-row">
                <div>
                  <div className="big-num js-num" data-raw="668">
                    {number("668")}
                  </div>
                  <div className="kpi-label">{t("Boys", "ছেলে শিক্ষার্থী")}</div>
                </div>
                <div
                  className="card-ic"
                  style={{
                    background: "var(--blue-soft)",
                    color: "var(--blue-ink)",
                  }}
                >
                  <i className="ph-bold ph-user"></i>
                </div>
              </div>
              <div className="kpi-foot">
                <span className="chip blue">
                  <span className="js-num" data-raw="52%">
                    {number("52%")}
                  </span>
                </span>
                <span>{t("of all students", "সব শিক্ষার্থীর")}</span>
              </div>
            </section>

            <section className="card s-kpi" style={{ animationDelay: ".1s" }}>
              <div className="kpi-row">
                <div>
                  <div className="big-num js-num" data-raw="616">
                    {number("616")}
                  </div>
                  <div className="kpi-label">{t("Girls", "মেয়ে শিক্ষার্থী")}</div>
                </div>
                <div
                  className="card-ic"
                  style={{
                    background: "var(--amber-soft)",
                    color: "var(--amber-ink)",
                  }}
                >
                  <i className="ph-bold ph-user-circle"></i>
                </div>
              </div>
              <div className="kpi-foot">
                <span className="chip amber">
                  <span className="js-num" data-raw="48%">
                    {number("48%")}
                  </span>
                </span>
                <span>{t("of all students", "সব শিক্ষার্থীর")}</span>
              </div>
            </section>

            <section className="card s-kpi" style={{ animationDelay: ".14s" }}>
              <div className="kpi-row">
                <div>
                  <div className="big-num">
                    <span className="js-num" data-raw="94.2">
                      {number("94.2")}
                    </span>
                    %
                  </div>
                  <div className="kpi-label">
                    {t("Avg Attendance", "গড় উপস্থিতি")}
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
                  <span className="js-num" data-raw="+2.4%">
                    {number("+2.4%")}
                  </span>
                </span>
                <span>{t("vs last month", "গত মাসের তুলনায়")}</span>
              </div>
            </section>

            <section
              className="card s-enroll"
              style={{ animationDelay: ".18s" }}
            >
              <div className="card-head">
                <div
                  className="card-ic"
                  style={{
                    background: "var(--blue-soft)",
                    color: "var(--blue-ink)",
                  }}
                >
                  <i className="ph-bold ph-chart-bar"></i>
                </div>
                <div>
                  <div className="card-title">
                    {t("Enrollment by Class", "শ্রেণি অনুযায়ী ভর্তি")}
                  </div>
                  <div className="card-sub">
                    {t(
                      "Boys vs Girls · Class 6 to 10",
                      "ছেলে বনাম মেয়ে · ষষ্ঠ থেকে দশম",
                    )}
                  </div>
                </div>
                <div className="sp"></div>
                <span className="chip blue">
                  <span className="js-num" data-raw="1,284">
                    {number("1,284")}
                  </span>{" "}
                  <span>{t("students", "শিক্ষার্থী")}</span>
                </span>
              </div>
              <div className="chart-box sm" style={{ height: "196px" }}>
                {slots["enrollChart"]}
              </div>
              <div className="legend-row" style={{ marginTop: "12px" }}>
                <span>
                  <span
                    className="dot"
                    style={{ background: "#2B6CB0" }}
                  ></span>
                  <span>{t("Boys", "ছেলে")}</span>
                </span>
                <span>
                  <span
                    className="dot"
                    style={{ background: "#E8A33D" }}
                  ></span>
                  <span>{t("Girls", "মেয়ে")}</span>
                </span>
              </div>
            </section>

            <section
              className="card s-level"
              style={{ animationDelay: ".22s" }}
            >
              <div className="card-head">
                <div
                  className="card-ic"
                  style={{
                    background: "var(--amber-soft)",
                    color: "var(--amber-ink)",
                  }}
                >
                  <i className="ph-bold ph-clock"></i>
                </div>
                <div>
                  <div className="card-title">
                    {t("By Shift", "শিফট অনুযায়ী")}
                  </div>
                  <div className="card-sub">
                    {t("Session 2026", "সেশন ২০২৬")}
                  </div>
                </div>
              </div>
              <div className="donut-wrap" style={{ height: "152px" }}>
                {slots["levelChart"]}
                <div className="donut-center">
                  <div className="v" style={{ fontSize: "20px" }}>
                    <span className="js-num" data-raw="1,284">
                      {number("1,284")}
                    </span>
                  </div>
                  <div className="l">{t("students", "শিক্ষার্থী")}</div>
                </div>
              </div>
              <div
                className="fee-rows"
                style={{ gridTemplateColumns: "1fr 1fr" }}
              >
                <div>
                  <div className="v" style={{ color: "var(--green)" }}>
                    <span className="js-num" data-raw="742">
                      {number("742")}
                    </span>
                  </div>
                  <div className="l">{t("Morning · 58%", "সকাল · ৫৮%")}</div>
                </div>
                <div>
                  <div className="v" style={{ color: "#D99A26" }}>
                    <span className="js-num" data-raw="542">
                      {number("542")}
                    </span>
                  </div>
                  <div className="l">{t("Day · 42%", "দিবস · ৪২%")}</div>
                </div>
              </div>
            </section>

            <section
              className="card s-classes"
              style={{ animationDelay: ".26s" }}
            >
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
                    {t("Classes & Sections", "শ্রেণি ও শাখা")}
                  </div>
                  <div className="card-sub">
                    {t(
                      "Tap a class to filter the directory",
                      "ডিরেক্টরি ফিল্টার করতে শ্রেণিতে ট্যাপ করুন",
                    )}
                  </div>
                </div>
                <div className="sp"></div>
                <span className="chip green">
                  <span className="js-num" data-raw="24">
                    {number("24")}
                  </span>{" "}
                  <span>{t("sections", "শাখা")}</span>
                </span>
              </div>
              <div className="class-cards" id="classCards">
                {slots["classCards"]}
              </div>
            </section>
          </>
        )}
        <section
          className={
            "card s-directory" +
            (session.year !== demoYear ? " school-students-full" : "")
          }
          id="sec-stu-directory"
          style={{ animationDelay: ".3s" }}
        >
          <div className="card-head">
            <div
              className="card-ic"
              style={{
                background: "var(--violet-soft)",
                color: "var(--violet-ink)",
              }}
            >
              <i className="ph-bold ph-identification-card"></i>
            </div>
            <div>
              <div className="card-title">
                {t("Student Directory", "শিক্ষার্থী ডিরেক্টরি")}
              </div>
              <div className="card-sub">
                <span id="stuCount" role="status">
                  {slots["stuCount"]}
                </span>
                {" · "}
                {t("Academic year", "শিক্ষাবর্ষ")} {number(session.year)}
              </div>
            </div>
          </div>
          <div className="school-directory-controls">
            <div className="stu-search">
              <i className="ph ph-magnifying-glass"></i>
              <input
                id="stuSearch"
                type="search"
                aria-label={t("Search name or roll", "নাম বা রোল খুঁজুন")}
                value={fields["stuSearch"]}
                onChange={(event) =>
                  changeField("stuSearch", event.target.value)
                }
                placeholder={t("Search name or roll...", "নাম বা রোল খুঁজুন...")}
              />
            </div>
            <select
              className="input school-section-select"
              aria-label={t("Filter by section", "শাখা দিয়ে ফিল্টার করুন")}
              value={fields.stuSection}
              onChange={(event) =>
                changeField("stuSection", event.target.value)
              }
            >
              <option value="all">{t("All sections", "সব শাখা")}</option>
              {sections.map((section) => (
                <option key={section.code} value={section.code}>
                  {t(section.name, section.bn)}
                </option>
              ))}
            </select>
            <button
              className="btn-primary"
              id="addStudentBtn"
              aria-label={t("Add Student", "শিক্ষার্থী যোগ করুন")}
              onClick={actions["addStudentBtn"]}
            >
              <i className="ph-bold ph-plus"></i>
              <span className="bt">{t("Add Student", "শিক্ষার্থী যোগ করুন")}</span>
            </button>
          </div>
          <div className="chip-row" id="stuChips">
            <button
              data-filter="all"
              aria-pressed={filters.student === "all"}
              className={
                "filter-chip" + (filters.student === "all" ? " on" : "")
              }
              onClick={() => selectClass("all")}
            >
              {t("All Classes", "সব শ্রেণি")}
            </button>
            {classes.map((group) => (
              <button
                key={group.grade}
                type="button"
                data-filter={group.grade}
                aria-pressed={filters.student === String(group.grade)}
                className={
                  "filter-chip" +
                  (filters.student === String(group.grade) ? " on" : "")
                }
                onClick={() => selectClass(String(group.grade))}
              >
                {t(group.name, group.bn)}
              </button>
            ))}
          </div>
          <div id="stuList">{slots["stuList"]}</div>
        </section>

        {session.year === demoYear && (
          <section className="card s-side" style={{ animationDelay: ".34s" }}>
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
                  {t("By attendance · this term", "উপস্থিতি অনুযায়ী · এই টার্ম")}
                </div>
              </div>
            </div>
            <div id="topList">{slots["topList"]}</div>
            <div className="side-subhead" style={{ marginTop: "16px" }}>
              <i
                className="ph-bold ph-cake"
                style={{ color: "var(--rose)" }}
              ></i>{" "}
              <span>{t("Birthdays this week", "এই সপ্তাহের জন্মদিন")}</span>
            </div>
            <div id="bdayList">{slots["bdayList"]}</div>
          </section>
        )}
      </div>
    </>
  );
}
