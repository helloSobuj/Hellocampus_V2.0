import {
  academicStudents,
  demoYear,
  initialAcademicSetup,
  type AcademicSetup,
} from "./academic-data";
import type { SchoolStudent, SchoolTeacher } from "./data";
import { studentId } from "./detail-records";

export const admissionStatuses = [
  "submitted",
  "review",
  "selected",
  "waitlisted",
  "rejected",
  "admitted",
] as const;
export type AdmissionStatus = (typeof admissionStatuses)[number];
export type Admission = {
  id: string;
  name: string;
  guardian: string;
  phone: string;
  grade: number;
  year?: number;
  status: AdmissionStatus;
  birthCertificate: boolean;
  previousRecord: boolean;
  note: string;
};

export const admissionLabels: Record<AdmissionStatus, [string, string]> = {
  submitted: ["Submitted", "জমা হয়েছে"],
  review: ["In review", "পর্যালোচনাধীন"],
  selected: ["Selected", "নির্বাচিত"],
  waitlisted: ["Waitlisted", "অপেক্ষমাণ"],
  rejected: ["Rejected", "প্রত্যাখ্যাত"],
  admitted: ["Enrolled", "ভর্তি সম্পন্ন"],
};
export const admissionTones: Record<AdmissionStatus, string> = {
  submitted: "blue",
  review: "amber",
  selected: "green",
  waitlisted: "violet",
  rejected: "rose",
  admitted: "green",
};

const sampleAdmissions: Admission[] = [
  {
    id: "ADM-001",
    name: "Raiyan Ahmed",
    guardian: "Anis Ahmed",
    phone: "01700-000001",
    grade: 6,
    status: "submitted",
    birthCertificate: false,
    previousRecord: false,
    note: "",
  },
  {
    id: "ADM-002",
    name: "Maliha Noor",
    guardian: "Rehana Noor",
    phone: "01700-000002",
    grade: 7,
    status: "review",
    birthCertificate: true,
    previousRecord: false,
    note: "",
  },
  {
    id: "ADM-003",
    name: "Tausif Karim",
    guardian: "Shirin Karim",
    phone: "01700-000003",
    grade: 6,
    status: "selected",
    birthCertificate: true,
    previousRecord: true,
    note: "",
  },
];

export type AudienceRole = "all" | "students" | "guardians" | "teachers";
export type Audience = { role: AudienceRole; grade: string; section: string };
export const audienceLabels: Record<AudienceRole, [string, string]> = {
  all: ["All roles", "সব ভূমিকা"],
  students: ["Students", "শিক্ষার্থী"],
  guardians: ["Guardians", "অভিভাবক"],
  teachers: ["Teachers", "শিক্ষক"],
};
export type Notice = {
  id: string;
  title: string;
  message: string;
  audience: Audience;
  recipientCount: number;
  publishedAt: string;
};

export type SchoolOperations = {
  admissions: Admission[];
  notices: Notice[];
  academic: AcademicSetup;
  addedTeachers: SchoolTeacher[];
};
function operationsKey(schoolId: string) {
  return "hellocampus.demo-school-operations." + schoolId;
}

export function readOperations(schoolId: string): SchoolOperations {
  const fallback = {
    admissions: sampleAdmissions,
    notices: [],
    academic: initialAcademicSetup,
    addedTeachers: [],
  };
  try {
    const value = JSON.parse(
      localStorage.getItem(operationsKey(schoolId)) ?? "null",
    );
    if (
      value &&
      Array.isArray(value.admissions) &&
      Array.isArray(value.notices)
    )
      return {
        admissions: value.admissions,
        notices: value.notices,
        addedTeachers: Array.isArray(value.addedTeachers)
          ? value.addedTeachers
          : [],
        academic:
          value.academic &&
          Array.isArray(value.academic.sessions) &&
          value.academic.sessions.length > 0 &&
          Array.isArray(value.academic.enrollments)
            ? value.academic
            : initialAcademicSetup,
      };
  } catch {
    return fallback;
  }
  return fallback;
}

export function saveOperations(schoolId: string, operations: SchoolOperations) {
  localStorage.setItem(operationsKey(schoolId), JSON.stringify(operations));
}

export const isAdmissionPending = (status: AdmissionStatus) =>
  status === "submitted" || status === "review";

export type EnrollmentIssue =
  | "already-enrolled"
  | "not-selected"
  | "invalid-section"
  | "invalid-roll"
  | "duplicate-roll"
  | "storage";

export function enrollAdmission(
  operations: SchoolOperations,
  id: string,
  section: string,
  roll: number,
): SchoolOperations | EnrollmentIssue {
  const record = operations.admissions.find((admission) => admission.id === id);
  const { academic } = operations;
  if (academic.enrollments.some(({ admissionId }) => admissionId === id))
    return "already-enrolled";
  if (
    record?.status !== "selected" ||
    !record.birthCertificate ||
    !record.previousRecord
  )
    return "not-selected";
  const year = record.year ?? demoYear;
  const group = academic.sessions
    .find((entry) => entry.year === year)
    ?.classes.find(({ grade }) => grade === record.grade);
  if (!group?.sections.some(({ code }) => code === section))
    return "invalid-section";
  if (!Number.isInteger(roll) || roll < 1 || roll > 9999) return "invalid-roll";
  if (
    academicStudents(academic, year).some(
      (student) =>
        student.cls === record.grade &&
        student.sec === section &&
        student.roll === roll,
    )
  )
    return "duplicate-roll";
  return {
    ...operations,
    admissions: operations.admissions.map((admission) =>
      admission.id === id ? { ...admission, status: "admitted" } : admission,
    ),
    academic: {
      ...academic,
      enrollments: [
        {
          admissionId: id,
          year,
          grade: record.grade,
          section,
          roll,
          name: record.name,
          guardian: record.guardian,
          phone: record.phone,
        },
        ...academic.enrollments,
      ],
    },
  };
}

const dueAmounts = new Map([
  ["8-A-9", 2200],
  ["10-A-7", 3500],
  ["9-B-18", 2800],
]);

export function getDueFees(students: SchoolStudent[]) {
  return students.flatMap((student) => {
    const amount = dueAmounts.get(studentId(student));
    return amount === undefined ? [] : [{ student, amount }];
  });
}
