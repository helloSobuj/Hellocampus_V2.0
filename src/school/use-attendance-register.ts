import { useEffect, useState } from "react";
import {
  attendanceStorageKey,
  readAttendanceLedger,
  saveAttendance,
  type AttendanceChange,
  type AttendanceCorrection,
  type AttendanceIssue,
  type Status,
} from "./attendance-store";

export function useAttendanceRegister(schoolId: string) {
  const [ledger, setLedger] = useState(() => readAttendanceLedger(schoolId));
  const [draft, setDraft] = useState<Record<string, AttendanceChange>>({});

  useEffect(() => {
    const refresh = (event: Event) => {
      if (
        event instanceof StorageEvent &&
        event.key !== null &&
        event.key !== attendanceStorageKey(schoolId)
      )
        return;
      setLedger(readAttendanceLedger(schoolId));
    };
    window.addEventListener("storage", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, [schoolId]);

  const status = (key: string) => draft[key]?.after ?? ledger.register[key];

  const mark = (keys: string[], after: Status) => {
    setDraft((current) => {
      const next = { ...current };
      for (const key of keys) {
        if (ledger.register[key] === after) delete next[key];
        else
          next[key] = {
            key,
            after,
            before: current[key] ? current[key].before : ledger.register[key],
          };
      }
      return next;
    });
  };

  const needsReason = (keys: string[]) =>
    keys.some(
      (key) =>
        ledger.register[key] &&
        draft[key] &&
        ledger.register[key] !== draft[key].after,
    );

  const submit = (
    keys: string[],
    editor: AttendanceCorrection["editor"],
    reason: string,
    defaultStatus?: Status,
  ): AttendanceIssue | undefined => {
    const entries = keys.flatMap((key) => {
      if (draft[key]) return [draft[key]];
      return ledger.register[key] || !defaultStatus
        ? []
        : [{ key, before: undefined, after: defaultStatus }];
    });
    try {
      const result = saveAttendance(schoolId, entries, editor, reason);
      setLedger(result.ledger);
      if (!result.issue || result.issue === "stale") {
        setDraft((current) => {
          const next = { ...current };
          keys.forEach((key) => delete next[key]);
          return next;
        });
      }
      return result.issue;
    } catch {
      return "storage";
    }
  };

  return { ledger, status, mark, needsReason, submit };
}
