import type { LayoutProps } from "./layout";
export function ClassesView({ t, number, slots }: LayoutProps) {
  return (
    <>
      <div className="bento view" id="viewClasses">
        <section className="card g3" style={{ animationDelay: ".02s" }}>
          <div className="kpi-row">
            <div>
              <div className="big-num">
                <span className="js-num" data-raw="24">
                  {number("24")}
                </span>
              </div>
              <div className="kpi-label">
                {t("Classes & Sections", "শ্রেণি ও শাখা")}
              </div>
            </div>
            <div
              className="card-ic"
              style={{
                background: "var(--rose-soft)",
                color: "var(--rose-ink)",
              }}
            >
              <i className="ph-bold ph-books"></i>
            </div>
          </div>
          <div className="kpi-foot">
            <span className="chip green">
              <span className="js-num" data-raw="5">
                {number("5")}
              </span>{" "}
              <span>{t("classes · 6 to 10", "শ্রেণি · ৬ থেকে ১০")}</span>
            </span>
          </div>
        </section>
        <section className="card g3" style={{ animationDelay: ".06s" }}>
          <div className="kpi-row">
            <div>
              <div className="big-num">
                <span className="js-num" data-raw="1,284">
                  {number("1,284")}
                </span>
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
            <span className="chip blue">
              <span>{t("Avg 53 / section", "গড় ৫৩ / শাখা")}</span>
            </span>
          </div>
        </section>
        <section className="card g3" style={{ animationDelay: ".1s" }}>
          <div className="kpi-row">
            <div>
              <div className="big-num">
                <span className="js-num" data-raw="19">
                  {number("19")}
                </span>
                <span style={{ fontSize: "18px", color: "var(--ink-3)" }}>
                  /
                  <span className="js-num" data-raw="24">
                    {number("24")}
                  </span>
                </span>
              </div>
              <div className="kpi-label">{t("Rooms In Use", "ব্যবহৃত কক্ষ")}</div>
            </div>
            <div
              className="card-ic"
              style={{
                background: "var(--green-soft)",
                color: "var(--green-deep)",
              }}
            >
              <i className="ph-bold ph-door-open"></i>
            </div>
          </div>
          <div className="kpi-foot">
            <span className="chip green">
              <span>{t("Lab 2 & Library free", "ল্যাব ২ ও লাইব্রেরি খালি")}</span>
            </span>
          </div>
        </section>
        <section className="card g3" style={{ animationDelay: ".14s" }}>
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
                background: "var(--violet-soft)",
                color: "var(--violet-ink)",
              }}
            >
              <i className="ph-bold ph-check-circle"></i>
            </div>
          </div>
          <div className="kpi-foot">
            <span className="chip green">
              <span className="js-num" data-raw="+2.4%">
                {number("+2.4%")}
              </span>
            </span>
            <span>{t("this month", "এই মাসে")}</span>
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
              <i className="ph-bold ph-books"></i>
            </div>
            <div>
              <div className="card-title">
                {t("All Classes & Sections", "সব শ্রেণি ও শাখা")}
              </div>
              <div className="card-sub">
                {t(
                  "Tap a class to view students",
                  "শিক্ষার্থী দেখতে শ্রেণিতে ট্যাপ করুন",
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
          <div className="class-cards" id="classesViewCards">
            {slots["classesViewCards"]}
          </div>
        </section>
        <section className="card g8" style={{ animationDelay: ".22s" }}>
          <div className="card-head">
            <div
              className="card-ic"
              style={{
                background: "var(--blue-soft)",
                color: "var(--blue-ink)",
              }}
            >
              <i className="ph-bold ph-users-three"></i>
            </div>
            <div>
              <div className="card-title">
                {t("Section Strength", "শাখা অনুযায়ী শিক্ষার্থী")}
              </div>
              <div className="card-sub">
                {t(
                  "Students per section · Class 6 to 10",
                  "শাখা অনুযায়ী শিক্ষার্থী · ষষ্ঠ থেকে দশম",
                )}
              </div>
            </div>
          </div>
          <div className="data-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t("Class", "শ্রেণি")}</th>
                  <th>{t("Sections", "শাখা")}</th>
                  <th>{t("Boys", "ছেলে")}</th>
                  <th>{t("Girls", "মেয়ে")}</th>
                  <th>{t("Total", "মোট")}</th>
                  <th>{t("Class Teacher", "শ্রেণি শিক্ষক")}</th>
                </tr>
              </thead>
              <tbody id="sectionStrengthBody">
                {slots["sectionStrengthBody"]}
              </tbody>
            </table>
          </div>
        </section>
        <section className="card g4" style={{ animationDelay: ".26s" }}>
          <div className="card-head">
            <div
              className="card-ic"
              style={{
                background: "var(--amber-soft)",
                color: "var(--amber-ink)",
              }}
            >
              <i className="ph-bold ph-door-open"></i>
            </div>
            <div>
              <div className="card-title">
                {t("Room Allocation", "কক্ষ বরাদ্দ")}
              </div>
              <div className="card-sub">
                {t("Today's utilisation", "আজকের ব্যবহার")}
              </div>
            </div>
          </div>
          <div className="mini-stat">
            <span>{t("Classrooms in use", "ব্যবহৃত শ্রেণিকক্ষ")}</span>
            <b>
              <span className="js-num" data-raw="19">
                {number("19")}
              </span>{" "}
              /{" "}
              <span className="js-num" data-raw="24">
                {number("24")}
              </span>
            </b>
          </div>
          <div className="mini-stat">
            <span>{t("Labs in use", "ব্যবহৃত ল্যাব")}</span>
            <b>3 / 4</b>
          </div>
          <div className="mini-stat">
            <span>{t("Free rooms now", "এখন খালি কক্ষ")}</span>
            <b>
              <span className="js-num" data-raw="5">
                {number("5")}
              </span>
            </b>
          </div>
          <div className="mini-stat">
            <span>{t("Next free slot", "পরবর্তী খালি সময়")}</span>
            <b>
              <span>{t("11:40 AM", "সকাল ১১:৪০")}</span>
            </b>
          </div>
          <div style={{ marginTop: "14px" }}>
            <button
              className="btn-primary"
              style={{ width: "100%", justifyContent: "center" }}
            >
              <i className="ph-bold ph-calendar-plus"></i>
              <span>{t("Plan Room Booking", "কক্ষ বুকিং পরিকল্পনা")}</span>
            </button>
          </div>
        </section>
      </div>
    </>
  );
}
