import { SchoolLogo } from "./SchoolProfile";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { DataTable } from "../shared/DataTable";
import { Heading, Icon, Modal, useLocale } from "../shared/ui";
import { plans, downloadCsv, type School } from "./demo";
import { districts } from "./map/bangladesh";

export function Schools({
  schools,
  district,
  clearDistrict,
  filter,
  setFilter,
  update,
  selectSchool,
  query,
  setQuery,
  title,
  lockedFilter = false,
}: {
  title?: string;
  lockedFilter?: boolean;
  query: string;
  setQuery: (v: string) => void;
  schools: School[];
  district: string;
  clearDistrict: () => void;
  filter: string;
  setFilter: (v: string) => void;
  update: (school: School) => boolean;
  selectSchool: (school: School) => void;
}) {
  const { t, num, bn } = useLocale();
  const selectedDistrict = districts.find((entry) => entry.name === district);

  const [action, setAction] = useState<{
    mode: "edit" | "status";
    school: School;
  }>();
  const list = useMemo(
    () =>
      schools.filter(
        (s) =>
          (!district || district === s.district) &&
          (!filter ||
            filter === s.plan ||
            filter === (s.suspended ? "suspended" : "active")) &&
          [s.name, s.city, s.district, s.id]
            .join(" ")
            .toLowerCase()
            .includes(query.trim().toLowerCase()),
      ),
    [schools, district, filter, query],
  );
  const status = (s: School) =>
    s.suspended ? t("Suspended", "স্থগিত") : t("Active", "সক্রিয়");
  const toggle = (s: School) =>
    s.suspended ? t("Reactivate", "পুনরায় চালু") : t("Suspend", "স্থগিত করুন");
  const label = t("School", "স্কুল");
  const users = t("Users", "ব্যবহারকারী");
  const plan = t("Plan", "প্ল্যান");
  const state = t("Status", "অবস্থা");
  const view = t("View details", "বিবরণ");
  const edit = t("Edit school", "সম্পাদনা");
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
    reset,
  } = useForm<Pick<School, "name" | "plan">>();
  const current = action?.school;
  return (
    <section className="card wide" id="schools">
      <Heading
        name="buildings"
        title={title ?? t("Recent schools", "সাম্প্রতিক স্কুল")}
      >
        {!lockedFilter && (
          <select
            aria-label={t("Filter schools", "স্কুল ফিল্টার")}
            className="compact"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="">{t("All schools", "সব স্কুল")}</option>
            <option value="active">{t("Active", "সক্রিয়")}</option>
            <option value="suspended">{t("Suspended", "স্থগিত")}</option>
            {plans.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        )}
      </Heading>
      {district && (
        <a className="link" href="#school-map">
          {t("District", "জেলা")} ·{" "}
          {bn ? (selectedDistrict?.bangla ?? district) : district}
        </a>
      )}
      <input
        className="input"
        type="search"
        aria-label={t("Search schools", "স্কুল খুঁজুন")}
        placeholder={t(
          "Search by name, district or ID",
          "নাম, জেলা বা আইডি খুঁজুন",
        )}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <DataTable
        data={list}
        identify={(s) => s.name}
        clear={() => {
          clearDistrict();
          if (!lockedFilter) setFilter("");
          setQuery("");
        }}
        columns={[
          {
            accessorKey: "name",
            header: label,
            cell: ({ row: { original: s } }) => (
              <button className="identity" onClick={() => selectSchool(s)}>
                <SchoolLogo school={s} />
                <span>
                  {s.name}
                  <small>
                    {s.city} · #{num(s.id)}
                  </small>
                </span>
              </button>
            ),
          },
          { accessorKey: "plan", header: plan },
          {
            accessorKey: "users",
            header: users,
            cell: (info) => num(Number(info.getValue())),
          },
          {
            accessorKey: "suspended",
            header: state,
            cell: ({ row: { original: s } }) => (
              <span className={"chip " + (s.suspended ? "rose" : "green")}>
                {status(s)}
              </span>
            ),
          },
        ]}
        actions={(school) => [
          [view, () => selectSchool(school)],
          [
            edit,
            () => {
              reset({ name: school.name, plan: school.plan });
              setAction({ mode: "edit", school });
            },
          ],
          [toggle(school), () => setAction({ mode: "status", school })],
        ]}
        exportRows={(rows) =>
          downloadCsv(
            [
              ["ID", label, plan, users, state],
              ...rows.map((s) => [s.id, s.name, s.plan, s.users, status(s)]),
            ],
            "schools",
          )
        }
      />
      {current && (
        <Modal
          title={action.mode === "edit" ? edit : toggle(current)}
          close={() => setAction(undefined)}
        >
          {action.mode === "edit" ? (
            <form
              onSubmit={handleSubmit((values) => {
                const parsed = z
                  .string()
                  .trim()
                  .min(2)
                  .max(100)
                  .safeParse(values.name);
                if (!parsed.success)
                  return setError("name", {
                    message: t("Use 2–100 characters", "২–১০০ অক্ষর লিখুন"),
                  });
                if (update({ ...current, ...values, name: parsed.data }))
                  setAction(undefined);
              })}
            >
              <label>
                {label}
                <input className="input" {...register("name")} />
              </label>
              <span role="alert">{errors.name?.message}</span>
              <label>
                {plan}
                <select className="input" {...register("plan")}>
                  {plans.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </label>
              <button className="btn-primary">
                <Icon name="floppy-disk" />
                {t("Save changes", "সংরক্ষণ করুন")}
              </button>
            </form>
          ) : (
            <>
              <h3>{current.name}</h3>
              <p>
                {current.city} · #{num(current.id)} · {current.plan}
              </p>
              <p>
                {users} · {num(current.users)} · {status(current)}
              </p>
              {action.mode === "status" && (
                <>
                  <p>
                    {current.suspended
                      ? t(
                          "Restore access for this school?",
                          "স্কুলটির প্রবেশাধিকার ফিরিয়ে দেবেন?",
                        )
                      : t(
                          "Pause access for all users of this school?",
                          "এই স্কুলের সবার প্রবেশাধিকার স্থগিত করবেন?",
                        )}
                  </p>
                  <button
                    className="btn-primary"
                    onClick={() => {
                      if (update({ ...current, suspended: !current.suspended }))
                        setAction(undefined);
                    }}
                  >
                    {toggle(current)}
                  </button>
                </>
              )}
            </>
          )}
        </Modal>
      )}
    </section>
  );
}
