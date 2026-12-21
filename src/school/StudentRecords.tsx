import { Icon, Tile, useLocale } from "../shared/ui";
import { type AttendanceRegister, type Status } from "./attendance-store";
import { paymentsData, type SchoolStudent } from "./data";
import { getSchoolPhoto, type SchoolPhotos } from "./detail-photos";
import { studentId } from "./detail-records";
import { stuClsLabel, toBn } from "./lists";
import { getDueFees } from "./school-operations";
import { SchoolAvatar } from "./SchoolDetails";
import { SchoolTable } from "./SchoolTable";

type Navigate = (route: string) => void;

function StudentName({
  student,
  photos,
  navigate,
  rosterLabel,
}: {
  student: SchoolStudent;
  photos: SchoolPhotos;
  navigate: Navigate;
  rosterLabel?: string;
}) {
  const { t, num } = useLocale();
  const id = studentId(student);
  const name = t(student.name, student.bn);
  return (
    <div className="school-table-person">
      <SchoolAvatar
        name={name}
        photo={getSchoolPhoto(photos, "student-" + id)}
      />
      <button
        className="school-record-link"
        type="button"
        onClick={() => navigate("students/details/" + id)}
      >
        {name}
        {rosterLabel && (
          <small className="school-roster-mobile">
            {rosterLabel} · {t("Roll", "রোল")} {num(student.roll)}
          </small>
        )}
        {student.sch && <small>{t("Scholarship", "বৃত্তিপ্রাপ্ত")}</small>}
      </button>
    </div>
  );
}

export function StudentTable({
  students,
  classLabel,
  photos,
  navigate,
}: {
  students: SchoolStudent[];
  classLabel: (student: SchoolStudent) => string;
  photos: SchoolPhotos;
  navigate: Navigate;
}) {
  const { t, num } = useLocale();
  return (
    <SchoolTable
      label={t("Student directory", "শিক্ষার্থী তালিকা")}
      rows={students}
      rowKey={studentId}
      columns={[
        {
          label: t("Student", "শিক্ষার্থী"),
          render: (student) => (
            <StudentName
              student={student}
              photos={photos}
              navigate={navigate}
              rosterLabel={classLabel(student)}
            />
          ),
        },
        {
          label: t("Class & section", "শ্রেণি ও শাখা"),
          className: "school-column-desktop",
          render: classLabel,
        },
        {
          label: t("Roll", "রোল"),
          className: "school-column-desktop",
          render: (student) => num(student.roll),
        },
        {
          label: t("Attendance", "উপস্থিতি"),
          render: (student) => (student.id ? "—" : num(student.att) + "%"),
        },
      ]}
      actions={(student) => ({
        label: t("Actions for ", "অ্যাকশন ") + t(student.name, student.bn),
        items: [
          [
            t("View profile", "প্রোফাইল দেখুন"),
            () => navigate("students/details/" + studentId(student)),
          ],
          [
            t("View attendance", "হাজিরা দেখুন"),
            () =>
              navigate(
                "students/details/" + studentId(student) + "/attendance",
              ),
          ],
          [
            t("View fees", "ফি দেখুন"),
            () => navigate("students/details/" + studentId(student) + "/fees"),
          ],
        ],
      })}
      empty={t(
        "No students match these filters.",
        "এই ফিল্টারে কোনো শিক্ষার্থী মেলেনি।",
      )}
    />
  );
}

export function OutstandingFees({
  students,
  photos,
  navigate,
}: {
  students: SchoolStudent[];
  photos: SchoolPhotos;
  navigate: Navigate;
}) {
  const { t, num, bn } = useLocale();
  return (
    <section className="card school-ops-card">
      <div className="school-ops-heading">
        <div className="card-head">
          <Tile name="wallet" tone="amber" />
          <h2 className="card-title">{t("Outstanding fees", "বকেয়া ফি")}</h2>
        </div>
        <button
          type="button"
          className="school-quick-action"
          onClick={() => navigate("fees")}
        >
          <Icon name="arrow-left" /> {t("Fees overview", "ফি সারসংক্ষেপ")}
        </button>
      </div>
      <SchoolTable
        label={t("Outstanding fees", "বকেয়া ফি")}
        rows={getDueFees(students)}
        rowKey={({ student }) => studentId(student)}
        columns={[
          {
            label: t("Student", "শিক্ষার্থী"),
            render: ({ student }) => (
              <StudentName
                student={student}
                photos={photos}
                navigate={navigate}
              />
            ),
          },
          {
            label: t("Class & section", "শ্রেণি ও শাখা"),
            render: ({ student }) => stuClsLabel(student, bn),
          },
          {
            label: t("Outstanding", "বকেয়া"),
            render: ({ amount }) => "৳" + num(amount),
          },
        ]}
        actions={({ student }) => ({
          label: t("Actions for ", "অ্যাকশন ") + t(student.name, student.bn),
          items: [
            [
              t("View fees", "ফি দেখুন"),
              () =>
                navigate("students/details/" + studentId(student) + "/fees"),
            ],
          ],
        })}
        empty={t(
          "No outstanding fees in the demo records.",
          "ডেমো রেকর্ডে বকেয়া ফি নেই।",
        )}
      />
    </section>
  );
}

export function StudentHistory({
  student,
  photos,
  kind,
  attendance,
  navigate,
}: {
  student: SchoolStudent;
  photos: SchoolPhotos;
  kind: "attendance" | "fees";
  attendance: AttendanceRegister;
  navigate: Navigate;
}) {
  const { t, num, bn } = useLocale();
  const id = studentId(student);
  const name = t(student.name, student.bn);
  const heading =
    kind === "attendance"
      ? t("Attendance records", "হাজিরার রেকর্ড")
      : t("Fee records", "ফি রেকর্ড");
  const suffix = "-" + id;
  const records = Object.entries(attendance)
    .flatMap(([key, status]) =>
      status && key.slice(10) === suffix ? [[key, status] as const] : [],
    )
    .sort(([a], [b]) => b.localeCompare(a));
  const due = getDueFees([student])[0];
  const payments = paymentsData.filter((payment) => payment.studentId === id);
  const statusLabels: Record<Status, [string, string]> = {
    present: ["Present", "উপস্থিত"],
    absent: ["Absent", "অনুপস্থিত"],
    late: ["Late", "দেরি"],
  };
  return (
    <section className="card school-detail-page">
      <button
        type="button"
        className="school-detail-back"
        onClick={() => navigate("students/details/" + id)}
      >
        <Icon name="arrow-left" /> {t("Back to profile", "প্রোফাইলে ফিরুন")}
      </button>
      <header className="school-detail-heading">
        <SchoolAvatar
          name={name}
          photo={getSchoolPhoto(photos, "student-" + id)}
          big
        />
        <div>
          <h1>{heading}</h1>
          <p>
            {name} · {stuClsLabel(student, bn)} · {t("Roll", "রোল")}{" "}
            {num(student.roll)}
          </p>
        </div>
      </header>
      {kind === "attendance" ? (
        <SchoolTable
          label={heading}
          rows={records}
          rowKey={([key]) => key}
          columns={[
            {
              label: t("Date", "তারিখ"),
              render: ([key]) => {
                const date = key.slice(0, -suffix.length);
                return new Date(date + "T00:00:00Z").toLocaleDateString(
                  bn ? "bn-BD" : "en-GB",
                  { dateStyle: "medium", timeZone: "UTC" },
                );
              },
            },
            {
              label: t("Status", "অবস্থা"),
              render: ([, status]) => t(...statusLabels[status]),
            },
          ]}
          empty={t(
            "No saved attendance for this student.",
            "এই শিক্ষার্থীর সংরক্ষিত হাজিরা নেই।",
          )}
        />
      ) : (
        <>
          <dl className="school-detail-fields">
            <div>
              <dt>{t("Outstanding fees", "বকেয়া ফি")}</dt>
              <dd>
                {due
                  ? "৳" + num(due.amount)
                  : t("None in demo records", "ডেমো রেকর্ডে নেই")}
              </dd>
            </div>
          </dl>
          <SchoolTable
            label={t("Payments", "পেমেন্ট")}
            rows={payments}
            rowKey={(payment) => payment.time}
            columns={[
              {
                label: t("Amount", "পরিমাণ"),
                render: (payment) => (bn ? toBn(payment.amt) : payment.amt),
              },
              {
                label: t("Method", "পদ্ধতি"),
                render: (payment) => payment.method,
              },
              {
                label: t("Receipt", "রসিদ"),
                render: (payment) => (
                  <button
                    type="button"
                    className="school-record-link"
                    onClick={() =>
                      navigate(
                        "fees/details/payment-" +
                          (paymentsData.indexOf(payment) + 1),
                      )
                    }
                  >
                    {t("View receipt", "রসিদ দেখুন")}
                  </button>
                ),
              },
            ]}
            empty={t(
              "No payments in the demo records.",
              "ডেমো রেকর্ডে কোনো পেমেন্ট নেই।",
            )}
          />
        </>
      )}
    </section>
  );
}
