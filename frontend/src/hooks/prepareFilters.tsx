import { useState } from "react";
import { prepareFiltersService } from "@/services/prepareFiltersService";

export function usePrepareFilters() {
  const [filters, setFilters] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const prepareFilters = async (
    filePath: string,
    selectedColumns: string[]
  ) => {
    setLoading(true);
    setError(null);
    try {
      const data = await prepareFiltersService(filePath, selectedColumns);

      setFilters(data.filters);
      return data;
    } catch (err) {
      setError(err?.message || "Failed to prepare filters");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { filters, loading, error, prepareFilters };
}
