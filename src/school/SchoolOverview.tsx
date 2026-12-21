import { Icon, Menu, useLocale } from "../shared/ui";

export type SchoolIdentity = {
  id: string;
  name: string;
  adminName: string;
  logo?: string;
  brandColor?: string;
  contact?: { code: string; phone: string; email: string; address: string };
  preview: boolean;
};

export function SchoolOverview({
  school,
  navigate,
}: {
  school: SchoolIdentity;
  navigate: (page: string) => void;
}) {
  const { t } = useLocale();
  const demoHref = (role: string) => {
    const query = new URLSearchParams({ role });
    if (school.preview) query.set("school", school.id);
    return "/school.html?" + query;
  };
  const shortcuts = [
    {
      page: "attendance",
      icon: "clipboard-text",
      label: t("Take attendance", "হাজিরা নিন"),
    },
    {
      page: "students",
      icon: "users-three",
      label: t("Student directory", "শিক্ষার্থী তালিকা"),
    },
    {
      page: "fees",
      icon: "wallet",
      label: t("Fees & payments", "ফি ও পেমেন্ট"),
    },
    {
      page: "routine",
      icon: "calendar-blank",
      label: t("Class routine", "ক্লাস রুটিন"),
    },
  ];

  return (
    <section
      className="card school-overview"
      aria-labelledby="school-overview-title"
    >
      <div className="school-overview-header">
        <div>
          <p>
            {school.name} · {t("Demo data", "নমুনা ডেটা")}
          </p>
          <h1 id="school-overview-title">
            {t("School overview", "স্কুলের সারসংক্ষেপ")}
          </h1>
        </div>
        <button
          type="button"
          className="school-quick-action"
          onClick={() => navigate("dashboard/details")}
        >
          <Icon name="list-magnifying-glass" />
          {t("View details", "বিস্তারিত দেখুন")}
        </button>
      </div>
      <nav
        className="school-overview-actions"
        aria-label={t("Quick actions", "দ্রুত কাজ")}
      >
        {shortcuts.map(({ page, icon, label }) => (
          <button
            key={page}
            type="button"
            className={
              page === "attendance" ? "btn-primary" : "school-quick-action"
            }
            onClick={() => navigate(page)}
          >
            <Icon name={icon} /> {label}
          </button>
        ))}
        <Menu
          label={t("Role demos", "ভূমিকার ডেমো")}
          triggerClassName="school-quick-action"
          trigger={
            <>
              <Icon name="users-three" /> {t("Role demos", "ভূমিকার ডেমো")}{" "}
              <Icon name="caret-down" />
            </>
          }
          items={[
            [t("Teacher demo", "শিক্ষক ডেমো"), demoHref("teacher")],
            [t("Guardian demo", "অভিভাবক ডেমো"), demoHref("guardian")],
            [t("Student demo", "শিক্ষার্থী ডেমো"), demoHref("student")],
          ]}
        />
      </nav>
    </section>
  );
}

export function brandForeground(hex: string) {
  const rgb = hex.slice(1).match(/../g) ?? [];
  const [r, g, b] = rgb.map((channel) => {
    const value = Number.parseInt(channel, 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? "#000000" : "#ffffff";
}
