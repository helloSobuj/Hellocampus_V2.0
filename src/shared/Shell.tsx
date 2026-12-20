import { useEffect, useState, type ReactNode } from "react";
import { Icon, Modal, useLocale, useShell } from "./ui";
import { ThemeToggle } from "./theme";
type Link = { title: string; open: () => void; current?: boolean };
export type Entry = {
  name: string;
  title: string;
  links?: Link[];
  current?: boolean;
  open?: () => void;
};
export function Shell({
  groups,
  shortcuts,
  search,
  account,
  alerts,
  unread,
  schoolSwitcher,
  pageTitle,
  identity,
  children,
}: {
  groups: { label: string; entries: Entry[] }[];
  shortcuts: Entry[];
  search: () => void;
  account: () => void;
  alerts: () => void;
  unread: boolean;
  schoolSwitcher?: ReactNode;
  pageTitle?: string;
  identity?: { workspace: string; role: string; name: string; logo?: string };
  children: ReactNode;
}) {
  const { bn, t, change } = useLocale();
  const workspace = identity?.workspace ?? "HelloCampus";
  const role = identity?.role ?? t("Super Admin", "সুপার অ্যাডমিন");
  const name = identity?.name ?? "Sobuj Hossen";
  const { collapsed, toggle } = useShell();
  const [drawer, setDrawer] = useState(false);
  const [expanded, setExpanded] = useState("");
  const [offline, setOffline] = useState(!navigator.onLine);
  useEffect(() => {
    document.documentElement.lang = bn ? "bn" : "en";
    document.body.classList.toggle("lang-bn", bn);
  }, [bn]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        if (!document.querySelector("[role=dialog]")) search();
      }
    };
    const network = () => setOffline(!navigator.onLine);
    window.addEventListener("keydown", key);
    window.addEventListener("online", network);
    window.addEventListener("offline", network);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("online", network);
      window.removeEventListener("offline", network);
    };
  }, [search]);
  const nav = (
    <nav className="side-scroll">
      {groups.map((group) => (
        <div key={group.label}>
          <div className="nav-group-label">{group.label}</div>
          {group.entries.map(({ name, title, open, links, current }) => {
            const visible =
              expanded === name ||
              (expanded === "" && links?.some((link) => link.current));
            return (
              <div key={name}>
                <button
                  className={
                    "nav-item " +
                    (current || links?.some((link) => link.current)
                      ? "active"
                      : "")
                  }
                  aria-current={current && !links ? "page" : undefined}
                  aria-label={title}
                  title={title}
                  aria-expanded={links ? visible : undefined}
                  onClick={() => {
                    if (links) {
                      if (collapsed && !drawer) toggle();
                      if (!current && !links.some((link) => link.current))
                        open?.();
                      setExpanded(
                        visible && (!collapsed || drawer) ? "closed" : name,
                      );
                    } else {
                      setDrawer(false);
                      open?.();
                    }
                  }}
                >
                  <Icon name={name} />
                  <span>{title}</span>
                  {links && (
                    <Icon name={visible ? "caret-down" : "caret-right"} />
                  )}
                </button>
                {visible && links && (
                  <div className="submenu">
                    {links.map((l) => (
                      <button
                        key={l.title}
                        aria-current={l.current ? "page" : undefined}
                        onClick={() => {
                          setDrawer(false);
                          l.open();
                        }}
                      >
                        {l.title}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </nav>
  );
  return (
    <div className={"app " + (collapsed ? "mini" : "")}>
      <aside className="sidebar">
        <div className="side-head">
          <div className="logo-mark">
            {identity?.logo ? (
              <img
                src={identity.logo}
                alt=""
                className="shell-workspace-logo"
              />
            ) : (
              <Icon name="graduation-cap" bold />
            )}
          </div>
          <div>
            <div className="logo-name" title={workspace}>
              {workspace}
            </div>
            <div className="logo-sub">{role}</div>
          </div>
        </div>
        {nav}
        <button
          className="side-user"
          onClick={account}
          aria-label={t("Profile", "প্রোফাইল")}
        >
          <span className="avatar" aria-hidden>
            {name
              .trim()
              .split(/\s+/)
              .slice(0, 2)
              .map((part) => part[0])
              .join("")}
          </span>
          <span>
            {name}
            <small>{role}</small>
          </span>
          <Icon name="caret-up-down" />
        </button>
      </aside>
      <main className="main-col">
        <header className="topbar">
          <button
            className="icon-btn desktop"
            aria-label={t("Toggle sidebar", "সাইডবার")}
            onClick={toggle}
          >
            <Icon name="sidebar-simple" />
          </button>
          <button
            className="icon-btn mobile"
            aria-label={t("Open menu", "মেনু খুলুন")}
            onClick={() => setDrawer(true)}
          >
            <Icon name="list" />
          </button>
          <strong>{pageTitle ?? t("Dashboard", "ড্যাশবোর্ড")}</strong>
          <span className="chip amber">
            {offline ? t("Offline", "অফলাইন") : t("Demo", "ডেমো")}
          </span>
          <button
            className="search"
            onClick={search}
            aria-label={t("Search", "অনুসন্ধান")}
          >
            <Icon name="magnifying-glass" />
            <span>{t("Search schools, actions...", "স্কুল বা কাজ খুঁজুন")}</span>
            <kbd>Ctrl K</kbd>
          </button>
          {schoolSwitcher}
          <ThemeToggle />
          <div className="lang-switch">
            {["en", "bn"].map((l) => (
              <button
                key={l}
                className={(bn ? "bn" : "en") === l ? "on" : ""}
                onClick={() => change(l)}
              >
                {l === "en" ? "EN" : "বাংলা"}
              </button>
            ))}
          </div>
          <button
            className="icon-btn bell"
            onClick={alerts}
            aria-label={t("Notifications", "বিজ্ঞপ্তি")}
          >
            <Icon name="bell" />
            {unread && <b />}
          </button>
        </header>
        <div className="content">{children}</div>
      </main>
      <nav className="bottom">
        {shortcuts.map((s) => (
          <button
            key={s.name}
            onClick={s.open}
            aria-current={s.current ? "page" : undefined}
          >
            <Icon name={s.name} />
            {s.title}
          </button>
        ))}
        <button onClick={() => setDrawer(true)}>
          <Icon name="list" />
          {t("More", "আরও")}
        </button>
      </nav>
      {drawer && (
        <Modal title={workspace} close={() => setDrawer(false)} drawer>
          {nav}
        </Modal>
      )}
    </div>
  );
}
