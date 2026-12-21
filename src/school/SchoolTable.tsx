import type { ReactNode } from "react";
import { Icon, Menu, useLocale } from "../shared/ui";

export type SchoolColumn<Row> = {
  label: string;
  className?: string;
  render: (row: Row) => ReactNode;
};

export function SchoolTable<Row>({
  label,
  columns,
  rows,
  rowKey,
  actions,
  empty,
}: {
  label: string;
  columns: SchoolColumn<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string;
  actions?: (row: Row) => {
    label: string;
    items: [string, () => void][];
  };
  empty: string;
}) {
  const { t } = useLocale();
  if (!rows.length) return <p className="demo-empty">{empty}</p>;

  return (
    <div
      className="data-wrap school-table-scroll"
      role="region"
      aria-label={label}
      tabIndex={0}
    >
      <table className="data-table school-table" aria-label={label}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.label} scope="col" className={column.className}>
                {column.label}
              </th>
            ))}
            {actions && (
              <th scope="col">
                <span className="school-sr-only">{t("Actions", "অ্যাকশন")}</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const menu = actions?.(row);
            return (
              <tr key={rowKey(row)}>
                {columns.map((column) => (
                  <td key={column.label} className={column.className}>
                    {column.render(row)}
                  </td>
                ))}
                {menu && (
                  <td className="school-table-actions">
                    <Menu
                      label={menu.label}
                      trigger={<Icon name="dots-three-vertical" />}
                      items={menu.items}
                    />
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
