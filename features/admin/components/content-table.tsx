import Link from "next/link";
import { cn } from "@/lib/utils";

export type ContentTableColumn<T> = {
  header: string;
  className?: string;
  cell: (row: T) => React.ReactNode;
};

type ContentTableProps<T extends { id: string }> = {
  columns: ContentTableColumn<T>[];
  rows: T[];
  editHref: (row: T) => string;
  emptyMessage?: string;
};

export function ContentTable<T extends { id: string }>({
  columns,
  rows,
  editHref,
  emptyMessage = "No items yet.",
}: ContentTableProps<T>) {
  return (
    <div className="overflow-hidden rounded-lg border">
      <table className="w-full text-sm">
        <thead className="border-b bg-muted/50 text-left">
          <tr>
            {columns.map((column) => (
              <th
                key={column.header}
                className={cn("px-4 py-3 font-medium", column.className)}
              >
                {column.header}
              </th>
            ))}
            <th className="px-4 py-3 font-medium" />
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-b last:border-0 hover:bg-muted/20">
              {columns.map((column) => (
                <td
                  key={column.header}
                  className={cn("px-4 py-3", column.className)}
                >
                  {column.cell(row)}
                </td>
              ))}
              <td className="px-4 py-3 text-right">
                <Link
                  href={editHref(row)}
                  className="text-sm font-medium text-foreground underline-offset-4 hover:underline"
                >
                  Edit
                </Link>
              </td>
            </tr>
          ))}
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length + 1}
                className="px-4 py-10 text-center text-muted-foreground"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}
