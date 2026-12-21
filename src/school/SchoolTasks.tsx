import { Icon, Tile, useLocale } from "../shared/ui";
import { stuClsLabel } from "./lists";
import { SchoolTable } from "./SchoolTable";

export function SchoolTasks({
  dateLabel,
  tasks,
}: {
  dateLabel: string;
  tasks: {
    icon: string;
    tone: string;
    label: string;
    count: number;
    open: () => void;
  }[];
}) {
  const { t, num } = useLocale();
  return (
    <section
      className="card school-ops-card school-tasks"
      aria-labelledby="school-tasks-title"
    >
      <div className="card-head">
        <Tile name="list-checks" />
        <div>
          <h2 className="card-title" id="school-tasks-title">
            {t("Today's tasks", "আজকের করণীয়")}
          </h2>
          <p className="card-sub">{dateLabel}</p>
        </div>
      </div>
      <ul className="school-task-grid">
        {tasks.map(({ icon, tone, label, count, open }) => (
          <li key={icon}>
            <button type="button" onClick={open}>
              <Tile name={icon} tone={tone} />
              <span>
                <strong>{label}</strong>
                <small>{num(count)}</small>
              </span>
              <Icon name="caret-right" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function PendingAttendance({
  dateLabel,
  pendingSections,
  navigate,
  openAttendance,
}: {
  dateLabel: string;
  pendingSections: { cls: number; sec: string }[];
  navigate: (route: string) => void;
  openAttendance: (cls: number, sec: string) => void;
}) {
  const { t, bn } = useLocale();
  return (
    <section className="card school-ops-card">
      <div className="school-ops-heading">
        <div className="card-head">
          <Tile name="clipboard-text" />
          <div>
            <h2 className="card-title">
              {t("Attendance pending", "যেসব শাখার হাজিরা বাকি")}
            </h2>
            <p className="card-sub">{dateLabel}</p>
          </div>
        </div>
        <button
          type="button"
          className="school-quick-action"
          onClick={() => navigate("attendance")}
        >
          <Icon name="arrow-left" />{" "}
          {t("Attendance overview", "হাজিরার সারসংক্ষেপ")}
        </button>
      </div>
      <SchoolTable
        label={t("Attendance pending", "যেসব শাখার হাজিরা বাকি")}
        rows={pendingSections}
        rowKey={({ cls, sec }) => cls + "-" + sec}
        columns={[
          {
            label: t("Class & section", "শ্রেণি ও শাখা"),
            render: (group) => stuClsLabel(group, bn),
          },
          {
            label: t("Action", "অ্যাকশন"),
            render: ({ cls, sec }) => (
              <button
                type="button"
                className="school-quick-action"
                onClick={() => openAttendance(cls, sec)}
              >
                {t("Take attendance", "হাজিরা নিন")}
              </button>
            ),
          },
        ]}
        empty={t(
          "Attendance is saved for all demo sections today.",
          "আজ সব ডেমো শাখার হাজিরা সংরক্ষিত হয়েছে।",
        )}
      />
    </section>
  );
}
