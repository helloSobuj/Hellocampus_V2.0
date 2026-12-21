import { z } from "zod";
import {
  assignmentKey,
  type AcademicSession,
  type TeachingAssignment,
} from "./academic-data";
import { teacherId, type SchoolTeacher } from "./data";

export const weekdays: [string, string][] = [
  ["Sunday", "রবিবার"],
  ["Monday", "সোমবার"],
  ["Tuesday", "মঙ্গলবার"],
  ["Wednesday", "বুধবার"],
  ["Thursday", "বৃহস্পতিবার"],
  ["Friday", "শুক্রবার"],
  ["Saturday", "শনিবার"],
];

const slotSchema = z
  .object({
    id: z.string().min(1),
    day: z.number().int().min(0).max(6),
    period: z.number().int().min(1).max(20),
    start: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    end: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    grade: z.number().int(),
    section: z.string().min(1),
    subject: z.string().min(1),
    teacher: z.string().min(1),
    room: z.string().trim().min(1).max(50),
  })
  .refine((slot) => slot.start < slot.end);

const labelsSchema = z.object({
  group: z.tuple([z.string(), z.string()]),
  subject: z.tuple([z.string(), z.string()]),
  teacher: z.tuple([z.string(), z.string()]),
});
const publicationSchema = z.object({
  version: z.number().int(),
  draftRevision: z.number().int(),
  publishedAt: z.string().datetime(),
  slots: z.array(z.object({ slot: slotSchema, labels: labelsSchema })),
});
const routineSchema = z.object({
  draftRevision: z.number().int(),
  draft: z.array(slotSchema),
  published: publicationSchema.optional(),
});

export type RoutineSlot = z.infer<typeof slotSchema>;
export type Routine = z.infer<typeof routineSchema>;
export type RoutinePublication = z.infer<typeof publicationSchema>;
export type RoutineLabels = z.infer<typeof labelsSchema>;
export type RoutineConflict = "section" | "teacher" | "room";
export type RoutineIssue =
  "invalid" | "missing-assignment" | "empty" | "conflict" | "stale" | "storage";
export type RoutineChange =
  | { kind: "save"; slot: RoutineSlot }
  | { kind: "remove"; id: string }
  | { kind: "publish" };

export const emptyRoutine: Routine = { draftRevision: 0, draft: [] };

export function routineStorageKey(school: string) {
  return "hellocampus.demo-routine." + school;
}

export function readRoutines(school: string): Record<string, Routine> {
  try {
    const parsed = z
      .record(z.string(), routineSchema)
      .safeParse(
        JSON.parse(localStorage.getItem(routineStorageKey(school)) ?? "{}"),
      );
    return parsed.success ? parsed.data : {};
  } catch {
    return {};
  }
}

export function writeRoutines(
  school: string,
  routines: Record<string, Routine>,
) {
  localStorage.setItem(routineStorageKey(school), JSON.stringify(routines));
}

export function compareRoutineSlots(first: RoutineSlot, second: RoutineSlot) {
  return (
    first.day - second.day ||
    first.start.localeCompare(second.start) ||
    first.period - second.period ||
    first.id.localeCompare(second.id)
  );
}

export function routineConflicts(slots: RoutineSlot[]) {
  const conflicts = new Map<string, Set<RoutineConflict>>();
  const rooms = slots.map(({ room }) =>
    room.normalize("NFKC").trim().toLowerCase().replace(/\s+/g, " "),
  );
  slots.forEach((first, index) => {
    for (let next = index + 1; next < slots.length; next += 1) {
      const second = slots[next];
      if (
        first.day !== second.day ||
        first.start >= second.end ||
        second.start >= first.end
      )
        continue;
      const reasons: RoutineConflict[] = [];
      if (first.grade === second.grade && first.section === second.section)
        reasons.push("section");
      if (first.teacher === second.teacher) reasons.push("teacher");
      if (rooms[index] === rooms[next]) reasons.push("room");
      if (!reasons.length) continue;
      for (const { id } of [first, second]) {
        const current = conflicts.get(id) ?? new Set<RoutineConflict>();
        reasons.forEach((reason) => current.add(reason));
        conflicts.set(id, current);
      }
    }
  });
  return conflicts;
}

export function routineAssignment(
  session: AcademicSession,
  assignment: TeachingAssignment,
  teachers: SchoolTeacher[],
): RoutineLabels | undefined {
  const group = session.classes.find(({ grade }) => grade === assignment.grade);
  const section = group?.sections.find(
    ({ code }) => code === assignment.section,
  );
  const subject = session.subjects.find(
    ({ code }) => code === assignment.subject,
  );
  const teacher = teachers.find(
    (teacher) => teacherId(teacher) === assignment.teacher,
  );
  if (!group || !section || !subject || !teacher) return undefined;
  return {
    group: [group.name + " · " + section.name, group.bn + " · " + section.bn],
    subject: [subject.name, subject.bn],
    teacher: [teacher.name, teacher.bn],
  };
}

function labelsForSlot(
  session: AcademicSession,
  slot: RoutineSlot,
  teachers: SchoolTeacher[],
) {
  const assigned = session.assignments.find(
    (assignment) =>
      assignmentKey(assignment) === assignmentKey(slot) &&
      assignment.teacher === slot.teacher,
  );
  return assigned && routineAssignment(session, assigned, teachers);
}

export function changeRoutine(
  current: Routine,
  expectedRevision: number,
  change: RoutineChange,
  session: AcademicSession,
  teachers: SchoolTeacher[],
): Routine | RoutineIssue {
  if (current.draftRevision !== expectedRevision) return "stale";
  if (change.kind === "save") {
    const parsed = slotSchema.safeParse(change.slot);
    if (!parsed.success) return "invalid";
    const slot = parsed.data;
    if (!labelsForSlot(session, slot, teachers)) return "missing-assignment";
    const exists = current.draft.some((entry) => entry.id === slot.id);
    const draft = exists
      ? current.draft.map((entry) => (entry.id === slot.id ? slot : entry))
      : [...current.draft, slot];
    return { ...current, draftRevision: current.draftRevision + 1, draft };
  }
  if (change.kind === "remove") {
    return {
      ...current,
      draftRevision: current.draftRevision + 1,
      draft: current.draft.filter((slot) => slot.id !== change.id),
    };
  }
  if (!current.draft.length) return "empty";
  if (current.published?.draftRevision === current.draftRevision)
    return "stale";
  if (routineConflicts(current.draft).size) return "conflict";
  const slots = [];
  for (const slot of [...current.draft].sort(compareRoutineSlots)) {
    const labels = labelsForSlot(session, slot, teachers);
    if (!labels) return "missing-assignment";
    slots.push({ slot, labels });
  }
  return {
    ...current,
    published: {
      version: (current.published?.version ?? 0) + 1,
      draftRevision: current.draftRevision,
      publishedAt: new Date().toISOString(),
      slots,
    },
  };
}
