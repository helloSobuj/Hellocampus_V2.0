import { z } from "zod";
import { studentsData } from "../school/data";

export const demoDate = "2026-12-08";
export const assignments = [
  { id: "9A", grade: 9, section: "A", bangla: "৯ম ক", room: "204" },
  { id: "8B", grade: 8, section: "B", bangla: "৮ম খ", room: "102" },
] as const;
export type Assignment = (typeof assignments)[number];

export const lessons = [
  { day: 0, time: "09:40", group: "9A" },
  { day: 1, time: "10:50", group: "8B" },
  { day: 2, time: "08:50", group: "9A" },
  { day: 2, time: "11:40", group: "8B" },
  { day: 3, time: "09:40", group: "8B" },
  { day: 4, time: "10:50", group: "9A" },
] as const;

export const notices = [
  {
    id: "exam",
    en: "Submit term marks by 20 December",
    bn: "২০ ডিসেম্বরের মধ্যে টার্মের নম্বর জমা দিন",
    date: "2026-12-08",
  },
  {
    id: "meeting",
    en: "Class 9 guardian meeting on 15 December",
    bn: "১৫ ডিসেম্বর নবম শ্রেণির অভিভাবক সভা",
    date: "2026-12-07",
  },
];

export function rosterFor(assignment: Assignment) {
  return studentsData
    .filter(
      (student) =>
        student.cls === assignment.grade && student.sec === assignment.section,
    )
    .sort((first, second) => first.roll - second.roll);
}

const recordSchema = z.object({
  homework: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      instructions: z.string(),
      group: z.enum(["9A", "8B"]),
      due: z.string(),
      published: z.boolean(),
    }),
  ),
  marks: z.record(z.string(), z.number().min(0).max(100)),
});

export type TeacherRecords = z.infer<typeof recordSchema>;
export type Homework = TeacherRecords["homework"][number];

function key(school: string) {
  return "hellocampus.teacher-demo." + school;
}
export function readTeacherRecords(school: string): TeacherRecords {
  try {
    const parsed = recordSchema.safeParse(
      JSON.parse(localStorage.getItem(key(school)) ?? "null"),
    );
    if (parsed.success) return parsed.data;
  } catch {
    // Storage may be unavailable in a private browser.
  }
  return { homework: [], marks: {} };
}

export function writeTeacherRecords(
  school: string,
  update: (latest: TeacherRecords) => TeacherRecords,
) {
  const records = update(readTeacherRecords(school));
  localStorage.setItem(key(school), JSON.stringify(records));
  return records;
}
