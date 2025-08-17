import { Label } from "@/components/ui/label";

export const FilterColumnSelect = ({ columns, value, onChange }) => {
  const handleCheckboxChange = (col: string) => {
    if (value.includes(col)) {
      onChange(value.filter((v: string) => v !== col));
    } else {
      onChange([...value, col]);
    }
  };

  return (
    <div className="space-y-2">
      <Label className="font-semibold text-base text-foreground">
        Select Columns to Filter
      </Label>
      <div className="flex flex-wrap gap-3">
        {columns.map((col) => (
          <label
            key={col}
            className="flex items-center gap-2 px-3 py-2 rounded-md border border-border bg-background shadow-sm cursor-pointer transition
              hover:border-primary/60 hover:bg-accent
              dark:bg-[#18181b] dark:border-[#27272a] dark:hover:bg-[#232326]"
            style={{ minWidth: "140px" }}
          >
            <input
              type="checkbox"
              checked={value.includes(col)}
              onChange={() => handleCheckboxChange(col)}
              className="accent-primary w-4 h-4 rounded border-border bg-background dark:bg-[#232326] dark:border-[#27272a] focus:ring-2 focus:ring-primary"
            />
            <span className="text-sm text-foreground dark:text-gray-200 truncate">
              {col}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
};
