import { AddSchool } from "./AddSchool";
import { SchoolPicker } from "./SchoolPicker";
import { SchoolProfile } from "./SchoolProfile";
import { SchoolMap } from "./map/SchoolMap";
import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Shell } from "../shared/Shell";
import { Heading, Icon, Menu, Modal, Tile, useLocale } from "../shared/ui";
import { Distribution, Metric, Trend } from "../shared/Charts";
import { Schools } from "./Schools";
import {
  getSchools,
  saveSchool,
  plans,
  tickets,
  revenue,
  activities,
  downloadCsv,
  type School,
  type SchoolDraft,
} from "./demo";

export default function Dashboard() {
  const { t, num, bn } = useLocale();
  const client = useQueryClient();
  const {
    data: schools = [],
    isPending,
    error,
    refetch,
  } = useQuery({ queryKey: ["demoSchools"], queryFn: getSchools });
  const [panel, setPanel] = useState("");
  const [selectedId, setSelectedId] = useState<number>();
  const selectedSchool = schools.find((school) => school.id === selectedId);
  const [filter, setFilter] = useState("");
  const [district, setDistrict] = useState("");
  const [schoolSearch, setSchoolSearch] = useState("");
  const [query, setQuery] = useState("");
  const [months, setMonths] = useState(6);
  const [unread, setUnread] = useState(true);
  const [log, setLog] = useState<{ name: string; created: boolean }[]>([]);
  const [toast, setToast] = useState("");
  useEffect(() => {
    if (toast) {
      const id = setTimeout(() => setToast(""), 2500);
      return () => clearTimeout(id);
    }
  }, [toast]);
  function selectSchool(school: School) {
    setSelectedId(school.id);
    setPanel("");
    window.scrollTo(0, 0);
  }

  function createSchool(draft: SchoolDraft) {
    const school = saveSchool(draft);
    client.setQueryData<School[]>(["demoSchools"], (current = []) => [
      school,
      ...current,
    ]);
    setLog((current) => [{ name: school.name, created: true }, ...current]);
    setToast(t("School added", "স্কুল যোগ হয়েছে"));
    selectSchool(school);
  }

  function update(school: School) {
    try {
      saveSchool(school);
    } catch {
      setToast(t("School could not be saved", "স্কুল সংরক্ষণ করা যায়নি"));
      return false;
    }
    client.setQueryData<School[]>(["demoSchools"], (current = []) =>
      current.map((item) => (item.id === school.id ? school : item)),
    );
    setLog((current) => [{ name: school.name, created: false }, ...current]);
    setToast(t("School updated", "স্কুল আপডেট হয়েছে"));
    return true;
  }
  const labels = revenue.map((_, i) =>
    new Date(2025, i, 1).toLocaleDateString(bn ? "bn-BD" : "en", {
      month: "short",
      year: "2-digit",
    }),
  );
  const users = schools.reduce((total, s) => total + s.users, 0);
  const active = schools.filter((s) => !s.suspended).length;
  const totals = plans.map((name) => ({
    name,
    count: schools.filter((s) => s.plan === name).length,
  }));
  const titles: Record<string, string> = {
    search: t("Search", "অনুসন্ধান"),
    account: t("My profile", "আমার প্রোফাইল"),
    alerts: t("Notifications", "বিজ্ঞপ্তি"),
    tickets: t("Open tickets", "খোলা টিকিট"),
    health: t("System health", "সিস্টেমের অবস্থা"),
    plugins: t("Plugin usage", "প্লাগইন ব্যবহার"),
    users: t("Total users", "মোট ব্যবহারকারী"),
    activity: t("Recent activity", "সাম্প্রতিক কার্যক্রম"),
    revenue: t("Monthly revenue", "মাসিক আয়"),
    schools: t("Total schools", "মোট স্কুল"),
    plans: t("Subscription plans", "সাবস্ক্রিপশন প্ল্যান"),
  };
  function jump(id: string, status = "") {
    setSelectedId(undefined);
    setPanel("");
    if (id === "schools") {
      setFilter(status);
      setSchoolSearch("");
    }
    requestAnimationFrame(() =>
      document.getElementById(id)?.scrollIntoView({ block: "start" }),
    );
  }
  const open = (id: string) => () => {
    setPanel(id);
    setQuery("");
    if (id === "alerts") setUnread(false);
  };
  const home = {
    name: "squares-four",
    title: t("Dashboard", "ড্যাশবোর্ড"),
    open: () => {
      setSelectedId(undefined);
      setPanel("");
      window.scrollTo(0, 0);
    },
  };
  const directory = {
    name: "buildings",
    title: t("Schools", "স্কুল"),
    open: () => {
      setDistrict("");
      jump("schools");
    },
  };
  const groups = [
    { label: t("Overview", "সারসংক্ষেপ"), entries: [home] },
    {
      label: t("Management", "ব্যবস্থাপনা"),
      entries: [
        {
          name: "buildings",
          title: directory.title,
          links: [
            { title: t("All schools", "সব স্কুল"), open: directory.open },
            { title: t("Add school", "স্কুল যোগ করুন"), open: open("add-school") },
            {
              title: t("District map", "জেলার মানচিত্র"),
              open: () => jump("school-map"),
            },
            {
              title: t("Active schools", "সক্রিয় স্কুল"),
              open: () => jump("schools", "active"),
            },
            {
              title: t("Suspended schools", "স্থগিত স্কুল"),
              open: () => jump("schools", "suspended"),
            },
          ],
        },
        {
          name: "credit-card",
          title: t("Subscriptions", "সাবস্ক্রিপশন"),
          links: plans.map((title) => ({
            title,
            open: () => jump("schools", title),
          })),
        },
        {
          name: "wallet",
          title: t("Revenue", "আয়"),
          links: [
            {
              title: t("Revenue overview", "আয়ের সারসংক্ষেপ"),
              open: () => jump("trend"),
            },
            { title: titles.revenue, open: open("revenue") },
          ],
        },
        {
          name: "puzzle-piece",
          title: t("Plugins", "প্লাগইন"),
          open: open("plugins"),
        },
      ],
    },
    {
      label: t("Operations", "পরিচালনা"),
      entries: [
        {
          name: "headset",
          title: t("Support tickets", "সাপোর্ট টিকিট"),
          open: open("tickets"),
        },
        {
          name: "clock-counter-clockwise",
          title: t("Activity log", "কার্যক্রমের লগ"),
          open: open("activity"),
        },
        { name: "pulse", title: titles.health, open: open("health") },
      ],
    },
    {
      label: t("Account", "অ্যাকাউন্ট"),
      entries: [
        { name: "bell", title: titles.alerts, open: open("alerts") },
        { name: "user-circle", title: titles.account, open: open("account") },
      ],
    },
  ];
  const commands = groups.flatMap((g) =>
    g.entries.flatMap((e) => e.links ?? [e]),
  );
  const results = [
    ...commands,
    ...schools.map((s) => ({
      title: s.name,
      open: () => selectSchool(s),
    })),
  ]
    .filter((item) =>
      item.title.toLowerCase().includes(query.trim().toLowerCase()),
    )
    .slice(0, 10);
  const income = revenue.slice(-months);
  const range = labels.slice(-months);
  const period = (n: number) =>
    t("Last " + n + " months", "শেষ " + num(n) + " মাস");
  const report = () =>
    downloadCsv(
      [
        [titles.schools, schools.length],
        [titles.users, users],
        [titles.tickets, tickets.length],
        [t("Month", "মাস"), titles.revenue],
        ...range.map((m, i) => [m, income[i]]),
      ],
      "HelloCampus-" + months + "m",
    );
  const events = [
    ...log.map(({ name, created }) => [
      created ? "buildings" : "pencil-simple",
      created ? "green" : "blue",
      created ? "School added" : "School updated",
      created ? "স্কুল যোগ হয়েছে" : "স্কুল আপডেট",
      name,
      t("Now", "এখন"),
    ]),
    ...activities,
  ];
  const feed = events.map(([icon, tone, en, local, school, time], i) => (
    <div className="event" key={i}>
      <Tile name={icon} tone={tone} />
      <div>
        {t(en, local)}
        <small>{school}</small>
      </div>
      <small>{time}</small>
    </div>
  ));
  const details: Record<string, (string | number)[][]> = {
    account: [
      [t("Name", "নাম"), "Sobuj Hossen"],
      [t("Role", "ভূমিকা"), t("Super Admin", "সুপার অ্যাডমিন")],
      [t("Workspace", "কর্মক্ষেত্র"), "HelloCampus · Demo"],
    ],
    schools: [
      [t("Active", "সক্রিয়"), num(active)],
      [t("Suspended", "স্থগিত"), num(schools.length - active)],
    ],
    users: totals.map((p) => [
      p.name,
      num(
        schools.reduce(
          (total, s) => total + (s.plan === p.name ? s.users : 0),
          0,
        ),
      ),
    ]),
    tickets: tickets.map((v, i) => ["#" + (820 - i), v]),
    revenue: range.map((label, i) => [label, "৳" + num(income[i])]),
    health: ["API", "Database", "Storage", "Web Push"].map((v) => [
      v,
      t("Operational", "সচল"),
    ]),
    plugins: [
      ["Library", 86],
      ["Payroll", 72],
      ["Transport", 35],
      ["Hostel", 18],
    ].map(([v, n]) => [v, num(Number(n)) + t(" schools", "টি স্কুল")]),
  };
  return (
    <Shell
      groups={groups}
      shortcuts={[
        home,
        directory,
        {
          name: "wallet",
          title: t("Revenue", "আয়"),
          open: () => jump("trend"),
        },
        {
          name: "headset",
          title: t("Support", "সাপোর্ট"),
          open: open("tickets"),
        },
      ]}
      alerts={open("alerts")}
      unread={unread}
      search={open("search")}
      account={open("account")}
      schoolSwitcher={
        <button
          type="button"
          className="icon-btn school-switcher"
          aria-label={t("Switch school", "স্কুল বদলান")}
          title={selectedSchool?.name ?? t("All schools", "সব স্কুল")}
          aria-haspopup="dialog"
          onClick={open("school-picker")}
        >
          <Icon name="buildings" />
          <span>{selectedSchool?.name ?? t("All schools", "সব স্কুল")}</span>
          <Icon name="caret-down" />
        </button>
      }
    >
      {isPending ? (
        <div role="status" className="card">
          {t("Loading dashboard…", "লোড হচ্ছে…")}
        </div>
      ) : error ? (
        <button onClick={() => refetch()}>
          {t("Retry", "আবার চেষ্টা করুন")}
        </button>
      ) : selectedSchool ? (
        <SchoolProfile school={selectedSchool} showAll={directory.open} />
      ) : (
        <>
          <div className="intro">
            <h1>{t("Platform overview", "প্ল্যাটফর্মের সারসংক্ষেপ")}</h1>
            <Menu
              label={t("Reporting period", "রিপোর্টের সময়")}
              trigger={
                <>
                  <Icon name="calendar-blank" />
                  {period(months)}
                  <Icon name="caret-down" />
                </>
              }
              items={[3, 6, 12].map((n) => [period(n), () => setMonths(n)])}
            />
            <button
              className="btn-primary school-add-shortcut"
              type="button"
              onClick={open("add-school")}
            >
              <Icon name="plus" bold /> {t("Add school", "স্কুল যোগ করুন")}
            </button>
            <button className="btn-primary" onClick={report}>
              <Icon name="download-simple" bold />
              {t("Export report", "রিপোর্ট ডাউনলোড")}
            </button>
          </div>
          <div className="bento">
            <Metric
              name="buildings"
              title={titles.schools}
              value={num(schools.length)}
              trend="+12.3%"
              points={[6, 8, 7, 12, 11, 14, 13, 17, 16, 22]}
              tone="green"
              onClick={open("schools")}
            />
            <Metric
              name="users-three"
              title={titles.users}
              value={num(users)}
              trend="+8.2%"
              points={[5, 4, 10, 8, 13, 11, 12, 17, 14, 19]}
              tone="blue"
              onClick={open("users")}
            />
            <Metric
              name="wallet"
              title={titles.revenue}
              value={"৳" + num(revenue.at(-1)!)}
              trend="+13.9%"
              points={revenue.slice(-10)}
              tone="violet"
              onClick={open("revenue")}
            />
            <Metric
              name="headset"
              title={titles.tickets}
              value={num(tickets.length)}
              trend="-20%"
              points={[18, 14, 16, 10, 14, 8, 10, 9, 11, 6]}
              tone="amber"
              onClick={open("tickets")}
            />
            <Trend
              values={revenue.slice(-months * 2)}
              labels={labels.slice(-months * 2)}
              details={open("revenue")}
            />
            <Distribution
              items={totals}
              title={titles.plans}
              label={directory.title}
              select={(i) => jump("schools", plans[i])}
            />
            <SchoolMap
              schools={schools}
              district={district}
              onDistrictChange={setDistrict}
            />
            <Schools
              district={district}
              clearDistrict={() => setDistrict("")}
              query={schoolSearch}
              setQuery={setSchoolSearch}
              schools={schools}
              filter={filter}
              setFilter={setFilter}
              update={update}
              selectSchool={selectSchool}
            />
            <section className="card narrow">
              <Heading
                name="clock-counter-clockwise"
                tone="blue"
                title={titles.activity}
              >
                <button className="link" onClick={open("activity")}>
                  {t("View all", "সব দেখুন")}
                </button>
              </Heading>
              {feed.slice(0, 4)}
              <button className="health" onClick={open("health")}>
                <Icon name="pulse" />
                {t("All systems operational", "সব সিস্টেম সচল")}
                <Icon name="caret-right" />
              </button>
            </section>
          </div>
        </>
      )}
      {panel === "school-picker" && (
        <SchoolPicker
          schools={schools}
          selectedId={selectedId}
          select={selectSchool}
          showAll={directory.open}
          close={() => setPanel("")}
        />
      )}
      {panel === "add-school" && (
        <AddSchool create={createSchool} close={() => setPanel("")} />
      )}
      {panel && panel !== "school-picker" && panel !== "add-school" && (
        <Modal title={titles[panel]} close={() => setPanel("")}>
          {panel === "search" && (
            <>
              <input
                autoFocus
                type="search"
                className="input"
                aria-label={titles.search}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {results.map((r) => (
                <button className="detail" key={r.title} onClick={r.open}>
                  {r.title}
                  <Icon name="arrow-up-right" />
                </button>
              ))}
              {!results.length && t("No results", "কিছু পাওয়া যায়নি")}
            </>
          )}
          {panel === "activity" && feed}
          {panel === "alerts" && feed.slice(0, 3)}
          {details[panel]?.map(([key, value]) => (
            <div key={key} className="detail">
              {key}
              <b>{value}</b>
            </div>
          ))}
        </Modal>
      )}
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </Shell>
  );
}
