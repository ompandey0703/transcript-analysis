export interface FilterPayload {
  // Known fields
  status?: string;
  filtered_data_preview?: Array<Record<string, unknown>>;
  filtered_file_path?: string;
  num_rows?: number;
  transcript_column?: string;
  task: string;
  method?: string;
  model?: string;
  prompt?: string;
  // Allow additional dynamic fields (e.g., filter columns)
  [key: string]: unknown;
}
