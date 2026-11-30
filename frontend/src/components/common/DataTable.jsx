import Skeleton from "./Skeleton.jsx";
import EmptyState from "./EmptyState.jsx";
import ErrorState from "./ErrorState.jsx";
import Pagination from "./Pagination.jsx";

export const DataTable = ({
  columns = [],
  data = [],
  keyField = "_id",
  isLoading = false,
  error = null,
  onRetry,
  emptyTitle = "No records found",
  emptyDescription = "There are no entries to display matching your criteria.",
  pagination = null,
  className = "",
  tableClassName = "",
}) => {
  return (
    <div
      className={`w-full bg-card rounded-xl border border-border shadow-xs overflow-hidden flex flex-col ${className}`}
    >
      <div className="overflow-x-auto w-full">
        <table className={`w-full text-left border-collapse text-sm ${tableClassName}`}>
          <thead>
            <tr className="bg-slate-50/75 border-b border-border">
              {columns.map((col, idx) => (
                <th
                  key={col.key || idx}
                  className={`py-3 px-4 text-xs font-semibold text-text-secondary uppercase tracking-wider select-none ${
                    col.align === "right"
                      ? "text-right"
                      : col.align === "center"
                      ? "text-center"
                      : "text-left"
                  } ${col.headerClassName || ""}`}
                  style={col.width ? { width: col.width } : undefined}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-border text-text-primary">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, rIdx) => (
                <tr key={rIdx} className="hover:bg-slate-50/50">
                  {columns.map((col, cIdx) => (
                    <td key={cIdx} className="py-3 px-4">
                      <Skeleton height="h-4" width="w-3/4" />
                    </td>
                  ))}
                </tr>
              ))
            ) : error ? (
              <tr>
                <td colSpan={columns.length} className="p-8">
                  <ErrorState
                    title="Failed to load records"
                    message={typeof error === "string" ? error : "An error occurred while fetching table data."}
                    onRetry={onRetry}
                  />
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="p-8">
                  <EmptyState
                    title={emptyTitle}
                    description={emptyDescription}
                  />
                </td>
              </tr>
            ) : (
              data.map((row, rowIdx) => {
                const rowKey = row[keyField] || rowIdx;
                return (
                  <tr
                    key={rowKey}
                    className="hover:bg-slate-50/75 transition-colors"
                  >
                    {columns.map((col, colIdx) => {
                      const cellValue = col.render
                        ? col.render(row[col.accessor], row, rowIdx)
                        : row[col.accessor];

                      return (
                        <td
                          key={col.key || colIdx}
                          className={`py-3 px-4 text-sm ${
                            col.align === "right"
                              ? "text-right"
                              : col.align === "center"
                              ? "text-center"
                              : "text-left"
                          } ${col.className || ""}`}
                        >
                          {cellValue ?? "—"}
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {!isLoading && !error && pagination && data.length > 0 && (
        <Pagination {...pagination} />
      )}
    </div>
  );
};

export default DataTable;
