import { useState } from "react";
import { Icon, Modal, useLocale } from "../shared/ui";
import type { School } from "./demo";
import { SchoolLogo } from "./SchoolProfile";

export function SchoolPicker({
  schools,
  selectedId,
  select,
  showAll,
  close,
}: {
  schools: School[];
  selectedId?: number;
  select: (school: School) => void;
  showAll: () => void;
  close: () => void;
}) {
  const { t, num } = useLocale();
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const matches = schools.filter((school) =>
    [school.name, school.city, school.district, school.profile?.code, school.id]
      .join(" ")
      .toLowerCase()
      .includes(term),
  );
  return (
    <Modal title={t("Switch school", "স্কুল বদলান")} close={close}>
      <button type="button" className="school-picker-row" onClick={showAll}>
        <span className="avatar">
          <Icon name="buildings" />
        </span>
        <span>
          {t("All schools", "সব স্কুল")} <small>{num(schools.length)}</small>
        </span>
        {selectedId === undefined && <Icon name="check" />}
      </button>
      <input
        type="search"
        className="input"
        aria-label={t("Find a school", "স্কুল খুঁজুন")}
        placeholder={t(
          "Find by name, district or ID",
          "নাম, জেলা বা আইডি দিয়ে খুঁজুন",
        )}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        autoFocus
      />
      <div className="school-picker-results">
        {matches.map((school) => (
          <button
            key={school.id}
            type="button"
            className="school-picker-row"
            onClick={() => select(school)}
          >
            <SchoolLogo school={school} />
            <span>
              {school.name}
              <small>
                {school.district} · #{num(school.id)}
              </small>
            </span>
            {selectedId === school.id && <Icon name="check" />}
          </button>
        ))}
        {!matches.length && (
          <p>{t("No matching schools", "কোনো স্কুল পাওয়া যায়নি")}</p>
        )}
      </div>
    </Modal>
  );
}
