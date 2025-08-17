import { useState } from "react";
import { uploadFileService } from "@/services/uploadFileService";

export function useUpload() {
  const [columns, setColumns] = useState<string[]>([]);
  const [filePath, setFilePath] = useState<string>("");

  const uploadFile = async (file: File) => {
    const data = await uploadFileService(file);
    // console.log(data);
    setColumns(data.columns || []);
    setFilePath(data.file_path || "");
    return data;
  };

  return { columns, filePath, uploadFile, setColumns };
}
