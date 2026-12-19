import { useState } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
} from "@tanstack/react-table";
import { Icon, Menu, useLocale } from "./ui";

type RecordProps<T> = {
  data: T[];
  columns: ColumnDef<T>[];
  identify: (record: T) => string;
  actions: (record: T) => [string, () => void][];
  exportRows: (records: T[]) => void;
  clear: () => void;
};
export function DataTable<T extends { id: number }>({
  data,
  columns,
  identify,
  actions,
  exportRows,
  clear,
}: RecordProps<T>) {
  const { t, num } = useLocale();
  const [selection, setSelection] = useState({});
  const table = useReactTable({
    data,
    columns,
    getRowId: (r) => String(r.id),
    state: { rowSelection: selection },
    onRowSelectionChange: setSelection,
    initialState: { pagination: { pageSize: 5, pageIndex: 0 } },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });
  const selected = table.getSelectedRowModel().rows;
  const page = table.getState().pagination.pageIndex;
  return (
    <>
      <div className="tools">
        <Menu
          label={t("Table options", "টেবিলের অপশন")}
          trigger={
            <>
              <Icon name="sliders-horizontal" />
              {t("Columns", "কলাম")}
            </>
          }
          items={table
            .getAllColumns()
            .slice(1)
            .map((col) => [
              (col.getIsVisible() ? "✓ " : "") + String(col.columnDef.header),
              () => col.toggleVisibility(),
            ])}
        />
        <button
          onClick={() =>
            exportRows(
              (selected.length ? selected : table.getSortedRowModel().rows).map(
                (r) => r.original,
              ),
            )
          }
        >
          <Icon name="download-simple" />
          {t("Export CSV", "CSV ডাউনলোড")} (
          {num(selected.length || data.length)})
        </button>
      </div>
      <table>
        <thead>
          {table.getHeaderGroups().map((group) => (
            <tr key={group.id}>
              <th>
                <input
                  type="checkbox"
                  aria-label={t("Select page", "পৃষ্ঠা নির্বাচন")}
                  checked={table.getIsAllPageRowsSelected()}
                  onChange={table.getToggleAllPageRowsSelectedHandler()}
                />
              </th>
              {group.headers.map((h) => (
                <th key={h.id}>
                  <button onClick={h.column.getToggleSortingHandler()}>
                    {String(h.column.columnDef.header)}{" "}
                    <Icon
                      name={
                        h.column.getIsSorted() === "asc"
                          ? "arrow-up"
                          : h.column.getIsSorted() === "desc"
                            ? "arrow-down"
                            : "arrows-down-up"
                      }
                    />
                  </button>
                </th>
              ))}
              <th aria-label={t("Actions", "কার্যক্রম")} />
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id}>
              <td>
                <input
                  type="checkbox"
                  aria-label={identify(row.original)}
                  checked={row.getIsSelected()}
                  onChange={row.getToggleSelectedHandler()}
                />
              </td>
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id} data-name={cell.column.columnDef.header}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
              <td>
                <Menu
                  label={t("Actions for ", "অপশন ") + identify(row.original)}
                  trigger={<Icon name="dots-three-vertical" bold />}
                  items={actions(row.original)}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {data.length ? (
        <div className="pager">
          <span>
            {num(page * 5 + 1)}–{num(Math.min(data.length, page * 5 + 5))} /{" "}
            {num(data.length)}
          </span>
          <button
            className="icon-btn"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
            aria-label={t("Previous", "আগের")}
          >
            <Icon name="caret-left" />
          </button>
          <button
            className="icon-btn"
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
            aria-label={t("Next", "পরবর্তী")}
          >
            <Icon name="caret-right" />
          </button>
        </div>
      ) : (
        <p>
          {t("No matches.", "কিছু পাওয়া যায়নি।")}{" "}
          <button className="link" onClick={clear}>
            {t("Clear filters", "ফিল্টার মুছুন")}
          </button>
        </p>
      )}
    </>
  );
}
