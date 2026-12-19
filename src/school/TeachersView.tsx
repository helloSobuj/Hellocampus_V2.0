import type { LayoutProps } from "./layout";
export function TeachersView({
  t,
  number,
  actions,
  slots,
  visible,
  fields,
  changeField,
  filters,
  setFilter,
}: LayoutProps) {
  return (
    <>
      <div className="bento view" id="viewTeachers">
        <section className="card t-kpi" style={{ animationDelay: ".02s" }}>
          <div className="kpi-row">
            <div>
              <div className="big-num" id="teaKpiTotal">
                {slots["teaKpiTotal"]}
              </div>
              <div className="kpi-label">
                {t("Total Teachers", "মোট শিক্ষক")}
              </div>
            </div>
            <div
              className="card-ic"
              style={{
                background: "var(--violet-soft)",
                color: "var(--violet-ink)",
              }}
            >
              <i className="ph-bold ph-chalkboard-teacher"></i>
            </div>
          </div>
          <div className="kpi-foot">
            <span className="chip violet">
              <i className="ph-bold ph-arrow-up-right"></i>
              <span id="teaKpiRatio">{slots["teaKpiRatio"]}</span>
            </span>
            <span>{t("student-teacher ratio", "শিক্ষার্থী-শিক্ষক অনুপাত")}</span>
          </div>
        </section>

        <section className="card t-kpi" style={{ animationDelay: ".06s" }}>
          <div className="kpi-row">
            <div>
              <div className="big-num" id="teaKpiMale">
                {slots["teaKpiMale"]}
              </div>
              <div className="kpi-label">{t("Male Teachers", "পুরুষ শিক্ষক")}</div>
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
              <span id="teaKpiMalePct">{slots["teaKpiMalePct"]}</span>
            </span>
            <span>{t("of all teachers", "সব শিক্ষকের")}</span>
          </div>
        </section>

        <section className="card t-kpi" style={{ animationDelay: ".1s" }}>
          <div className="kpi-row">
            <div>
              <div className="big-num" id="teaKpiFemale">
                {number("23")}
              </div>
              <div className="kpi-label">
                {t("Female Teachers", "মহিলা শিক্ষক")}
              </div>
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
              <span id="teaKpiFemalePct">{slots["teaKpiFemalePct"]}</span>
            </span>
            <span>{t("of all teachers", "সব শিক্ষকের")}</span>
          </div>
        </section>

        <section className="card t-kpi" style={{ animationDelay: ".14s" }}>
          <div className="kpi-row">
            <div>
              <div className="big-num">
                <span id="teaKpiDuty">{slots["teaKpiDuty"]}</span>
                <span style={{ fontSize: "18px", color: "var(--ink-3)" }}>
                  /<span id="teaKpiDutyTotal">{slots.teaKpiTotal}</span>
                </span>
              </div>
              <div className="kpi-label">
                {t("On Duty Today", "আজ কর্তব্যরত")}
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
            <span className="chip amber">
              <i className="ph-bold ph-clock"></i>
              <span id="teaKpiLeave">{number("6")}</span>{" "}
              <span>{t("on leave", "ছুটিতে")}</span>
            </span>
          </div>
        </section>

        <section className="card t-subject" style={{ animationDelay: ".18s" }}>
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
                {t("Teachers by Subject", "বিষয় অনুযায়ী শিক্ষক")}
              </div>
              <div className="card-sub">
                {t(
                  "Staffing strength · Session 2026",
                  "শিক্ষক সংখ্যা · সেশন ২০২৬",
                )}
              </div>
            </div>
            <div className="sp"></div>
            <span className="chip violet">
              <span id="teaSubjChip">{number("68")}</span>{" "}
              <span>{t("teachers", "শিক্ষক")}</span>
            </span>
          </div>
          <div className="chart-box sm" style={{ height: "232px" }}>
            {slots["subjectChart"]}
          </div>
        </section>

        <section className="card t-type" style={{ animationDelay: ".22s" }}>
          <div className="card-head">
            <div
              className="card-ic"
              style={{
                background: "var(--amber-soft)",
                color: "var(--amber-ink)",
              }}
            >
              <i className="ph-bold ph-identification-badge"></i>
            </div>
            <div>
              <div className="card-title">{t("Staff Type", "কর্মীর ধরন")}</div>
              <div className="card-sub">{t("Session 2026", "সেশন ২০২৬")}</div>
            </div>
          </div>
          <div className="donut-wrap" style={{ height: "152px" }}>
            {slots["typeChart"]}
            <div className="donut-center">
              <div className="v" style={{ fontSize: "20px" }} id="teaTypeTotal">
                {slots.teaKpiTotal}
              </div>
              <div className="l">{t("teachers", "শিক্ষক")}</div>
            </div>
          </div>
          <div className="fee-rows">
            <div>
              <div className="v" style={{ color: "var(--green)" }}>
                <span id="teaTypePerm">{slots.teaTypePerm}</span>
              </div>
              <div className="l">{t("Permanent", "স্থায়ী")}</div>
            </div>
            <div>
              <div className="v" style={{ color: "#D99A26" }}>
                <span id="teaTypeContr">{number("7")}</span>
              </div>
              <div className="l">{t("Contract", "চুক্তিভিত্তিক")}</div>
            </div>
            <div>
              <div className="v" style={{ color: "var(--blue)" }}>
                <span id="teaTypePart">{number("3")}</span>
              </div>
              <div className="l">{t("Part-time", "খণ্ডকালীন")}</div>
            </div>
          </div>
        </section>

        <section className="card t-depts" style={{ animationDelay: ".26s" }}>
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
              <div className="card-title">{t("Departments", "বিভাগসমূহ")}</div>
              <div className="card-sub">
                {t(
                  "Tap a department to filter the directory",
                  "ডিরেক্টরি ফিল্টার করতে বিভাগে ট্যাপ করুন",
                )}
              </div>
            </div>
            <div className="sp"></div>
            <span className="chip green">
              <span id="teaDeptChip">{number("4")}</span>{" "}
              <span>{t("departments", "বিভাগ")}</span>
            </span>
          </div>
          <div className="dept-cards" id="deptCards">
            {slots["deptCards"]}
          </div>
        </section>

        <section
          className="card t-directory"
          id="sec-tea-directory"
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
                {t("Teacher Directory", "শিক্ষক ডিরেক্টরি")}
              </div>
              <div className="card-sub">
                <span id="teaCount">{slots["teaCount"]}</span>
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: "10px", marginBottom: "12px" }}>
            <div className="stu-search">
              <i className="ph ph-magnifying-glass"></i>
              <input
                id="teaSearch"
                type="text"
                value={fields["teaSearch"]}
                onChange={(event) =>
                  changeField("teaSearch", event.target.value)
                }
                placeholder={t(
                  "Search name or subject...",
                  "নাম বা বিষয় খুঁজুন...",
                )}
              />
            </div>
            <button
              className="btn-primary"
              id="addTeacherBtn"
              onClick={actions["addTeacherBtn"]}
            >
              <i className="ph-bold ph-plus"></i>
              <span className="bt">{t("Add Teacher", "শিক্ষক যোগ করুন")}</span>
            </button>
          </div>
          <div className="chip-row" id="teaChips">
            <button
              data-filter="all"
              className={
                "filter-chip" + (filters.teacher === "all" ? " on" : "")
              }
              onClick={() => setFilter("teacher", "all")}
            >
              {t("All Departments", "সব বিভাগ")}
            </button>
            <button
              data-filter="lang"
              className={
                "filter-chip" + (filters.teacher === "lang" ? " on" : "")
              }
              onClick={() => setFilter("teacher", "lang")}
            >
              {t("Languages", "ভাষা")}
            </button>
            <button
              data-filter="ms"
              className={
                "filter-chip" + (filters.teacher === "ms" ? " on" : "")
              }
              onClick={() => setFilter("teacher", "ms")}
            >
              {t("Math & Science", "গণিত ও বিজ্ঞান")}
            </button>
            <button
              data-filter="hum"
              className={
                "filter-chip" + (filters.teacher === "hum" ? " on" : "")
              }
              onClick={() => setFilter("teacher", "hum")}
            >
              {t("Humanities", "মানবিক")}
            </button>
            <button
              data-filter="ictp"
              className={
                "filter-chip" + (filters.teacher === "ictp" ? " on" : "")
              }
              onClick={() => setFilter("teacher", "ictp")}
            >
              {t("ICT & Physical", "আইসিটি ও শারীরিক")}
            </button>
          </div>
          <div id="teaList">{slots["teaList"]}</div>
          <div id="teaEmpty" hidden={!visible["teaEmpty"]}>
            <i
              className="ph ph-magnifying-glass"
              style={{
                fontSize: "34px",
                display: "block",
                marginBottom: "8px",
              }}
            ></i>
            <span>
              {t(
                "No teacher found. Try another search.",
                "কোনো শিক্ষক পাওয়া যায়নি। অন্য কিছু খুঁজুন।",
              )}
            </span>
          </div>
        </section>

        <section className="card t-side" style={{ animationDelay: ".34s" }}>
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
                {t("On Leave Today", "আজ ছুটিতে")}
              </div>
              <div className="card-sub">
                <span id="leaveCount">{number("6")}</span>{" "}
                <span>{t("teachers away", "শিক্ষক অনুপস্থিত")}</span>
              </div>
            </div>
          </div>
          <div id="leaveList">{slots["leaveList"]}</div>
          <div className="side-subhead" style={{ marginTop: "16px" }}>
            <i
              className="ph-bold ph-chalkboard-teacher"
              style={{ color: "var(--violet)" }}
            ></i>{" "}
            <span>{t("Class Teachers", "শ্রেণি শিক্ষক")}</span>
          </div>
          <div id="classTeaList">{slots["classTeaList"]}</div>
        </section>
      </div>
    </>
  );
}
