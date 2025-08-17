import axios from "axios";

export async function addFiltersService(
  filePath: string,
  filters: Record<string, unknown>,
  transcriptColumn: string
) {
  const res = await axios.post(
    `${import.meta.env.VITE_API_BASE_URL}/api/apply_filters`,
    {
      file_path: filePath,
      filters,
      transcript_column: transcriptColumn,
    }
  );
  // console.log(res.data);

  return res.data;
}
