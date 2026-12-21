import { lazy, Suspense, useEffect, useState } from "react";
import { getSchools, type School } from "../platform/demo";
import { useLocale } from "../shared/ui";
import { SchoolApp } from "./SchoolApp";
import type { SchoolIdentity } from "./SchoolOverview";

const params = new URLSearchParams(location.search);
const schoolId = params.get("school");
const TeacherPortal = lazy(() => import("../teacher/TeacherPortal"));
const LearnerPortal = lazy(() => import("../learner/LearnerPortal"));
const role = params.get("role");
const learnerRole = role === "guardian" || role === "student" ? role : null;
const isRolePreview = role === "teacher" || learnerRole !== null;

export function SchoolEntry() {
  const { t } = useLocale();
  const [school, setSchool] = useState<School | null | undefined>(undefined);

  useEffect(() => {
    if (schoolId === null) return;
    let current = true;
    getSchools().then(
      (schools) => {
        if (current)
          setSchool(
            schools.find((entry) => String(entry.id) === schoolId) ?? null,
          );
      },
      () => {
        if (current) setSchool(null);
      },
    );
    return () => {
      current = false;
    };
  }, []);

  if (schoolId === null && !isRolePreview) return <SchoolApp />;
  if (schoolId !== null && school === undefined)
    return (
      <main className="content">
        <p role="status">{t("Loading school…", "স্কুল লোড হচ্ছে…")}</p>
      </main>
    );

  if (schoolId !== null && (!school || school.suspended)) {
    return (
      <main className="content">
        <section className="card school-entry-message">
          <h1>
            {school
              ? t("School is suspended", "স্কুলটি স্থগিত আছে")
              : t("School not found", "স্কুলটি পাওয়া যায়নি")}
          </h1>
          <a href="/superadmin#schools">
            {t("Back to schools", "স্কুলের তালিকায় ফিরুন")}
          </a>
        </section>
      </main>
    );
  }

  const identity: SchoolIdentity = school
    ? {
        id: String(school.id),
        name: school.name,
        adminName:
          school.profile?.adminName || t("School Admin", "স্কুল অ্যাডমিন"),
        brandColor: school.profile?.brandColor,
        logo: school.profile?.logo,
        contact: school.profile,
        preview: true,
      }
    : {
        id: "sample",
        name: t("Sunrise Model School", "সানরাইজ মডেল স্কুল"),
        adminName: t("Kamal Hossain", "কামাল হোসেন"),
        preview: false,
      };
  return isRolePreview ? (
    <Suspense
      fallback={
        <main className="content" role="status">
          {t("Loading portal…", "পোর্টাল লোড হচ্ছে…")}
        </main>
      }
    >
      {learnerRole ? (
        <LearnerPortal
          school={identity}
          role={learnerRole}
          previewStudentId={params.get("student") ?? undefined}
        />
      ) : (
        <TeacherPortal school={identity} />
      )}
    </Suspense>
  ) : (
    <SchoolApp identity={identity} />
  );
}
