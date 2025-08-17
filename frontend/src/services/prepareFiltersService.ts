import axios from "axios";

const baseUrl = import.meta.env.VITE_API_BASE_URL;

export async function prepareFiltersService(
  filePath: string,
  selectedColumns: string[]
) {
  const res = await axios.post(`${baseUrl}/api/prepare-filters`, {
    file_path: filePath,
    selected_columns: selectedColumns,
  });

  return res.data;
}
