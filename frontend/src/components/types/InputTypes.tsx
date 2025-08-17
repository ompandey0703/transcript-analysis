// filepath: src/types/InputPanel.types.ts
export interface InputPanelFormData {
  file: File | null;
  textColumn: string;
  filters: string[];
  dateRange: { from?: Date; to?: Date };
  task: string;
  customPrompt?: string;
}

export interface InputPanelProps {
  onSubmit: (formData: InputPanelFormData) => void;
  isLoading: boolean;
}