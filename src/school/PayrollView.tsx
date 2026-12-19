import type { LayoutProps } from "./layout";
export function PayrollView({ t, number, slots }: LayoutProps) {
  return (
    <>
      <div className="bento view" id="viewPayroll">
        <section className="card g3" style={{ animationDelay: ".02s" }}>
          <div className="kpi-row">
            <div>
              <div className="big-num">
                ৳
                <span className="js-num" data-raw="18.6">
                  {number("18.6")}
                </span>
                L
              </div>
              <div className="kpi-label">
                {t("Monthly Payroll", "মাসিক বেতন")}
              </div>
            </div>
            <div
              className="card-ic"
              style={{
                background: "var(--green-soft)",
                color: "var(--green-deep)",
              }}
            >
              <i className="ph-bold ph-coins"></i>
            </div>
          </div>
          <div className="kpi-foot">
            <span className="chip green">
              <span>{t("December 2026", "ডিসেম্বর ২০২৬")}</span>
            </span>
          </div>
        </section>
        <section className="card g3" style={{ animationDelay: ".06s" }}>
          <div className="kpi-row">
            <div>
              <div className="big-num">
                <span className="js-num" data-raw="68">
                  {number("68")}
                </span>
              </div>
              <div className="kpi-label">
                {t("Staff on Payroll", "বেতনভুক্ত কর্মী")}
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
              <span className="js-num" data-raw="58">
                {number("58")}
              </span>{" "}
              <span>{t("permanent", "স্থায়ী")}</span>
            </span>
          </div>
        </section>
        <section className="card g3" style={{ animationDelay: ".1s" }}>
          <div className="kpi-row">
            <div>
              <div className="big-num">
                ৳
                <span className="js-num" data-raw="4.2">
                  {number("4.2")}
                </span>
                L
              </div>
              <div className="kpi-label">{t("Disbursed", "বিতরণকৃত")}</div>
            </div>
            <div
              className="card-ic"
              style={{
                background: "var(--violet-soft)",
                color: "var(--violet-ink)",
              }}
            >
              <i className="ph-bold ph-bank"></i>
            </div>
          </div>
          <div className="kpi-foot">
            <span className="chip violet">
              <span className="js-num" data-raw="23%">
                {number("23%")}
              </span>{" "}
              <span>{t("processed", "প্রক্রিয়াকৃত")}</span>
            </span>
          </div>
        </section>
        <section className="card g3" style={{ animationDelay: ".14s" }}>
          <div className="kpi-row">
            <div>
              <div className="big-num">
                ৳
                <span className="js-num" data-raw="14.4">
                  {number("14.4")}
                </span>
                L
              </div>
              <div className="kpi-label">{t("Pending", "বাকি")}</div>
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
              <span>{t("Due 28 Dec", "২৮ ডিসেম্বর দিতে হবে")}</span>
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
              <i className="ph-bold ph-users-three"></i>
            </div>
            <div>
              <div className="card-title">
                {t("Staff Salary Register", "কর্মীদের বেতন রেজিস্টার")}
              </div>
              <div className="card-sub">
                {t("December 2026 · net payable", "ডিসেম্বর ২০২৬ · নিট দেয়")}
              </div>
            </div>
            <div className="sp"></div>
            <span className="chip green">
              ৳
              <span className="js-num" data-raw="18.6">
                {number("18.6")}
              </span>
              L
            </span>
          </div>
          <div className="data-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t("Teacher", "শিক্ষক")}</th>
                  <th>{t("Department", "বিভাগ")}</th>
                  <th>{t("Gross", "মোট বেতন")}</th>
                  <th>{t("Deduction", "কর্তন")}</th>
                  <th>
                    <span>{t("Net Pay", "নিট বেতন")}</span>
                  </th>
                  <th>
                    <span>{t("Status", "অবস্থা")}</span>
                  </th>
                </tr>
              </thead>
              <tbody id="payrollBody">{slots["payrollBody"]}</tbody>
            </table>
          </div>
        </section>
        <section className="card g4" style={{ animationDelay: ".22s" }}>
          <div className="card-head">
            <div
              className="card-ic"
              style={{
                background: "var(--violet-soft)",
                color: "var(--violet-ink)",
              }}
            >
              <i className="ph-bold ph-chart-pie"></i>
            </div>
            <div>
              <div className="card-title">
                {t("Payroll by Department", "বিভাগ অনুযায়ী বেতন")}
              </div>
              <div className="card-sub">
                {t("Share of monthly total", "মাসিক মোটের ভাগ")}
              </div>
            </div>
          </div>
          <div id="payrollDeptList">{slots["payrollDeptList"]}</div>
        </section>
      </div>
    </>
  );
}
