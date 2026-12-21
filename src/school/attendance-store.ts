export const statuses = ["present", "absent", "late"] as const;
export type Status = (typeof statuses)[number];
type Register = Record<string, Status>;

function storageKey(schoolId: string) {
  return "hellocampus.demo-attendance." + schoolId;
}

function isStatus(value: unknown): value is Status {
  return value === "present" || value === "absent" || value === "late";
}

export function loadAttendance(schoolId: string): Register {
  try {
    const value: unknown = JSON.parse(
      localStorage.getItem(storageKey(schoolId)) ?? "{}",
    );
    if (!value || typeof value !== "object") return {};
    return Object.fromEntries(
      Object.entries(value).filter((entry): entry is [string, Status] =>
        isStatus(entry[1]),
      ),
    );
  } catch {
    return {};
  }
}

export function saveAttendance(schoolId: string, entries: Register) {
  localStorage.setItem(
    storageKey(schoolId),
    JSON.stringify({
      ...loadAttendance(schoolId),
      ...entries,
    }),
  );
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
