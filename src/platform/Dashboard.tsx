import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Shell } from "../shared/Shell";
import { Heading, Icon, Menu, Modal, Tile, useLocale } from "../shared/ui";
import { Distribution, Metric, Trend } from "../shared/Charts";
import { AddSchool } from "./AddSchool";
import { SchoolPicker } from "./SchoolPicker";
import { SchoolProfile } from "./SchoolProfile";
import { SchoolMap } from "./map/SchoolMap";
import { Schools } from "./Schools";
import {
  Account,
  Events,
  Health,
  Integrations,
  ModuleFrame,
  MonthlyRevenue,
  Plugins,
  Reports,
  SubscriptionPlans,
  SupportTickets,
  UsersAndAccess,
  type PlatformEvent,
} from "./PlatformViews";
import {
  activities,
  downloadCsv,
  getSchools,
  plans,
  revenue,
  saveSchool,
  tickets,
  type School,
  type SchoolDraft,
} from "./demo";
import {
  goTo,
  planRoute,
  routeLabel,
  usePlatformRoute,
  views,
  type Route,
  type View,
} from "./navigation";

export default function Dashboard() {
  const { t, num, bn } = useLocale();
  const client = useQueryClient();
  const {
    data: schools = [],
    isPending,
    error,
    refetch,
  } = useQuery({ queryKey: ["demoSchools"], queryFn: getSchools });
  const route = usePlatformRoute();
  const selectedId = route.startsWith("school/")
    ? Number(route.slice(7))
    : undefined;
  const selectedSchool = schools.find((school) => school.id === selectedId);
  const selectedPlan = plans.find((plan) => route === planRoute(plan));
  const [panel, setPanel] = useState<"" | "search" | "school-picker">("");
  const [filter, setFilter] = useState("");
  const [district, setDistrict] = useState("");
  const [schoolSearch, setSchoolSearch] = useState("");
  const [query, setQuery] = useState("");
  const [months, setMonths] = useState(6);
  const [resolved, setResolved] = useState<number[]>([]);
  const [read, setRead] = useState<string[]>([]);
  const [log, setLog] = useState<PlatformEvent[]>([]);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  const title = selectedSchool?.name ?? routeLabel(route, t);
  useEffect(() => {
    document.title = title + " · HelloCampus";
  }, [title]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route]);

  function navigate(destination: Route) {
    setPanel("");
    if (
      destination === "schools/active" ||
      destination === "schools/suspended" ||
      destination.startsWith("subscriptions/")
    ) {
      setDistrict("");
      setSchoolSearch("");
    }
    goTo(destination);
  }

  function showAllSchools(districtFilter = "") {
    setDistrict(districtFilter);
    setFilter("");
    setSchoolSearch("");
    navigate("schools");
  }

  function selectSchool(school: School) {
    navigate(`school/${school.id}`);
  }

  function addEvent(school: School, created: boolean) {
    const event: PlatformEvent = {
      id: "local-" + Date.now() + "-" + school.id,
      icon: created ? "buildings" : "pencil-simple",
      tone: created ? "green" : "blue",
      en: created ? "School added" : "School updated",
      bn: created ? "স্কুল যোগ হয়েছে" : "স্কুল আপডেট হয়েছে",
      school: school.name,
      time: t("Now", "এখন"),
    };
    setLog((current) => [event, ...current]);
  }

  function createSchool(draft: SchoolDraft) {
    const school = saveSchool(draft);
    client.setQueryData<School[]>(["demoSchools"], (current = []) => [
      school,
      ...current,
    ]);
    addEvent(school, true);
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
    addEvent(school, false);
    setToast(t("School updated", "স্কুল আপডেট হয়েছে"));
    return true;
  }

  function link(destination: Route, action = () => navigate(destination)) {
    return {
      title: routeLabel(destination, t),
      current: route === destination,
      open: action,
    };
  }

  function item(destination: View) {
    return { name: views[destination][2], ...link(destination) };
  }

  const directory = {
    name: "buildings",
    title: t("Schools", "স্কুল"),
    current:
      route.startsWith("school/") ||
      route === "schools" ||
      route.startsWith("schools/"),
    open: () => showAllSchools(),
  };
  const groups = [
    { label: t("Overview", "সারসংক্ষেপ"), entries: [item("dashboard")] },
    {
      label: t("Management", "ব্যবস্থাপনা"),
      entries: [
        {
          ...directory,
          links: [
            link("schools", () => showAllSchools()),
            link("schools/new"),
            link("schools/map"),
            link("schools/active"),
            link("schools/suspended"),
          ],
        },
        {
          ...item("subscriptions"),
          links: [
            link("subscriptions"),
            ...plans.map((plan) => link(planRoute(plan))),
          ],
        },
        {
          ...item("revenue"),
          title: t("Revenue", "আয়"),
          links: [link("revenue"), link("revenue/monthly")],
        },
        item("plugins"),
        item("users"),
      ],
    },
    {
      label: t("Operations", "পরিচালনা"),
      entries: [
        item("support-tickets"),
        item("activity"),
        item("health"),
        item("reports"),
        item("integrations"),
      ],
    },
    {
      label: t("Account", "অ্যাকাউন্ট"),
      entries: [item("notifications"), item("profile")],
    },
  ];

  const searchResults = [
    ...groups.flatMap((group) =>
      group.entries.flatMap((entry) =>
        "links" in entry ? entry.links : [entry],
      ),
    ),
    ...schools.map((school) => ({
      title: school.name,
      open: () => selectSchool(school),
    })),
  ]
    .filter((entry) =>
      entry.title.toLowerCase().includes(query.trim().toLowerCase()),
    )
    .slice(0, 10);

  const events = [
    ...log,
    ...activities.map(([icon, tone, en, bn, school, time], index) => ({
      id: "seed-" + index,
      icon,
      tone,
      en,
      bn,
      school,
      time,
    })),
  ];
  const notifications = events.slice(0, 5);
  const unread = notifications.some((event) => !read.includes(event.id));
  const feed = events.slice(0, 4).map((event) => (
    <div className="event" key={event.id}>
      <Tile name={event.icon} tone={event.tone} />
      <div>
        {t(event.en, event.bn)}
        <small>{event.school}</small>
      </div>
      <small>{event.time}</small>
    </div>
  ));
  const labels = revenue.map((_, index) =>
    new Date(2025, index, 1).toLocaleDateString(bn ? "bn-BD" : "en", {
      month: "short",
      year: "2-digit",
    }),
  );
  const income = revenue.slice(-months);
  const range = labels.slice(-months);
  const openTicketCount = tickets.length - resolved.length;
  const users = schools.reduce((sum, school) => sum + school.users, 0);
  const totals = plans.map((name) => ({
    name,
    count: schools.filter((school) => school.plan === name).length,
  }));
  const titles = {
    schools: t("Total schools", "মোট স্কুল"),
    users: t("Total users", "মোট ব্যবহারকারী"),
    revenue: t("Monthly revenue", "মাসিক আয়"),
    tickets: t("Open tickets", "খোলা টিকিট"),
    plans: t("Subscription plans", "সাবস্ক্রিপশন প্ল্যান"),
    activity: t("Recent activity", "সাম্প্রতিক কার্যক্রম"),
  };
  const period = (count: number) =>
    t("Last " + count + " months", "শেষ " + num(count) + " মাস");
  const periodMenu = (
    <Menu
      label={t("Reporting period", "রিপোর্টের সময়")}
      trigger={
        <>
          <Icon name="calendar-blank" />
          {period(months)}
          <Icon name="caret-down" />
        </>
      }
      items={[3, 6, 12].map((count) => [period(count), () => setMonths(count)])}
    />
  );

  function report() {
    downloadCsv(
      [
        [titles.schools, schools.length],
        [titles.users, users],
        [titles.tickets, openTicketCount],
        [t("Month", "মাস"), titles.revenue],
        ...range.map((month, index) => [month, income[index]]),
      ],
      "HelloCampus-" + months + "m",
    );
  }

  const fixedFilter =
    selectedPlan ??
    (route === "schools/active"
      ? "active"
      : route === "schools/suspended"
        ? "suspended"
        : undefined);
  const schoolTable = (tableTitle?: string) => (
    <Schools
      title={tableTitle}
      lockedFilter={fixedFilter !== undefined}
      district={district}
      clearDistrict={() => setDistrict("")}
      query={schoolSearch}
      setQuery={setSchoolSearch}
      schools={schools}
      filter={fixedFilter ?? filter}
      setFilter={setFilter}
      update={update}
      selectSchool={selectSchool}
    />
  );
  const map = (
    <SchoolMap
      schools={schools}
      district={district}
      onDistrictChange={setDistrict}
      onShowSchools={() => showAllSchools(district)}
    />
  );
  const monthly = <MonthlyRevenue labels={range} amounts={income} />;

  function page() {
    if (isPending)
      return (
        <div role="status" className="card">
          {t("Loading dashboard…", "লোড হচ্ছে…")}
        </div>
      );
    if (error)
      return (
        <button onClick={() => refetch()}>
          {t("Retry", "আবার চেষ্টা করুন")}
        </button>
      );
    if (selectedId !== undefined) {
      return selectedSchool ? (
        <SchoolProfile
          school={selectedSchool}
          showAll={() => showAllSchools()}
        />
      ) : (
        <ModuleFrame
          title={t("School unavailable", "স্কুলটি পাওয়া যায়নি")}
          action={
            <button className="btn-primary" onClick={() => showAllSchools()}>
              {t("All schools", "সব স্কুল")}
            </button>
          }
        />
      );
    }
    if (route === "dashboard")
      return (
        <>
          <div className="intro">
            <h1>{t("Platform overview", "প্ল্যাটফর্মের সারসংক্ষেপ")}</h1>
            {periodMenu}
            <button
              className="btn-primary school-add-shortcut"
              type="button"
              onClick={() => navigate("schools/new")}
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
              onClick={() => showAllSchools()}
            />
            <Metric
              name="users-three"
              title={titles.users}
              value={num(users)}
              trend="+8.2%"
              points={[5, 4, 10, 8, 13, 11, 12, 17, 14, 19]}
              tone="blue"
              onClick={() => navigate("users")}
            />
            <Metric
              name="wallet"
              title={titles.revenue}
              value={"৳" + num(revenue.at(-1)!)}
              trend="+13.9%"
              points={revenue.slice(-10)}
              tone="violet"
              onClick={() => navigate("revenue/monthly")}
            />
            <Metric
              name="headset"
              title={titles.tickets}
              value={num(openTicketCount)}
              trend="-20%"
              points={[18, 14, 16, 10, 14, 8, 10, 9, 11, 6]}
              tone="amber"
              onClick={() => navigate("support-tickets")}
            />
            <Trend
              values={revenue.slice(-months * 2)}
              labels={labels.slice(-months * 2)}
              details={() => navigate("revenue/monthly")}
            />
            <Distribution
              items={totals}
              title={titles.plans}
              label={directory.title}
              select={(i) => navigate(planRoute(plans[i]))}
            />
            <SchoolMap
              schools={schools}
              district={district}
              onDistrictChange={setDistrict}
              onShowSchools={() => showAllSchools(district)}
            />
            {schoolTable()}
            <section className="card narrow">
              <Heading
                name="clock-counter-clockwise"
                tone="blue"
                title={titles.activity}
              >
                <button className="link" onClick={() => navigate("activity")}>
                  {t("View all", "সব দেখুন")}
                </button>
              </Heading>
              {feed.slice(0, 4)}
              <button className="health" onClick={() => navigate("health")}>
                <Icon name="pulse" />
                {t("View system health", "সিস্টেমের অবস্থা দেখুন")}
                <Icon name="caret-right" />
              </button>
            </section>
          </div>
        </>
      );

    const addButton = (
      <button
        type="button"
        className="btn-primary"
        onClick={() => navigate("schools/new")}
      >
        <Icon name="plus" />
        {t("Add school", "স্কুল যোগ করুন")}
      </button>
    );
    if (selectedPlan)
      return (
        <ModuleFrame title={t("Subscription", "সাবস্ক্রিপশন") + " · " + title}>
          {schoolTable(t("Schools on this plan", "এই প্ল্যানের স্কুল"))}
        </ModuleFrame>
      );
    switch (route) {
      case "schools":
      case "schools/active":
      case "schools/suspended":
        return (
          <ModuleFrame title={title} action={addButton}>
            {schoolTable(t("School directory", "স্কুলের তালিকা"))}
          </ModuleFrame>
        );
      case "schools/map":
        return (
          <ModuleFrame title={title} action={addButton}>
            {map}
          </ModuleFrame>
        );
      case "schools/new":
        return (
          <ModuleFrame title={title}>
            <AddSchool create={createSchool} close={() => showAllSchools()} />
          </ModuleFrame>
        );
      case "subscriptions":
        return (
          <ModuleFrame title={title}>
            <SubscriptionPlans schools={schools} />
          </ModuleFrame>
        );
      case "revenue":
        return (
          <ModuleFrame title={title} action={periodMenu}>
            <Trend
              values={revenue.slice(-months * 2)}
              labels={labels.slice(-months * 2)}
              details={() => navigate("revenue/monthly")}
            />
          </ModuleFrame>
        );
      case "revenue/monthly":
        return (
          <ModuleFrame title={title} action={periodMenu}>
            {monthly}
          </ModuleFrame>
        );
      case "plugins":
        return (
          <ModuleFrame title={title}>
            <Plugins />
          </ModuleFrame>
        );
      case "users":
        return (
          <ModuleFrame title={title}>
            <UsersAndAccess schools={schools} select={selectSchool} />
          </ModuleFrame>
        );
      case "reports":
        return (
          <ModuleFrame title={title} action={periodMenu}>
            <Reports schools={schools} labels={range} income={income} />
          </ModuleFrame>
        );
      case "support-tickets":
        return (
          <ModuleFrame title={title}>
            <SupportTickets
              resolved={resolved}
              toggle={(id) =>
                setResolved((current) =>
                  current.includes(id)
                    ? current.filter((value) => value !== id)
                    : [...current, id],
                )
              }
            />
          </ModuleFrame>
        );
      case "activity":
        return (
          <ModuleFrame title={title}>
            <Events key="activity" events={events} />
          </ModuleFrame>
        );
      case "health":
        return (
          <ModuleFrame title={title}>
            <Health />
          </ModuleFrame>
        );
      case "integrations":
        return (
          <ModuleFrame title={title}>
            <Integrations />
          </ModuleFrame>
        );
      case "notifications":
        return (
          <ModuleFrame title={title}>
            <Events
              key="notifications"
              notifications
              events={notifications}
              read={read}
              markRead={(id) =>
                setRead((current) => [
                  ...new Set([
                    ...current,
                    ...(id ? [id] : notifications.map((event) => event.id)),
                  ]),
                ])
              }
            />
          </ModuleFrame>
        );
      case "profile":
        return (
          <ModuleFrame title={title}>
            <Account />
          </ModuleFrame>
        );
    }
  }

  return (
    <Shell
      groups={groups}
      shortcuts={[
        item("dashboard"),
        directory,
        {
          ...item("revenue"),
          title: t("Revenue", "আয়"),
          current: route === "revenue" || route === "revenue/monthly",
        },
        { ...item("support-tickets"), title: t("Support", "সাপোর্ট") },
      ]}
      pageTitle={title}
      alerts={() => navigate("notifications")}
      unread={unread}
      search={() => {
        setQuery("");
        setPanel("search");
      }}
      account={() => navigate("profile")}
      schoolSwitcher={
        <button
          type="button"
          className="icon-btn school-switcher"
          aria-label={t("Switch school", "স্কুল বদলান")}
          title={selectedSchool?.name ?? t("All schools", "সব স্কুল")}
          aria-haspopup="dialog"
          onClick={() => setPanel("school-picker")}
        >
          <Icon name="buildings" />
          <span>{selectedSchool?.name ?? t("All schools", "সব স্কুল")}</span>
          <Icon name="caret-down" />
        </button>
      }
    >
      {page()}
      {panel === "school-picker" && (
        <SchoolPicker
          schools={schools}
          selectedId={selectedId}
          select={selectSchool}
          showAll={() => showAllSchools()}
          close={() => setPanel("")}
        />
      )}
      {panel === "search" && (
        <Modal title={t("Search", "অনুসন্ধান")} close={() => setPanel("")}>
          <input
            autoFocus
            type="search"
            className="input"
            aria-label={t("Search", "অনুসন্ধান")}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {searchResults.map((result, index) => (
            <button
              className="detail"
              key={result.title + index}
              onClick={result.open}
            >
              {result.title}
              <Icon name="arrow-up-right" />
            </button>
          ))}
          {!searchResults.length && t("No results", "কিছু পাওয়া যায়নি")}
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
