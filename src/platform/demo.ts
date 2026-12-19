import { z } from "zod";

export const plans = ["Professional", "Basic", "Enterprise", "Free"] as const;
export type Plan = (typeof plans)[number];
const profileSchema = z.object({
  type: z.string(),
  code: z.string(),
  address: z.string(),
  phone: z.string(),
  email: z.string(),
  brandColor: z.string().regex(/^#[0-9a-f]{6}$/i),
  logo: z.string().startsWith("data:image/png;base64,").optional(),
  adminName: z.string(),
  adminEmail: z.string(),
  adminPhone: z.string(),
});
const schoolSchema = z.object({
  id: z.number().int().positive(),
  name: z.string(),
  city: z.string(),
  district: z.string(),
  plan: z.enum(plans),
  users: z.number(),
  suspended: z.boolean(),
  profile: profileSchema.optional(),
});
export type School = z.infer<typeof schoolSchema>;
export type SchoolDraft = Pick<
  School,
  "name" | "city" | "district" | "plan"
> & {
  profile: z.infer<typeof profileSchema>;
};
const names = [
  "Sunrise Model School",
  "Greenfield Academy",
  "Scholars College",
  "Maple Leaf School",
  "Oxford Public School",
  "Riverdale Academy",
  "Hillview High School",
  "Central Girls School",
];
const cities = [
  "Dhaka",
  "Chattogram",
  "Sylhet",
  "Rajshahi",
  "Khulna",
  "Barishal",
  "Rangpur",
  "Cumilla",
];
const schools: School[] = Array.from({ length: 128 }, (_, i) => {
  const group = Math.floor(i / names.length);
  const rank = (i * 53) % 128;
  const location = cities[(group + i) % cities.length];
  return {
    id: 128 - i,
    name: names[i % 8] + (group ? " · Campus " + (group + 1) : ""),
    city: location,
    district: location,
    plan: plans[rank < 54 ? 0 : rank < 92 ? 1 : rank < 116 ? 2 : 3],
    users: 125 + ((i * 137) % 850),
    suspended: i % 23 === 3,
  };
});
const storageKey = "hellocampus.demo-school-records";

function savedSchools() {
  const saved = localStorage.getItem(storageKey);
  return saved ? schoolSchema.array().parse(JSON.parse(saved)) : [];
}

export async function getSchools() {
  const records = new Map(schools.map((school) => [school.id, school]));
  for (const school of savedSchools()) records.set(school.id, school);
  return [...records.values()].sort((a, b) => b.id - a.id);
}

export function saveSchool(schoolOrDraft: School | SchoolDraft) {
  const records = savedSchools();
  const school: School =
    "id" in schoolOrDraft
      ? schoolOrDraft
      : {
          ...schoolOrDraft,
          id:
            Math.max(schools.length, ...records.map((record) => record.id)) + 1,
          users: 0,
          suspended: false,
        };
  localStorage.setItem(
    storageKey,
    JSON.stringify([
      school,
      ...records.filter((record) => record.id !== school.id),
    ]),
  );
  return school;
}
export const revenue = [
  82, 93, 88, 113, 109, 136, 129, 154, 149, 175, 168, 192, 202, 213, 204, 234,
  226, 258, 247, 290, 279, 318, 309, 352,
].map((v) => v * 1000);
export const tickets = [
  "Invoice download failed",
  "Domain verification",
  "SMS delivery delay",
  "Plan upgrade request",
  "Android login issue",
  "Report permissions",
  "Storage quota",
  "Billing correction",
  "Plugin activation",
  "Change school name",
  "Push delivery",
  "Renewal date",
];
export const activities = [
  [
    "buildings",
    "green",
    "New school joined",
    "নতুন স্কুল যোগ দিয়েছে",
    "Sunrise Model School",
    "5m",
  ],
  [
    "arrows-clockwise",
    "blue",
    "Subscription renewed",
    "সাবস্ক্রিপশন নবায়ন",
    "Greenfield Academy",
    "28m",
  ],
  [
    "headset",
    "amber",
    "Support ticket opened",
    "সাপোর্ট টিকিট খোলা হয়েছে",
    "Scholars College",
    "1h",
  ],
  [
    "puzzle-piece",
    "violet",
    "Library plugin activated",
    "লাইব্রেরি প্লাগইন চালু",
    "Maple Leaf School",
    "2h",
  ],
  [
    "credit-card",
    "green",
    "Payment received",
    "পেমেন্ট পাওয়া গেছে",
    "Oxford Public School",
    "3h",
  ],
];
export function downloadCsv(rows: (string | number)[][], name: string) {
  const csv = rows
    .map((row) =>
      row
        .map((value) => {
          const raw = String(value);
          const safe = /^\s*[=+@-]/.test(raw) ? "'" + raw : raw;
          return '"' + safe.replaceAll('"', '""') + '"';
        })
        .join(","),
    )
    .join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" }),
  );
  link.download = name + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
