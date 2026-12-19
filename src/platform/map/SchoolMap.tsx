import { Heading, Icon, useLocale } from "../../shared/ui";
import type { School } from "../demo";
import { boundaryPath, dimensions, districts } from "./bangladesh";
import "./school-map.css";

export function SchoolMap({
  schools,
  district,
  onDistrictChange,
  onShowSchools,
}: {
  schools: School[];
  district: string;
  onDistrictChange: (district: string) => void;
  onShowSchools: () => void;
}) {
  const { t, num, bn } = useLocale();
  const counts = new Map<string, number>();
  for (const school of schools) {
    counts.set(school.district, (counts.get(school.district) ?? 0) + 1);
  }

  const selected = districts.find((entry) => entry.name === district);
  const populated = districts.filter((entry) => counts.has(entry.name));
  const markers = district
    ? districts.filter((entry) => entry.name === district)
    : populated;
  const schoolCount = selected
    ? (counts.get(selected.name) ?? 0)
    : schools.length;
  const title = t("Schools by district", "জেলাভিত্তিক স্কুল");
  const districtName = (entry: (typeof districts)[number]) =>
    bn ? entry.bangla : entry.name;
  const describe = (entry: (typeof districts)[number]) =>
    districtName(entry) +
    " · " +
    num(counts.get(entry.name) ?? 0) +
    " " +
    t("schools", "টি স্কুল");

  return (
    <section
      className="card school-map-card"
      id="school-map"
      aria-label={title}
    >
      <Heading name="map-trifold" title={title} />
      <div className="school-map-layout">
        <div className="school-map-stage">
          <div className="school-map-figure">
            <svg
              role="img"
              aria-label={t(
                "Outline map of Bangladesh",
                "বাংলাদেশের সীমানার মানচিত্র",
              )}
              viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
            >
              <path d={boundaryPath} fillRule="evenodd" />
            </svg>
            {markers.map((entry) => (
              <button
                key={entry.name}
                type="button"
                className="school-map-marker"
                style={{ left: entry.x + "%", top: entry.y + "%" }}
                aria-label={describe(entry)}
                title={describe(entry)}
                aria-pressed={entry.name === district}
                onClick={() =>
                  onDistrictChange(district === entry.name ? "" : entry.name)
                }
              >
                {num(counts.get(entry.name) ?? 0)}
              </button>
            ))}
          </div>
        </div>

        <div className="school-map-controls">
          <label htmlFor="school-district">{t("District", "জেলা")}</label>
          <select
            id="school-district"
            className="input"
            value={district}
            onChange={(event) => onDistrictChange(event.target.value)}
          >
            <option value="">{t("All districts", "সব জেলা")}</option>
            {districts.map((entry) => (
              <option key={entry.name} value={entry.name}>
                {districtName(entry)}
              </option>
            ))}
          </select>

          <div className="school-map-summary" role="status">
            <span>
              {selected ? districtName(selected) : t("Bangladesh", "বাংলাদেশ")}
            </span>
            <strong>{num(schoolCount)}</strong>
            <span>{t("Schools", "স্কুল")}</span>
          </div>
          {selected ? (
            <div className="school-map-actions">
              <button
                className="link"
                type="button"
                onClick={() => onDistrictChange("")}
              >
                {t("Show all districts", "সব জেলা দেখুন")}
              </button>
              <button className="link" type="button" onClick={onShowSchools}>
                {t("View school list", "স্কুলের তালিকা দেখুন")}
              </button>
            </div>
          ) : (
            <div
              className="school-map-districts"
              aria-label={t("Districts with schools", "স্কুল আছে এমন জেলা")}
            >
              {populated.map((entry) => (
                <button
                  key={entry.name}
                  type="button"
                  onClick={() => onDistrictChange(entry.name)}
                >
                  <span>
                    <Icon name="map-pin" /> {districtName(entry)}
                  </span>
                  <b>{num(counts.get(entry.name) ?? 0)}</b>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <p className="school-map-note">
        {t(
          "Markers show demo school counts at district reference points.",
          "চিহ্নগুলো জেলার কেন্দ্রের কাছে ডেমো স্কুলের সংখ্যা দেখায়।",
        )}{" "}
        <a
          href="https://www.geoboundaries.org/"
          target="_blank"
          rel="noreferrer"
        >
          geoBoundaries
        </a>
        {" · "}
        <a
          href="https://creativecommons.org/licenses/by/4.0/"
          target="_blank"
          rel="noreferrer"
        >
          CC BY 4.0
        </a>
      </p>
    </section>
  );
}
