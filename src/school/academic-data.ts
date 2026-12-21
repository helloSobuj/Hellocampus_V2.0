import {
  bnCls,
  bnSec,
  studentsData,
  studentsSectionData,
  type SchoolStudent,
} from "./data";

export const demoYear = 2026;

export type AcademicSection = {
  code: string;
  name: string;
  bn: string;
  room: string;
};

export type AcademicClass = {
  grade: number;
  name: string;
  bn: string;
  sections: AcademicSection[];
};

export type Subject = { code: string; name: string; bn: string };

export type TeachingAssignment = {
  grade: number;
  section: string;
  subject: string;
  teacher: string;
};

export type AcademicSession = {
  year: number;
  classes: AcademicClass[];
  subjects: Subject[];
  assignments: TeachingAssignment[];
};

export type Enrollment = {
  admissionId: string;
  year: number;
  grade: number;
  section: string;
  roll: number;
  name: string;
  guardian: string;
  phone: string;
};

export type AcademicSetup = {
  selectedYear: number;
  sessions: AcademicSession[];
  enrollments: Enrollment[];
};

export const initialAcademicSetup: AcademicSetup = {
  selectedYear: demoYear,
  sessions: [
    {
      year: demoYear,
      classes: studentsSectionData.map(({ cls, sections }) => ({
        grade: cls,
        name: "Class " + cls,
        bn: bnCls[cls] + " শ্রেণি",
        sections: Object.keys(bnSec)
          .slice(0, sections)
          .map((code) => ({
            code,
            name: "Section " + code,
            bn: bnSec[code] + " শাখা",
            room: "",
          })),
      })),
      subjects: [
        { code: "BAN", name: "Bangla", bn: "বাংলা" },
        { code: "ENG", name: "English", bn: "ইংরেজি" },
        { code: "MAT", name: "Mathematics", bn: "গণিত" },
      ],
      assignments: [],
    },
  ],
  enrollments: [],
};

export const selectedSession = (setup: AcademicSetup) =>
  setup.sessions.find(({ year }) => year === setup.selectedYear) ??
  setup.sessions[0];

export function enrollmentStudent(enrollment: Enrollment): SchoolStudent {
  return {
    id: "enrollment-" + enrollment.admissionId,
    year: enrollment.year,
    name: enrollment.name,
    bn: enrollment.name,
    cls: enrollment.grade,
    sec: enrollment.section,
    roll: enrollment.roll,
    att: 0,
    sch: false,
    bg: "#1E7A4F",
    guardian: enrollment.guardian,
    guardianPhone: enrollment.phone,
  };
}

export function academicStudents(
  setup: AcademicSetup,
  year: number,
): SchoolStudent[] {
  return [
    ...setup.enrollments
      .filter((record) => record.year === year)
      .map(enrollmentStudent),
    ...(year === demoYear ? studentsData : []),
  ];
}

export function assignmentKey(assignment: TeachingAssignment) {
  return [assignment.grade, assignment.section, assignment.subject].join(":");
}

type Change =
  | { kind: "select"; year: number }
  | { kind: "year"; year: number }
  | {
      kind: "class";
      year: number;
      value: Omit<AcademicClass, "sections">;
      editing: boolean;
    }
  | {
      kind: "section";
      year: number;
      grade: number;
      value: AcademicSection;
      editing: boolean;
    }
  | { kind: "subject"; year: number; value: Subject; editing: boolean }
  | {
      kind: "assignment";
      year: number;
      value: TeachingAssignment;
      editing: boolean;
    };

export type AcademicChange = Change;
export type AcademicIssue = "duplicate" | "invalid" | "missing" | "storage";

const validName = (value: string) =>
  value.trim().length > 0 && value.length <= 100;
const validCode = (value: string, size: number) =>
  value.length <= size && /^[A-Z0-9]+$/.test(value);

function upsert<Row>(
  rows: Row[],
  value: Row,
  matches: (row: Row) => boolean,
  editing: boolean,
) {
  const exists = rows.some(matches);
  if (editing !== exists)
    return exists ? ("duplicate" as const) : ("missing" as const);
  return editing
    ? rows.map((row) => (matches(row) ? value : row))
    : [...rows, value];
}

export function changeAcademic(
  setup: AcademicSetup,
  change: AcademicChange,
): AcademicSetup | AcademicIssue {
  const session = setup.sessions.find(({ year }) => year === change.year);
  if (change.kind === "year") {
    if (
      !Number.isInteger(change.year) ||
      change.year < 1900 ||
      change.year > 2200
    )
      return "invalid";
    if (session) return "duplicate";
    return {
      ...setup,
      selectedYear: change.year,
      sessions: [
        ...setup.sessions,
        { year: change.year, classes: [], subjects: [], assignments: [] },
      ],
    };
  }
  if (!session) return "missing";
  if (change.kind === "select") return { ...setup, selectedYear: change.year };

  const replace = (value: AcademicSession): AcademicSetup => ({
    ...setup,
    sessions: setup.sessions.map((saved) =>
      saved.year === value.year ? value : saved,
    ),
  });

  switch (change.kind) {
    case "class": {
      const { grade, name, bn } = change.value;
      if (
        !Number.isInteger(grade) ||
        grade < 1 ||
        grade > 12 ||
        !validName(name) ||
        !validName(bn)
      )
        return "invalid";
      const existing = session.classes.find((row) => row.grade === grade);
      const value = { ...change.value, sections: existing?.sections ?? [] };
      const classes = upsert(
        session.classes,
        value,
        (row) => row.grade === grade,
        change.editing,
      );
      return typeof classes === "string"
        ? classes
        : replace({ ...session, classes });
    }
    case "section": {
      const { code, name, bn, room } = change.value;
      if (
        !validCode(code, 6) ||
        !validName(name) ||
        !validName(bn) ||
        room.length > 50
      )
        return "invalid";
      const group = session.classes.find(({ grade }) => grade === change.grade);
      if (!group) return "missing";
      const sections = upsert(
        group.sections,
        change.value,
        (row) => row.code === code,
        change.editing,
      );
      if (typeof sections === "string") return sections;
      const classes = session.classes.map((row) =>
        row === group ? { ...row, sections } : row,
      );
      return replace({ ...session, classes });
    }
    case "subject": {
      const { code, name, bn } = change.value;
      if (!validCode(code, 12) || !validName(name) || !validName(bn))
        return "invalid";
      const subjects = upsert(
        session.subjects,
        change.value,
        (row) => row.code === code,
        change.editing,
      );
      return typeof subjects === "string"
        ? subjects
        : replace({ ...session, subjects });
    }
    case "assignment": {
      const { grade, section, subject, teacher } = change.value;
      if (
        !teacher ||
        !session.classes
          .find((row) => row.grade === grade)
          ?.sections.some(({ code }) => code === section) ||
        !session.subjects.some(({ code }) => code === subject)
      )
        return "missing";
      const assignments = upsert(
        session.assignments,
        change.value,
        (row) => assignmentKey(row) === assignmentKey(change.value),
        change.editing,
      );
      return typeof assignments === "string"
        ? assignments
        : replace({ ...session, assignments });
    }
  }
}
