import axios from "axios";
const baseUrl = import.meta.env.VITE_API_BASE_URL;

export async function uploadFileService(file: File) {
  const formData = new FormData();
  formData.append("file", file);
  const res = await axios.post(`${baseUrl}/api/upload`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
}
