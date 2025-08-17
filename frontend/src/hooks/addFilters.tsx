import { useState } from "react";
import { addFiltersService } from "@/services/addFiltersServices";

export function useAddFilters() {
  const [addFiltersLoading, setAddFiltersLoading] = useState(false);
  const [addFiltersResult, setAddFiltersResult] = useState<
    { error?: string } | unknown | null
  >(null);

  const addFilters = async (
    filePath: string,
    filters: Record<string, unknown>,
    transcriptColumn: string
  ) => {
    setAddFiltersLoading(true);
    setAddFiltersResult(null);
    try {
      const response = await addFiltersService(
        filePath,
        filters,
        transcriptColumn
      );
      setAddFiltersResult(response);
      // console.log(response);
      return response;
    } catch (err) {
      setAddFiltersResult({ error: "Failed to add filters" });
      throw err;
    } finally {
      setAddFiltersLoading(false);
    }
  };

  return { addFilters, addFiltersLoading, addFiltersResult };
}
