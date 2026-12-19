import { useState, type ReactNode } from "react";
import { Heading, Icon, Menu, useLocale } from "../shared/ui";
import { downloadCsv, plans, tickets, type School } from "./demo";
import { goTo, planRoute } from "./navigation";
import "./platform-views.css";

export function ModuleFrame({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="platform-module">
      <header className="intro">
        <h1>{title}</h1>
        {action}
      </header>
      {children}
    </section>
  );
}

function Records({
  headers,
  rows,
  empty,
}: {
  headers: string[];
  rows: { key: string | number; cells: ReactNode[] }[];
  empty?: ReactNode;
}) {
  const { t } = useLocale();
  if (!rows.length)
    return (
      <p className="module-empty">
        {empty ?? t("No matching records.", "মিলেছে এমন কোনো রেকর্ড নেই।")}
      </p>
    );
  return (
    <table className="module-table">
      <thead>
        <tr>
          {headers.map((label) => (
            <th key={label} scope="col">
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.key}>
            {row.cells.map((cell, index) => (
              <td key={headers[index]}>
                <span className="module-label" aria-hidden="true">
                  {headers[index]}
                </span>
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Find({
  value,
  change,
  label,
}: {
  value: string;
  change: (value: string) => void;
  label: string;
}) {
  return (
    <label className="module-search">
      {label}
      <input
        className="input"
        type="search"
        value={value}
        onChange={(event) => change(event.target.value)}
      />
    </label>
  );
}

export function SubscriptionPlans({ schools }: { schools: School[] }) {
  const { t, num } = useLocale();
  return (
    <div className="module-grid">
      {plans.map((plan) => {
        const members = schools.filter((school) => school.plan === plan);
        const active = members.filter((school) => !school.suspended).length;
        return (
          <section key={plan} className="card module-item">
            <Heading name="credit-card" title={plan} />
            <strong>
              {num(members.length)} {t("schools", "টি স্কুল")}
            </strong>
            <p>
              {num(active)} {t("active", "সক্রিয়")} ·{" "}
              {num(members.length - active)} {t("suspended", "স্থগিত")}
            </p>
            <button
              type="button"
              className="link"
              onClick={() => goTo(planRoute(plan))}
            >
              {t("View schools", "স্কুল দেখুন")} <Icon name="arrow-right" />
            </button>
          </section>
        );
      })}
    </div>
  );
}

export function MonthlyRevenue({
  labels,
  amounts,
}: {
  labels: string[];
  amounts: number[];
}) {
  const { t, num } = useLocale();
  const month = t("Month", "মাস");
  const amount = t("Revenue (BDT)", "আয় (টাকা)");
  return (
    <section className="card">
      <Heading
        name="calendar-blank"
        title={t("Revenue by month", "মাসভিত্তিক আয়")}
      >
        <button
          type="button"
          className="link"
          onClick={() =>
            downloadCsv(
              [
                [month, amount],
                ...labels.map((label, index) => [label, amounts[index]]),
              ],
              "monthly-revenue",
            )
          }
        >
          {t("Export CSV", "CSV ডাউনলোড")}
        </button>
      </Heading>
      <Records
        headers={[month, amount]}
        rows={labels.map((label, index) => ({
          key: label,
          cells: [label, "৳" + num(amounts[index])],
        }))}
      />
    </section>
  );
}

const plugins = [
  {
    name: "Library",
    bangla: "লাইব্রেরি",
    icon: "books",
    category: "Academic",
    count: 86,
  },
  {
    name: "Payroll",
    bangla: "বেতন ব্যবস্থাপনা",
    icon: "coins",
    category: "Operations",
    count: 72,
  },
  {
    name: "Transport",
    bangla: "পরিবহন",
    icon: "bus",
    category: "Operations",
    count: 35,
  },
  {
    name: "Hostel",
    bangla: "হোস্টেল",
    icon: "bed",
    category: "Operations",
    count: 18,
  },
];

export function Plugins() {
  const { t, num } = useLocale();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const matches = plugins.filter(
    (plugin) =>
      (!category || plugin.category === category) &&
      (plugin.name + " " + plugin.bangla)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <div className="module-toolbar">
        <Find
          value={query}
          change={setQuery}
          label={t("Find a plugin", "প্লাগইন খুঁজুন")}
        />
        <label>
          {t("Category", "বিভাগ")}
          <select
            className="input"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="">{t("All categories", "সব বিভাগ")}</option>
            <option value="Academic">{t("Academic", "একাডেমিক")}</option>
            <option value="Operations">{t("Operations", "পরিচালনা")}</option>
          </select>
        </label>
      </div>
      <div className="module-grid">
        {matches.map((plugin) => (
          <section key={plugin.name} className="card module-item">
            <Heading
              name={plugin.icon}
              title={t(plugin.name, plugin.bangla)}
              tone="violet"
            />
            <strong>
              {num(plugin.count)} {t("schools", "টি স্কুল")}
            </strong>
            <p>
              {plugin.category === "Academic"
                ? t("Academic", "একাডেমিক")
                : t("Operations", "পরিচালনা")}
            </p>
          </section>
        ))}
      </div>
      {!matches.length && (
        <p className="module-empty">
          {t("No matching plugins.", "মিলেছে এমন কোনো প্লাগইন নেই।")}
        </p>
      )}
    </>
  );
}

export function SupportTickets({
  resolved,
  toggle,
}: {
  resolved: number[];
  toggle: (id: number) => void;
}) {
  const { t } = useLocale();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const open = t("Open", "খোলা");
  const closed = t("Resolved", "সমাধান হয়েছে");
  const rows = tickets
    .map((title, index) => ({ title, id: 820 - index }))
    .filter(
      ({ title, id }) =>
        (!filter || resolved.includes(id) === (filter === "resolved")) &&
        (title + " " + id).toLowerCase().includes(query.trim().toLowerCase()),
    );
  return (
    <section className="card">
      <div className="module-toolbar">
        <Find
          value={query}
          change={setQuery}
          label={t("Search tickets", "টিকিট খুঁজুন")}
        />
        <label>
          {t("Status", "অবস্থা")}
          <select
            className="input"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="">{t("All statuses", "সব অবস্থা")}</option>
            <option value="open">{open}</option>
            <option value="resolved">{closed}</option>
          </select>
        </label>
      </div>
      <Records
        headers={[
          t("Ticket", "টিকিট"),
          t("Subject", "বিষয়"),
          t("Status", "অবস্থা"),
          t("Actions", "অ্যাকশন"),
        ]}
        rows={rows.map(({ title, id }) => {
          const done = resolved.includes(id);
          return {
            key: id,
            cells: [
              `#${id}`,
              title,
              <span className={`chip ${done ? "green" : "amber"}`}>
                {done ? closed : open}
              </span>,
              <Menu
                label={t("Actions for ticket", "টিকিটের অ্যাকশন") + " #" + id}
                trigger={<Icon name="dots-three-vertical" bold />}
                items={[
                  [
                    done
                      ? t("Reopen ticket", "আবার খুলুন")
                      : t("Resolve ticket", "সমাধান করুন"),
                    () => toggle(id),
                  ],
                ]}
              />,
            ],
          };
        })}
      />
    </section>
  );
}

export type PlatformEvent = {
  id: string;
  icon: string;
  tone: string;
  en: string;
  bn: string;
  school: string;
  time: string;
};

export function Events({
  events,
  notifications = false,
  read,
  markRead,
}: {
  events: PlatformEvent[];
  notifications?: boolean;
  read?: string[];
  markRead?: (id?: string) => void;
}) {
  const { t } = useLocale();
  const [query, setQuery] = useState("");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const rows = events.filter(
    (event) =>
      (!unreadOnly || !read?.includes(event.id)) &&
      [event.en, event.bn, event.school]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <section className="card">
      <div className="module-toolbar">
        <Find
          value={query}
          change={setQuery}
          label={
            notifications
              ? t("Search notifications", "বিজ্ঞপ্তি খুঁজুন")
              : t("Search activity", "কার্যক্রম খুঁজুন")
          }
        />
        {notifications && (
          <>
            <label className="module-check">
              <input
                type="checkbox"
                checked={unreadOnly}
                onChange={(event) => setUnreadOnly(event.target.checked)}
              />
              {t("Unread only", "শুধু অপঠিত")}
            </label>
            <button type="button" className="link" onClick={() => markRead?.()}>
              {t("Mark all as read", "সব পঠিত করুন")}
            </button>
          </>
        )}
      </div>
      <Records
        headers={[
          t("Event", "ঘটনা"),
          t("School", "স্কুল"),
          t("Time", "সময়"),
          ...(notifications ? [t("Read status", "পড়ার অবস্থা")] : []),
        ]}
        rows={rows.map((event) => ({
          key: event.id,
          cells: [
            t(event.en, event.bn),
            event.school,
            event.time,
            ...(notifications
              ? [
                  read?.includes(event.id) ? (
                    t("Read", "পঠিত")
                  ) : (
                    <button
                      type="button"
                      className="link"
                      onClick={() => markRead?.(event.id)}
                    >
                      {t("Mark as read", "পঠিত করুন")}
                    </button>
                  ),
                ]
              : []),
          ],
        }))}
      />
    </section>
  );
}

export function UsersAndAccess({
  schools,
  select,
}: {
  schools: School[];
  select: (school: School) => void;
}) {
  const { t, num } = useLocale();
  const [query, setQuery] = useState("");
  const admins = schools.filter(
    (school) =>
      school.profile?.adminEmail &&
      [school.name, school.profile.adminName, school.profile.adminEmail]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <div className="module-stack">
      <section className="card">
        <Heading
          name="shield-check"
          title={t("Platform access", "প্ল্যাটফর্ম অ্যাক্সেস")}
        />
        <Records
          headers={[t("Name", "নাম"), t("Role", "ভূমিকা"), t("Scope", "পরিধি")]}
          rows={[
            {
              key: "owner",
              cells: [
                "Sobuj Hossen",
                t("Super Admin", "সুপার অ্যাডমিন"),
                "HelloCampus",
              ],
            },
          ]}
        />
      </section>
      <section className="card">
        <Heading
          name="users-three"
          title={t("School admin invitations", "স্কুল অ্যাডমিনের আমন্ত্রণ")}
        />
        <Find
          value={query}
          change={setQuery}
          label={t("Search school admins", "স্কুল অ্যাডমিন খুঁজুন")}
        />
        <Records
          headers={[
            t("School", "স্কুল"),
            t("Admin", "অ্যাডমিন"),
            t("Login email", "লগইন ইমেইল"),
            t("Account status", "অ্যাকাউন্টের অবস্থা"),
          ]}
          empty={t(
            "No school admin invitations found. Add a school to enter its admin details.",
            "কোনো স্কুল অ্যাডমিনের তথ্য পাওয়া যায়নি। স্কুল যোগ করে অ্যাডমিনের তথ্য দিন।",
          )}
          rows={admins.map((school) => ({
            key: school.id,
            cells: [
              <button
                type="button"
                className="link"
                onClick={() => select(school)}
              >
                {school.name}
              </button>,
              school.profile?.adminName,
              school.profile?.adminEmail,
              t("Pending activation", "সক্রিয়করণ বাকি"),
            ],
          }))}
        />
      </section>
      <section className="card">
        <Heading
          name="chart-bar"
          title={t(
            "Users by subscription plan",
            "সাবস্ক্রিপশন প্ল্যান অনুযায়ী ব্যবহারকারী",
          )}
        />
        <Records
          headers={[t("Plan", "প্ল্যান"), t("Users", "ব্যবহারকারী")]}
          rows={plans.map((plan) => ({
            key: plan,
            cells: [
              plan,
              num(
                schools.reduce(
                  (total, school) =>
                    total + (school.plan === plan ? school.users : 0),
                  0,
                ),
              ),
            ],
          }))}
        />
      </section>
    </div>
  );
}

export function Reports({
  schools,
  labels,
  income,
}: {
  schools: School[];
  labels: string[];
  income: number[];
}) {
  const { t, num } = useLocale();
  const name = t("School", "স্কুল");
  const district = t("District", "জেলা");
  const planLabel = t("Plan", "প্ল্যান");
  const userLabel = t("Users", "ব্যবহারকারী");
  const reports = [
    {
      id: "school-directory",
      title: t("School directory", "স্কুলের তালিকা"),
      count: schools.length,
      rows: [
        [name, district, planLabel, userLabel],
        ...schools.map((school) => [
          school.name,
          school.district,
          school.plan,
          school.users,
        ]),
      ],
    },
    {
      id: "subscriptions",
      title: t("Subscription distribution", "সাবস্ক্রিপশন বণ্টন"),
      count: plans.length,
      rows: [
        [planLabel, t("Schools", "স্কুল")],
        ...plans.map((plan) => [
          plan,
          schools.filter((school) => school.plan === plan).length,
        ]),
      ],
    },
    {
      id: "monthly-revenue",
      title: t("Monthly revenue", "মাসিক আয়"),
      count: labels.length,
      rows: [
        [t("Month", "মাস"), t("Revenue (BDT)", "আয় (টাকা)")],
        ...labels.map((label, index) => [label, income[index]]),
      ],
    },
  ];
  return (
    <div className="module-grid">
      {reports.map((report) => (
        <section key={report.id} className="card module-item">
          <Heading name="file-csv" title={report.title} />
          <p>
            {num(report.count)} {t("records", "টি রেকর্ড")}
          </p>
          <button
            type="button"
            className="btn-primary"
            onClick={() => downloadCsv(report.rows, report.id)}
          >
            <Icon name="download-simple" />
            {t("Download CSV", "CSV ডাউনলোড")}
          </button>
        </section>
      ))}
    </div>
  );
}

const services = [
  {
    service: "Supabase",
    en: "Database & authentication",
    bn: "ডেটাবেস ও লগইন",
    icon: "database",
  },
  {
    service: "Cloudflare R2",
    en: "School file storage",
    bn: "স্কুলের ফাইল সংরক্ষণ",
    icon: "cloud",
  },
  {
    service: "Firebase Cloud Messaging",
    en: "Android push notifications",
    bn: "অ্যান্ড্রয়েড পুশ বিজ্ঞপ্তি",
    icon: "device-mobile",
  },
  {
    service: "Web Push",
    en: "Browser push notifications",
    bn: "ব্রাউজার পুশ বিজ্ঞপ্তি",
    icon: "bell",
  },
  { service: "OpenRouter", en: "AI provider", bn: "এআই সেবা", icon: "sparkle" },
];

export function Integrations() {
  const { t } = useLocale();
  return (
    <div className="module-grid">
      {services.map((entry) => (
        <section key={entry.service} className="card module-item">
          <Heading name={entry.icon} title={entry.service} />
          <p>{t(entry.en, entry.bn)}</p>
          <span className="chip amber">{t("Not connected", "সংযোগ বাকি")}</span>
        </section>
      ))}
    </div>
  );
}

export function Health() {
  const { t } = useLocale();
  return (
    <section className="card">
      <Heading name="pulse" title={t("Service checks", "সেবা যাচাই")} />
      <Records
        headers={[t("Service", "সেবা"), t("Monitoring", "পর্যবেক্ষণ")]}
        rows={services.map((entry) => ({
          key: entry.service,
          cells: [
            entry.service,
            t("No live monitor configured", "লাইভ মনিটরিং সেট করা হয়নি"),
          ],
        }))}
      />
      <button
        type="button"
        className="link"
        onClick={() => goTo("integrations")}
      >
        {t("View integrations", "ইন্টিগ্রেশন দেখুন")} <Icon name="arrow-right" />
      </button>
    </section>
  );
}

export function Account() {
  const { t } = useLocale();
  return (
    <section className="card">
      <Heading name="user-circle" title="Sobuj Hossen" />
      <Records
        headers={[t("Role", "ভূমিকা"), t("Workspace", "ওয়ার্কস্পেস")]}
        rows={[
          {
            key: "account",
            cells: [t("Super Admin", "সুপার অ্যাডমিন"), "HelloCampus"],
          },
        ]}
      />
    </section>
  );
}
