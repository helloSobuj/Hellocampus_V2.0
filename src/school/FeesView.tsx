import { Icon } from "../shared/ui";
import type { LayoutProps } from "./layout";
export function FeesView({ t, number, slots, actions }: LayoutProps) {
  return (
    <>
      <div className="bento view" id="viewFees">
        <section className="card g12 school-ops-card">
          <button
            type="button"
            className="school-quick-action"
            onClick={actions.openDueFees}
          >
            <Icon name="wallet" /> {t("View outstanding fees", "বকেয়া ফি দেখুন")}
          </button>
        </section>
        <section className="card g3" style={{ animationDelay: ".02s" }}>
          <div className="kpi-row">
            <div>
              <div className="big-num">
                ৳
                <span className="js-num" data-raw="8.42">
                  {number("8.42")}
                </span>
                L
              </div>
              <div className="kpi-label">
                {t("Collected (Dec)", "সংগৃহীত (ডিসেম্বর)")}
              </div>
            </div>
            <div
              className="card-ic"
              style={{
                background: "var(--green-soft)",
                color: "var(--green-deep)",
              }}
            >
              <i className="ph-bold ph-wallet"></i>
            </div>
          </div>
          <div className="kpi-foot">
            <span className="chip green">
              <span className="js-num" data-raw="78%">
                {number("78%")}
              </span>
            </span>
            <span>{t("of target", "লক্ষ্যের")}</span>
          </div>
        </section>
        <section className="card g3" style={{ animationDelay: ".06s" }}>
          <div className="kpi-row">
            <div>
              <div className="big-num">
                ৳
                <span className="js-num" data-raw="1.8">
                  {number("1.8")}
                </span>
                L
              </div>
              <div className="kpi-label">{t("Due", "বাকি")}</div>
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
              <span className="js-num" data-raw="142">
                {number("142")}
              </span>{" "}
              <span>{t("students", "শিক্ষার্থী")}</span>
            </span>
          </div>
        </section>
        <section className="card g3" style={{ animationDelay: ".1s" }}>
          <div className="kpi-row">
            <div>
              <div className="big-num">
                ৳
                <span className="js-num" data-raw="0.7">
                  {number("0.7")}
                </span>
                L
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
              <span>{t("By 20 Dec deadline", "২০ ডিসেম্বরের মধ্যে")}</span>
            </span>
          </div>
        </section>
        <section className="card g3" style={{ animationDelay: ".14s" }}>
          <div className="kpi-row">
            <div>
              <div className="big-num">
                ৳
                <span className="js-num" data-raw="10.8">
                  {number("10.8")}
                </span>
                L
              </div>
              <div className="kpi-label">
                {t("Monthly Target", "মাসিক লক্ষ্য")}
              </div>
            </div>
            <div
              className="card-ic"
              style={{
                background: "var(--blue-soft)",
                color: "var(--blue-ink)",
              }}
            >
              <i className="ph-bold ph-target"></i>
            </div>
          </div>
          <div className="kpi-foot">
            <span className="chip blue">
              <span>{t("December 2026", "ডিসেম্বর ২০২৬")}</span>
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
              <i className="ph-bold ph-chart-line-up"></i>
            </div>
            <div>
              <div className="card-title">
                {t("Fee Collection Trend", "ফি সংগ্রহের প্রবণতা")}
              </div>
              <div className="card-sub">
                {t(
                  "Collected vs Due · Jul – Dec 2026 (৳ lakh)",
                  "সংগৃহীত বনাম বাকি · জুলাই – ডিসেম্বর ২০২৬ (লক্ষ টাকা)",
                )}
              </div>
            </div>
            <div className="sp"></div>
            <span className="chip green">
              ৳
              <span className="js-num" data-raw="8.42">
                {number("8.42")}
              </span>
              L
            </span>
          </div>
          <div className="chart-box sm" style={{ height: "208px" }}>
            {slots["feesTrendChart"]}
          </div>
          <div className="legend-row" style={{ marginTop: "12px" }}>
            <span>
              <span className="dot" style={{ background: "#1E7A4F" }}></span>
              <span>{t("Collected", "সংগৃহীত")}</span>
            </span>
            <span>
              <span className="dot" style={{ background: "#E8A33D" }}></span>
              <span>{t("Due", "বাকি")}</span>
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
              <i className="ph-bold ph-wallet"></i>
            </div>
            <div>
              <div className="card-title">
                {t("Collection Mix", "সংগ্রহের ভাগ")}
              </div>
              <div className="card-sub">
                {t("December 2026", "ডিসেম্বর ২০২৬")}
              </div>
            </div>
          </div>
          <div className="donut-wrap" style={{ height: "152px" }}>
            {slots["feesMixChart"]}
            <div className="donut-center">
              <div className="v" style={{ fontSize: "20px" }}>
                ৳
                <span className="js-num" data-raw="8.42">
                  {number("8.42")}
                </span>
                L
              </div>
              <div className="l">{t("collected", "সংগৃহীত")}</div>
            </div>
          </div>
          <div className="fee-rows">
            <div>
              <div className="v" style={{ color: "var(--green)" }}>
                <span className="js-num" data-raw="78%">
                  {number("78%")}
                </span>
              </div>
              <div className="l">{t("Collected", "সংগৃহীত")}</div>
            </div>
            <div>
              <div className="v" style={{ color: "#D99A26" }}>
                <span className="js-num" data-raw="15%">
                  {number("15%")}
                </span>
              </div>
              <div className="l">{t("Due", "বাকি")}</div>
            </div>
            <div>
              <div className="v" style={{ color: "var(--rose)" }}>
                <span className="js-num" data-raw="7%">
                  {number("7%")}
                </span>
              </div>
              <div className="l">{t("Overdue", "মেয়াদোত্তীর্ণ")}</div>
            </div>
          </div>
        </section>
        <section className="card g8" style={{ animationDelay: ".26s" }}>
          <div className="card-head">
            <div
              className="card-ic"
              style={{
                background: "var(--amber-soft)",
                color: "var(--amber-ink)",
              }}
            >
              <i className="ph-bold ph-receipt"></i>
            </div>
            <div>
              <div className="card-title">
                {t("Recent Fee Payments", "সাম্প্রতিক ফি পেমেন্ট")}
              </div>
              <div className="card-sub">
                {t("Today · all methods", "আজ · সব মাধ্যম")}
              </div>
            </div>
            <div className="sp"></div>
            <span className="chip green">
              ৳
              <span className="js-num" data-raw="1,84,500">
                {number("1,84,500")}
              </span>
            </span>
          </div>
          <div id="feesPayList">{slots["feesPayList"]}</div>
        </section>
        <section className="card g4" style={{ animationDelay: ".3s" }}>
          <div className="card-head">
            <div
              className="card-ic"
              style={{
                background: "var(--rose-soft)",
                color: "var(--rose-ink)",
              }}
            >
              <i className="ph-bold ph-warning"></i>
            </div>
            <div>
              <div className="card-title">
                {t("Payment Methods", "পেমেন্ট মাধ্যম")}
              </div>
              <div className="card-sub">
                {t("Share of today's collection", "আজকের সংগ্রহের ভাগ")}
              </div>
            </div>
          </div>
          <div id="feesMethodList">{slots["feesMethodList"]}</div>
        </section>
      </div>
    </>
  );
}
