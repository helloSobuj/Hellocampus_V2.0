import { useLocale } from "../shared/ui";
import {
  weekdays,
  type RoutinePublication,
  type RoutineSlot,
} from "./routine-data";
import "./routine.css";

export function routineTime(
  { start, end }: Pick<RoutineSlot, "start" | "end">,
  bn: boolean,
) {
  const time = start + "–" + end;
  return bn
    ? time.replace(/\d/g, (digit) => "০১২৩৪৫৬৭৮৯"[Number(digit)])
    : time;
}

export function RoutineAgenda({
  rows,
  empty,
}: {
  rows: RoutinePublication["slots"];
  empty?: string;
}) {
  const { t, bn, num } = useLocale();
  if (!rows.length)
    return (
      <p className="routine-empty">
        {empty ??
          t("No published periods yet.", "এখনও কোনো পিরিয়ড প্রকাশিত হয়নি।")}
      </p>
    );
  return (
    <ul className="routine-agenda">
      {rows.map(({ slot, labels }) => (
        <li key={slot.id}>
          <div>
            <strong>{t(...labels.subject)}</strong>
            <small>
              {t(...labels.group)} · {t(...labels.teacher)}
            </small>
            <small>
              {t(...weekdays[slot.day])} · {t("Period", "পিরিয়ড")}{" "}
              {num(slot.period)}
            </small>
          </div>
          <div>
            <strong>{routineTime(slot, bn)}</strong>
            <small>
              {t("Room", "কক্ষ")} {slot.room}
            </small>
          </div>
        </li>
      ))}
    </ul>
  );
}
