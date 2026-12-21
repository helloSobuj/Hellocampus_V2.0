import { z } from "zod";

export const statuses = ["present", "absent", "late"] as const;
const statusSchema = z.enum(statuses);
export type Status = (typeof statuses)[number];

const correctionSchema = z.object({
  id: z.string(),
  key: z.string(),
  before: statusSchema,
  after: statusSchema,
  reason: z.string(),
  at: z.string().datetime(),
  editor: z.object({
    name: z.string(),
    role: z.enum(["school-admin", "teacher"]),
  }),
});
export type AttendanceCorrection = z.infer<typeof correctionSchema>;
export type AttendanceRegister = Partial<Record<string, Status>>;
type AttendanceLedger = {
  register: AttendanceRegister;
  corrections: AttendanceCorrection[];
};
export type AttendanceChange = {
  key: string;
  before: Status | undefined;
  after: Status;
};
export type AttendanceIssue = "reason" | "stale" | "storage";

export const maxCorrectionReason = 500;

export function attendanceStorageKey(schoolId: string) {
  return "hellocampus.demo-attendance." + schoolId;
}

export function readAttendanceLedger(schoolId: string): AttendanceLedger {
  try {
    const value: unknown = JSON.parse(
      localStorage.getItem(attendanceStorageKey(schoolId)) ?? "{}",
    );
    if (value && typeof value === "object") {
      const current = "register" in value ? value.register : value;
      const register =
        current && typeof current === "object"
          ? Object.fromEntries(
              Object.entries(current).flatMap(([key, status]) => {
                const parsed = statusSchema.safeParse(status);
                return parsed.success ? [[key, parsed.data]] : [];
              }),
            )
          : {};
      const corrections =
        "corrections" in value && Array.isArray(value.corrections)
          ? value.corrections.flatMap((item) => {
              const parsed = correctionSchema.safeParse(item);
              return parsed.success ? [parsed.data] : [];
            })
          : [];
      return { register, corrections };
    }
  } catch {
    return { register: {}, corrections: [] };
  }
  return { register: {}, corrections: [] };
}

export function loadAttendance(schoolId: string) {
  return readAttendanceLedger(schoolId).register;
}

export function saveAttendance(
  schoolId: string,
  entries: AttendanceChange[],
  editor: AttendanceCorrection["editor"],
  reason: string,
): { ledger: AttendanceLedger; issue?: AttendanceIssue } {
  const current = readAttendanceLedger(schoolId);
  const changed = entries.filter(
    ({ key, after }) => current.register[key] !== after,
  );
  if (!changed.length) return { ledger: current };
  if (changed.some(({ key, before }) => current.register[key] !== before)) {
    return { ledger: current, issue: "stale" };
  }
  const note = reason.trim();
  const corrections = changed.flatMap(({ key, before, after }) =>
    before ? [{ key, before, after }] : [],
  );
  if (corrections.length && (!note || note.length > maxCorrectionReason)) {
    return { ledger: current, issue: "reason" };
  }

  const at = new Date().toISOString();
  const next: AttendanceLedger = {
    register: {
      ...current.register,
      ...Object.fromEntries(changed.map(({ key, after }) => [key, after])),
    },
    corrections: [
      ...corrections.map((entry) => ({
        ...entry,
        id: crypto.randomUUID(),
        at,
        editor,
        reason: note,
      })),
      ...current.corrections,
    ],
  };
  localStorage.setItem(attendanceStorageKey(schoolId), JSON.stringify(next));
  return { ledger: next };
}

export function attendanceKey(
  date: string,
  grade: number,
  section: string,
  roll: number,
) {
  return [date, grade, section, roll].join("-");
}

export function studentAttendanceKey(
  date: string,
  student: { id?: string; cls: number; sec: string; roll: number },
) {
  return student.id
    ? date + "-" + student.id
    : attendanceKey(date, student.cls, student.sec, student.roll);
}
