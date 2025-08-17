import { Label } from "@/components/ui/label";

export const DynamicFilterInputs = ({
  selectedFilterColumns,
  filtersMeta,
  filterValues,
  onFilterChange,
}) => (
  <div className="space-y-4">
    {selectedFilterColumns.map((col) => {
      const filterMeta = filtersMeta[col];
      if (!filterMeta || filterMeta.type === "text") return null;

      if (filterMeta.type === "categorical") {
        const selectedVals: string[] = Array.isArray(filterValues[col])
          ? filterValues[col]
          : [];
        const handleCheckbox = (val: string) => {
          if (selectedVals.includes(val)) {
            onFilterChange(
              col,
              selectedVals.filter((v) => v !== val)
            );
          } else {
            onFilterChange(col, [...selectedVals, val]);
          }
        };
        return (
          <div
            key={col}
            className="space-y-1 p-4 rounded-lg border border-border bg-background shadow-sm dark:bg-[#18181b] dark:border-[#27272a]"
          >
            <Label className="block font-semibold text-foreground dark:text-gray-200 mb-1">
              {col} <span className="font-normal text-xs">(Categorical)</span>
            </Label>
            <div className="flex flex-wrap gap-2">
              {filterMeta.unique_values.map((val: string) => (
                <label
                  key={val}
                  className="flex items-center gap-2 px-2 py-1 rounded border border-border bg-background dark:bg-[#232326] dark:border-[#27272a] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedVals.includes(val)}
                    onChange={() => handleCheckbox(val)}
                    className="accent-primary"
                  />
                  <span className="text-sm">{val}</span>
                </label>
              ))}
            </div>
          </div>
        );
      }

      if (filterMeta.type === "numerical") {
        return (
          <div
            key={col}
            className="space-y-1 p-4 rounded-lg border border-border bg-background shadow-sm dark:bg-[#18181b] dark:border-[#27272a]"
          >
            <Label className="block font-semibold text-foreground dark:text-gray-200 mb-1">
              {col}{" "}
              <span className="font-normal text-xs">(Numerical Range)</span>
            </Label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="number"
                placeholder={`Min (${filterMeta.min})`}
                value={filterValues[col]?.min ?? ""}
                onChange={(e) =>
                  onFilterChange(col, {
                    ...filterValues[col],
                    min: e.target.value,
                  })
                }
                className="border rounded px-2 py-1 w-full sm:w-1/2 bg-background text-foreground dark:bg-[#232326] dark:text-gray-100 dark:border-[#27272a] focus:ring-2 focus:ring-primary"
              />
              <input
                type="number"
                placeholder={`Max (${filterMeta.max})`}
                value={filterValues[col]?.max ?? ""}
                onChange={(e) =>
                  onFilterChange(col, {
                    ...filterValues[col],
                    max: e.target.value,
                  })
                }
                className="border rounded px-2 py-1 w-full sm:w-1/2 bg-background text-foreground dark:bg-[#232326] dark:text-gray-100 dark:border-[#27272a] focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
        );
      }
      if (filterMeta.type === "datetime") {
        return (
          <div
            key={col}
            className="space-y-1 p-4 rounded-lg border border-border bg-background shadow-sm dark:bg-[#18181b] dark:border-[#27272a]"
          >
            <Label className="block font-semibold text-foreground dark:text-gray-200 mb-1">
              {col} <span className="font-normal text-xs">(Date Range)</span>
            </Label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="date"
                value={filterValues[col]?.start ?? ""}
                onChange={(e) =>
                  onFilterChange(col, {
                    ...filterValues[col],
                    start: e.target.value,
                  })
                }
                className="border rounded px-2 py-1 w-full sm:w-1/2 bg-background text-foreground dark:bg-[#232326] dark:text-gray-100 dark:border-[#27272a] focus:ring-2 focus:ring-primary"
              />
              <input
                type="date"
                value={filterValues[col]?.end ?? ""}
                onChange={(e) =>
                  onFilterChange(col, {
                    ...filterValues[col],
                    end: e.target.value,
                  })
                }
                className="border rounded px-2 py-1 w-full sm:w-1/2 bg-background text-foreground dark:bg-[#232326] dark:text-gray-100 dark:border-[#27272a] focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
        );
      }
      return null;
    })}
  </div>
);
