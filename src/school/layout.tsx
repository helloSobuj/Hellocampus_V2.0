import type { AcademicSession } from "./academic-data";
import type { CSSProperties, ReactNode } from "react";
import { schoolTabs } from "./detail-records";
import { Icon } from "../shared/ui";
import { brandForeground, type SchoolIdentity } from "./SchoolOverview";
export type LayoutProps = {
  school: SchoolIdentity;
  session: AcademicSession;
  t: (english: string, bangla: string) => string;
  number: (value: string | number) => string;
  actions: Record<string, () => void>;
  navigate: (key: string) => void;
  active: string;
  slots: Record<string, ReactNode>;
  visible: Record<string, boolean>;
  fields: Record<string, string>;
  changeField: (name: string, value: string) => void;
  filters: { student: string; teacher: string };
  setFilter: (group: "student" | "teacher", value: string) => void;
  period: "week" | "month";
  bangla: boolean;
  notifying: boolean;
  unread: boolean;
  children?: ReactNode;
};
export function SchoolLayout({
  school,
  session,
  t,
  number,
  actions,
  navigate,
  active,
  slots,
  fields,
  changeField,
  bangla,
  notifying,
  unread,
  children,
}: LayoutProps) {
  const brand = school.brandColor
    ? ({
        "--school-brand": school.brandColor,
        "--school-brand-ink": brandForeground(school.brandColor),
      } as CSSProperties)
    : undefined;
  return (
    <>
      <div className="app school-workspace" style={brand}>
        <aside className="sidebar" id="sidebar" aria-label="Sidebar navigation">
          <div className="side-head">
            <div className="logo-mark">
              {school.logo ? (
                <img src={school.logo} alt="" />
              ) : (
                <i className="ph-bold ph-graduation-cap" aria-hidden />
              )}
            </div>
            <div>
              <div className="logo-name" title={school.name}>
                {school.name}
              </div>
              <div className="logo-sub">{t("School Admin", "স্কুল অ্যাডমিন")}</div>
            </div>
          </div>

          <nav className="side-scroll">
            <div className="nav-group-label">{t("Main", "মূল")}</div>
            <button
              data-nav="dashboard"
              aria-current={active === "dashboard" ? "page" : undefined}
              className={"nav-item" + (active === "dashboard" ? " active" : "")}
              onClick={() => navigate("dashboard")}
            >
              <i className="ph ph-squares-four"></i>
              <span className="lbl">{t("Dashboard", "ড্যাশবোর্ড")}</span>
            </button>
            <button
              data-nav="students"
              aria-current={active === "students" ? "page" : undefined}
              className={"nav-item" + (active === "students" ? " active" : "")}
              onClick={() => navigate("students")}
            >
              <i className="ph ph-users-three"></i>
              <span className="lbl">{t("Students", "শিক্ষার্থী")}</span>
              <span className="nav-badge js-num" data-raw="1,284">
                {number("1,284")}
              </span>
            </button>
            <button
              data-nav="teachers"
              aria-current={active === "teachers" ? "page" : undefined}
              className={"nav-item" + (active === "teachers" ? " active" : "")}
              onClick={() => navigate("teachers")}
            >
              <i className="ph ph-chalkboard-teacher"></i>
              <span className="lbl">{t("Teachers", "শিক্ষক")}</span>
            </button>
            <button
              data-nav="attendance"
              aria-current={active === "attendance" ? "page" : undefined}
              className={
                "nav-item" + (active === "attendance" ? " active" : "")
              }
              onClick={() => navigate("attendance")}
            >
              <i className="ph ph-check-circle"></i>
              <span className="lbl">{t("Attendance", "উপস্থিতি")}</span>
              <span className="nav-badge amber">94%</span>
            </button>

            {(["admissions", "notices"] as const).map((tab) => {
              const [en, bn, icon] = schoolTabs[tab];
              return (
                <button
                  key={tab}
                  data-nav={tab}
                  type="button"
                  aria-current={active === tab ? "page" : undefined}
                  className={"nav-item" + (active === tab ? " active" : "")}
                  onClick={() => navigate(tab)}
                >
                  <Icon name={icon} />
                  <span className="lbl">{t(en, bn)}</span>
                </button>
              );
            })}

            <div className="nav-group-label">{t("Academic", "একাডেমিক")}</div>
            <button
              data-nav="classes"
              aria-current={active === "classes" ? "page" : undefined}
              className={"nav-item" + (active === "classes" ? " active" : "")}
              onClick={() => navigate("classes")}
            >
              <i className="ph ph-books"></i>
              <span className="lbl">
                {t("Classes & Sections", "শ্রেণি ও শাখা")}
              </span>
            </button>
            <button
              data-nav="exams"
              aria-current={active === "exams" ? "page" : undefined}
              className={"nav-item" + (active === "exams" ? " active" : "")}
              onClick={() => navigate("exams")}
            >
              <i className="ph ph-exam"></i>
              <span className="lbl">
                {t("Exams & Results", "পরীক্ষা ও ফলাফল")}
              </span>
            </button>
            <button
              data-nav="routine"
              aria-current={active === "routine" ? "page" : undefined}
              className={"nav-item" + (active === "routine" ? " active" : "")}
              onClick={() => navigate("routine")}
            >
              <i className="ph ph-calendar-blank"></i>
              <span className="lbl">{t("Class Routine", "ক্লাস রুটিন")}</span>
            </button>
            <button
              data-nav="library"
              aria-current={active === "library" ? "page" : undefined}
              className={"nav-item" + (active === "library" ? " active" : "")}
              onClick={() => navigate("library")}
            >
              <i className="ph ph-book-open"></i>
              <span className="lbl">{t("Library", "লাইব্রেরি")}</span>
            </button>

            <div className="nav-group-label">{t("Finance", "অর্থ")}</div>
            <button
              data-nav="fees"
              aria-current={active === "fees" ? "page" : undefined}
              className={"nav-item" + (active === "fees" ? " active" : "")}
              onClick={() => navigate("fees")}
            >
              <i className="ph ph-wallet"></i>
              <span className="lbl">{t("Fees & Payments", "ফি ও পেমেন্ট")}</span>
            </button>
            <button
              data-nav="payroll"
              aria-current={active === "payroll" ? "page" : undefined}
              className={"nav-item" + (active === "payroll" ? " active" : "")}
              onClick={() => navigate("payroll")}
            >
              <i className="ph ph-coins"></i>
              <span className="lbl">{t("Teacher Payroll", "শিক্ষক বেতন")}</span>
            </button>
            <button
              data-nav="reports"
              aria-current={active === "reports" ? "page" : undefined}
              className={"nav-item" + (active === "reports" ? " active" : "")}
              onClick={() => navigate("reports")}
            >
              <i className="ph ph-chart-bar"></i>
              <span className="lbl">{t("Reports", "রিপোর্ট")}</span>
            </button>

            <div className="nav-group-label">{t("System", "সিস্টেম")}</div>
            <button
              data-nav="settings"
              aria-current={active === "settings" ? "page" : undefined}
              className={"nav-item" + (active === "settings" ? " active" : "")}
              onClick={() => navigate("settings")}
            >
              <i className="ph ph-gear-six"></i>
              <span className="lbl">{t("Settings", "সেটিংস")}</span>
            </button>
            <button
              data-nav="support"
              aria-current={active === "support" ? "page" : undefined}
              className={"nav-item" + (active === "support" ? " active" : "")}
              onClick={() => navigate("support")}
            >
              <i className="ph ph-lifebuoy"></i>
              <span className="lbl">{t("Support", "সাপোর্ট")}</span>
            </button>

            <div className="side-session">
              <div className="t">
                <i
                  className="ph-bold ph-trophy"
                  style={{ color: "var(--amber)" }}
                ></i>
                <span>{t("SSC Batch 2026", "এসএসসি ব্যাচ ২০২৬")}</span>
              </div>
              <div className="s">
                {t("Term 2 exam in 18 days", "দ্বিতীয় টার্ম ১৮ দিন পর")}
              </div>
              <div className="term-bar">
                <i></i>
              </div>
              <div className="s" style={{ marginTop: "6px" }}>
                <span className="js-num" data-raw="64%">
                  {number("64%")}
                </span>{" "}
                <span>{t("syllabus complete", "সিলেবাস শেষ")}</span>
              </div>
            </div>
          </nav>

          <div className="side-user">
            {slots.adminAvatar}
            <div className="who">
              <div className="n">{school.adminName}</div>
              <div className="r">{t("School Admin", "স্কুল অ্যাডমিন")}</div>
            </div>
          </div>
        </aside>
        <div
          className="drawer-overlay"
          id="drawerOverlay"
          onClick={actions["drawerOverlay"]}
        ></div>

        <div className="main-col">
          <header className="topbar">
            <button
              className="icon-btn collapse-btn"
              id="collapseBtn"
              aria-label="Collapse sidebar"
              onClick={actions["collapseBtn"]}
            >
              <i className="ph ph-caret-double-left"></i>
            </button>
            <button
              className="icon-btn mobile-logo"
              id="menuBtn"
              aria-label="Open menu"
              onClick={actions["menuBtn"]}
            >
              <i className="ph ph-list"></i>
            </button>

            <div className="crumb">
              <span className="c1">
                <span>{school.name}</span> ·{" "}
                <span>{t("School Admin", "স্কুল অ্যাডমিন")}</span>
              </span>
              <span className="c2" id="pageTitle">
                {slots["pageTitle"]}
              </span>
            </div>
            <span className="year-pill">
              <i className="ph-bold ph-calendar-blank"></i>
              <span>
                {t("Session", "শিক্ষাবর্ষ")} {number(session.year)}
              </span>
            </span>

            <div className="top-search">
              <i className="ph ph-magnifying-glass"></i>
              <input
                id="topSearch"
                type="text"
                aria-label={t("Search", "অনুসন্ধান")}
                value={fields["topSearch"]}
                onChange={(event) =>
                  changeField("topSearch", event.target.value)
                }
                placeholder={t(
                  "Search students, payments...",
                  "শিক্ষার্থী, পেমেন্ট খুঁজুন...",
                )}
              />
            </div>

            <div className="lang-switch" role="group" aria-label="Language">
              <button
                id="langEn"
                className={!bangla ? "on" : undefined}
                aria-pressed={!bangla}
                onClick={actions["langEn"]}
              >
                EN
              </button>
              <button
                id="langBn"
                className={bangla ? "on" : undefined}
                aria-pressed={bangla}
                onClick={actions["langBn"]}
              >
                বাংলা
              </button>
            </div>

            {slots.theme}
            <button
              className="icon-btn"
              id="bellBtn"
              aria-label="Notifications"
              onClick={actions["bellBtn"]}
            >
              <i className="ph ph-bell"></i>
              {unread && <span className="bell-dot" />}
            </button>

            <div className="top-user">
              <div className="who">
                <div className="n">{school.adminName}</div>
                <div className="r">{t("School Admin", "স্কুল অ্যাডমিন")}</div>
              </div>
              {slots.adminAvatar}
            </div>

            <div
              id="notifPanel"
              className={notifying ? "notif-panel open" : "notif-panel"}
            >
              <div className="notif-head">
                {t("Notifications", "নোটিফিকেশন")}
              </div>
              <div className="notif-item">
                <div
                  className="notif-ic"
                  style={{
                    background: "var(--amber-soft)",
                    color: "var(--amber-ink)",
                  }}
                >
                  <i className="ph-bold ph-wallet"></i>
                </div>
                <div>
                  <div className="nt">
                    {t(
                      "142 fees due by 20 Dec",
                      "২০ ডিসেম্বরের মধ্যে ১৪২টি ফি বাকি",
                    )}
                  </div>
                  <div className="ns">{t("2 hours ago", "২ ঘণ্টা আগে")}</div>
                </div>
              </div>
              <div className="notif-item">
                <div
                  className="notif-ic"
                  style={{
                    background: "var(--green-soft)",
                    color: "var(--green-deep)",
                  }}
                >
                  <i className="ph-bold ph-check-circle"></i>
                </div>
                <div>
                  <div className="nt">
                    {t(
                      "Class 9A attendance complete",
                      "নবম শ্রেণি ক শাখার উপস্থিতি শেষ",
                    )}
                  </div>
                  <div className="ns">{t("3 hours ago", "৩ ঘণ্টা আগে")}</div>
                </div>
              </div>
              <div className="notif-item">
                <div
                  className="notif-ic"
                  style={{
                    background: "var(--blue-soft)",
                    color: "var(--blue-ink)",
                  }}
                >
                  <i className="ph-bold ph-megaphone-simple"></i>
                </div>
                <div>
                  <div className="nt">
                    {t(
                      "Term 2 routine published",
                      "দ্বিতীয় টার্মের রুটিন প্রকাশিত",
                    )}
                  </div>
                  <div className="ns">{t("Yesterday", "গতকাল")}</div>
                </div>
              </div>
            </div>
          </header>

          <main className="content">
            {school.preview && (
              <div className="school-preview-bar">
                <span>{t("School Admin demo", "স্কুল অ্যাডমিন ডেমো")}</span>
                <a href={`/superadmin#school/${school.id}`}>
                  {t("Back to Super Admin", "সুপার অ্যাডমিনে ফিরুন")}
                </a>
              </div>
            )}
            {children}

            <div className="footer-note">
              <span>
                {t(
                  "Pathshala SaaS · Made for Bangladeshi schools",
                  "পাঠশালা সাস · বাংলাদেশি স্কুলের জন্য তৈরি",
                )}
              </span>
            </div>
          </main>
        </div>
      </div>

      <nav className="bottom-nav" aria-label="Mobile navigation">
        <div className="row">
          <button
            data-view="dashboard"
            aria-current={active === "dashboard" ? "page" : undefined}
            className={"bnav-item" + (active === "dashboard" ? " active" : "")}
            onClick={() => navigate("dashboard")}
          >
            <i className="ph ph-squares-four"></i>
            <span>{t("Home", "হোম")}</span>
          </button>
          <button
            data-view="students"
            aria-current={active === "students" ? "page" : undefined}
            className={"bnav-item" + (active === "students" ? " active" : "")}
            onClick={() => navigate("students")}
          >
            <i className="ph ph-users-three"></i>
            <span>{t("Students", "শিক্ষার্থী")}</span>
          </button>
          <button
            data-view="attendance"
            aria-current={active === "attendance" ? "page" : undefined}
            className={"bnav-item" + (active === "attendance" ? " active" : "")}
            onClick={() => navigate("attendance")}
          >
            <i className="ph ph-check-circle"></i>
            <span>{t("Attendance", "উপস্থিতি")}</span>
          </button>
          <button
            data-view="fees"
            aria-current={active === "fees" ? "page" : undefined}
            className={"bnav-item" + (active === "fees" ? " active" : "")}
            onClick={() => navigate("fees")}
          >
            <i className="ph ph-wallet"></i>
            <span>{t("Fees", "ফি")}</span>
          </button>
          <button
            className="bnav-item"
            id="bnavMenu"
            onClick={actions["bnavMenu"]}
          >
            <i className="ph ph-list"></i>
            <span>{t("Menu", "মেনু")}</span>
          </button>
        </div>
      </nav>
    </>
  );
}
