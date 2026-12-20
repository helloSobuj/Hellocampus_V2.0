function storageKey(schoolId: string, studentId: string) {
  return `hellocampus.homework-done.${schoolId}.${studentId}`;
}

export function readCompletedHomework(
  schoolId: string,
  studentId: string,
): string[] {
  try {
    const saved: unknown = JSON.parse(
      localStorage.getItem(storageKey(schoolId, studentId)) ?? "[]",
    );
    return Array.isArray(saved)
      ? saved.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

export function setHomeworkCompleted(
  schoolId: string,
  studentId: string,
  workId: string,
  done: boolean,
) {
  const completed = new Set(readCompletedHomework(schoolId, studentId));
  if (done) completed.add(workId);
  else completed.delete(workId);
  const next = [...completed];
  localStorage.setItem(storageKey(schoolId, studentId), JSON.stringify(next));
  return next;
}
