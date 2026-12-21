import { useId } from "react";
import { useLocale } from "../shared/ui";
import { maxCorrectionReason, type AttendanceIssue } from "./attendance-store";

export function AttendanceCorrectionInput({
  reason,
  change,
}: {
  reason: string;
  change: (reason: string) => void;
}) {
  const { t } = useLocale();
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id} className="field-label">
        {t("Correction reason", "সংশোধনের কারণ")}
      </label>
      <textarea
        id={id}
        aria-describedby={id + "-hint"}
        className="input"
        rows={2}
        maxLength={maxCorrectionReason}
        required
        value={reason}
        onChange={(event) => change(event.target.value)}
      />
      <small id={id + "-hint"} className="card-sub">
        {t(
          "A reason is required when changing saved attendance.",
          "সংরক্ষিত হাজিরা বদলালে কারণ দিতে হবে।",
        )}
      </small>
    </div>
  );
}

export function attendanceIssueText(
  issue: AttendanceIssue,
  t: ReturnType<typeof useLocale>["t"],
) {
  switch (issue) {
    case "reason":
      return t(
        "Enter a reason for changing saved attendance.",
        "সংরক্ষিত হাজিরা বদলানোর কারণ লিখুন।",
      );
    case "stale":
      return t(
        "Attendance changed in another tab. Review the updated records and mark them again.",
        "অন্য ট্যাবে হাজিরা বদলেছে। হালনাগাদ রেকর্ড দেখে আবার চিহ্নিত করুন।",
      );
    case "storage":
      return t(
        "Could not save attendance on this device.",
        "এই ডিভাইসে হাজিরা সংরক্ষণ করা যায়নি।",
      );
  }
}
