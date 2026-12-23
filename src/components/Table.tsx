"use client";

import { forwardRef, useState, type HTMLAttributes, type MouseEvent, type ReactElement, type ReactNode, type Ref, type RefAttributes } from "react";
import { cls, cx } from "../cx.js";

export interface TableColumn<T> {
  /** Field to show, or any unique name when `cell` is set. */
  key: string;
  header: ReactNode;
  /** What to show. Defaults to the field named by `key`. */
  cell?: (row: T) => ReactNode;
  /** Smaller grey text under the cell. */
  description?: (row: T) => ReactNode;
  /** CSS width, such as "70px" or "30%". */
  width?: string;
  align?: "left" | "right";
  /** Monospace, for dates, ids and numbers. */
  mono?: boolean;
  /** Names the row. Shown in black, and holds the button when rows can be clicked. Defaults to the first column. */
  rowHeader?: boolean;
  sortable?: boolean;
  /** Value to sort by. Defaults to the field named by `key`. */
  sortValue?: (row: T) => string | number | Date | null | undefined;
}

export interface TableSort {
  key: string;
  direction: "ascending" | "descending";
}

export interface TableProps<T> extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  columns: TableColumn<T>[];
  rows: T[];
  /** Unique value for each row. Defaults to its position, which is fine for lists that never change. */
  rowKey?: (row: T) => string | number;
  /** Names the table. */
  caption: string;
  /** Keeps the caption for screen readers only. */
  hideCaption?: boolean;
  defaultSort?: TableSort;
  onRowClick?: (row: T) => void;
  /** Set when a row click opens a Dialog. */
  opensDialog?: boolean;
  /** Shown when there are no rows. */
  empty?: ReactNode;
}

const field = (row: unknown, key: string) => (row as Record<string, unknown>)[key];

function compare(a: unknown, b: unknown) {
  if (typeof a === "string" && typeof b === "string") return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
  return (a as number) < (b as number) ? -1 : (a as number) > (b as number) ? 1 : 0;
}

/**
 * Lined table. In a narrow space each row becomes a block with its column names beside the values.
 * The roles are written out because some browsers drop them when a table is laid out as blocks.
 */
export const Table = forwardRef(function Table<T>({ columns, rows, rowKey, caption, hideCaption, defaultSort, onRowClick, opensDialog, empty = "Nothing to show.", className, ...rest }: TableProps<T>, ref: Ref<HTMLDivElement>) {
  const [sort, setSort] = useState(defaultSort);
  const headerKey = (columns.find((c) => c.rowHeader) ?? columns[0])?.key;

  const sortColumn = sort && columns.find((c) => c.key === sort.key);
  let shown = rows.map((row, i) => ({ row, id: rowKey ? rowKey(row) : i }));
  if (sort && sortColumn) {
    const value = (row: T) => (sortColumn.sortValue ? sortColumn.sortValue(row) : field(row, sortColumn.key));
    const missing = (v: unknown) => v === null || v === undefined || v === "";
    const sign = sort.direction === "ascending" ? 1 : -1;
    shown = shown.sort((x, y) => {
      const [a, b] = [value(x.row), value(y.row)];
      // Rows without a value stay at the end in both directions.
      if (missing(a) || missing(b)) return Number(missing(a)) - Number(missing(b));
      return sign * compare(a, b);
    });
  }

  const toggle = (key: string) =>
    setSort((s) => ({ key, direction: s?.key === key && s.direction === "ascending" ? "descending" : "ascending" }));

  // The whole row takes the click. The button inside it gives the keyboard and screen readers the same action.
  const clickRow = (e: MouseEvent<HTMLElement>, row: T) => {
    const control = (e.target as Element).closest("a, button, input, select, textarea, label");
    if (control && !control.hasAttribute("data-row-button")) return;
    if (!control && window.getSelection()?.toString()) return;
    onRowClick?.(row);
  };

  const columnClass = (c: TableColumn<T>) => [c.align === "right" && "table__cell--right", c.mono && "table__cell--mono"] as const;

  return (
    <div ref={ref} className={cx(cls("table"), className)} {...rest}>
      <table role="table" className={cls("table__table")}>
        <caption className={cls("table__caption", hideCaption && "table__caption--hidden")}>{caption}</caption>
        <thead role="rowgroup" className={cls("table__head")}>
          <tr role="row" className={cls("table__head-row")}>
            {columns.map((c) => {
              const direction = sort?.key === c.key ? sort.direction : undefined;
              return (
                <th
                  key={c.key} role="columnheader" scope="col" style={{ width: c.width }}
                  aria-sort={c.sortable ? direction ?? "none" : undefined}
                  className={cls("table__heading", c.sortable && "table__heading--sortable", c.align === "right" && "table__cell--right")}
                >
                  {c.sortable ? (
                    <button type="button" className={cls("table__sort")} onClick={() => toggle(c.key)}>
                      {c.header}
                      <span className={cls("table__arrow")} aria-hidden="true">{direction === "ascending" ? "↑" : direction ? "↓" : "↕"}</span>
                    </button>
                  ) : c.header}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody role="rowgroup" className={cls("table__body")}>
          {shown.map(({ row, id }) => (
            <tr key={id} role="row" className={cls("table__row", onRowClick && "table__row--clickable")} onClick={onRowClick && ((e) => clickRow(e, row))}>
              {columns.map((c) => {
                const isHeader = c.key === headerKey;
                const Cell = isHeader ? "th" : "td";
                const content = c.cell ? c.cell(row) : (field(row, c.key) as ReactNode);
                return (
                  <Cell
                    key={c.key} role={isHeader ? "rowheader" : "cell"} scope={isHeader ? "row" : undefined}
                    className={cls("table__cell", isHeader && "table__cell--header", ...columnClass(c))}
                  >
                    {!isHeader && <span className={cls("table__label")} aria-hidden="true">{c.header}</span>}
                    <span className={cls("table__value")}>
                      {isHeader && onRowClick ? (
                        <button type="button" data-row-button="" className={cls("table__button")} aria-haspopup={opensDialog ? "dialog" : undefined}>{content}</button>
                      ) : content}
                      {c.description && <span className={cls("table__description")}>{c.description(row)}</span>}
                    </span>
                  </Cell>
                );
              })}
            </tr>
          ))}
          {rows.length === 0 && (
            <tr role="row" className={cls("table__row")}>
              <td role="cell" colSpan={columns.length} className={cls("table__cell", "table__cell--empty")}>{empty}</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
  // forwardRef forgets the row type, so it is put back here.
}) as <T>(props: TableProps<T> & RefAttributes<HTMLDivElement>) => ReactElement;
