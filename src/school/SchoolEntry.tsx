import { useEffect, useState } from "react";
import { getSchools, type School } from "../platform/demo";
import { useLocale } from "../shared/ui";
import { SchoolApp } from "./SchoolApp";

const schoolId = new URLSearchParams(location.search).get("school");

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

  if (schoolId === null) return <SchoolApp />;
  if (school === undefined)
    return (
      <main className="content">
        <p role="status">{t("Loading school…", "স্কুল লোড হচ্ছে…")}</p>
      </main>
    );

  if (!school || school.suspended) {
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

  return (
    <SchoolApp
      identity={{
        id: String(school.id),
        name: school.name,
        adminName:
          school.profile?.adminName || t("School Admin", "স্কুল অ্যাডমিন"),
        brandColor: school.profile?.brandColor,
        logo: school.profile?.logo,
        contact: school.profile,
        preview: true,
      }}
    />
  );
}
