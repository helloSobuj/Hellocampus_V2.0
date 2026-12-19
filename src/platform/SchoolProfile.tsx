import { Heading, Icon, useLocale } from "../shared/ui";
import type { School } from "./demo";
import { districts } from "./map/bangladesh";
import "./school-management.css";

export function SchoolLogo({
  school,
}: {
  school: Pick<School, "name" | "profile">;
}) {
  return (
    <span className="avatar school-logo">
      {school.profile?.logo ? (
        <img src={school.profile.logo} alt="" />
      ) : (
        school.name
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((part) => part[0])
          .join("")
      )}
    </span>
  );
}

export function SchoolProfile({
  school,
  showAll,
}: {
  school: School;
  showAll: () => void;
}) {
  const { t, num, bn } = useLocale();
  const { profile } = school;
  const district = districts.find((entry) => entry.name === school.district);
  const districtLabel = bn
    ? (district?.bangla ?? school.district)
    : school.district;
  const missing = t("Not provided", "দেওয়া হয়নি");

  const groups = [
    {
      title: t("School information", "স্কুলের তথ্য"),
      icon: "buildings",
      fields: [
        [t("School ID", "স্কুল আইডি"), "#" + num(school.id)],
        [
          t("School type", "স্কুলের ধরন"),
          profile
            ? schoolTypes.find((type) => type.id === profile.type)?.[
                bn ? "bangla" : "english"
              ]
            : undefined,
        ],
        [t("EIIN / school code", "EIIN / স্কুল কোড"), profile?.code],
        [t("Subscription", "সাবস্ক্রিপশন"), school.plan],
        [t("Users", "ব্যবহারকারী"), num(school.users)],
        [t("District", "জেলা"), districtLabel],
        [t("Area / upazila", "এলাকা / উপজেলা"), school.city],
        [t("Full address", "পূর্ণ ঠিকানা"), profile?.address],
        [t("School phone", "স্কুলের ফোন"), profile?.phone],
        [t("School email", "স্কুলের ইমেইল"), profile?.email],
      ],
    },
    {
      title: t("School admin login", "স্কুল অ্যাডমিন লগইন"),
      icon: "user-circle",
      fields: [
        [t("Admin name", "অ্যাডমিনের নাম"), profile?.adminName],
        [t("Login email", "লগইন ইমেইল"), profile?.adminEmail],
        [t("Admin phone", "অ্যাডমিনের ফোন"), profile?.adminPhone],
        [
          t("Account status", "অ্যাকাউন্টের অবস্থা"),
          profile ? t("Pending activation", "সক্রিয়করণ বাকি") : undefined,
        ],
      ],
    },
  ];

  return (
    <div className="school-profile">
      <button type="button" className="school-back" onClick={showAll}>
        <Icon name="arrow-left" /> {t("All schools", "সব স্কুল")}
      </button>
      <section
        className="card school-profile-header"
        style={
          profile
            ? { borderInlineStart: "4px solid " + profile.brandColor }
            : undefined
        }
      >
        <SchoolLogo school={school} />
        <div>
          <h1>{school.name}</h1>
          <p>
            {districtLabel} · {school.plan}
          </p>
        </div>
        <span className={"chip " + (school.suspended ? "rose" : "green")}>
          {school.suspended ? t("Suspended", "স্থগিত") : t("Active", "সক্রিয়")}
        </span>
      </section>
      {!school.suspended && (
        <a
          className="btn-primary school-preview-link"
          href={`/school.html?school=${school.id}`}
        >
          <Icon name="arrow-square-out" />{" "}
          {t("Preview School Admin", "স্কুল অ্যাডমিন প্রিভিউ")}
        </a>
      )}
      <div className="school-profile-grid">
        {groups.map((group) => (
          <section className="card" key={group.icon}>
            <Heading name={group.icon} title={group.title} />
            <dl className="school-details">
              {group.fields.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value || missing}</dd>
                </div>
              ))}
              {group.icon === "buildings" && (
                <div>
                  <dt>{t("Brand color", "ব্র্যান্ডের রং")}</dt>
                  <dd>
                    {profile?.brandColor && (
                      <span
                        className="school-color-swatch"
                        style={{ backgroundColor: profile.brandColor }}
                      />
                    )}
                    {profile?.brandColor || missing}
                  </dd>
                </div>
              )}
            </dl>
          </section>
        ))}
      </div>
    </div>
  );
}

export const schoolTypes = [
  { id: "primary", english: "Primary school", bangla: "প্রাথমিক বিদ্যালয়" },
  { id: "secondary", english: "Secondary school", bangla: "মাধ্যমিক বিদ্যালয়" },
  { id: "college", english: "School and college", bangla: "স্কুল ও কলেজ" },
  { id: "madrasa", english: "Madrasa", bangla: "মাদ্রাসা" },
  { id: "other", english: "Other", bangla: "অন্যান্য" },
];
