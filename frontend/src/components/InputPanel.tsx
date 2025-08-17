// ...existing code...
import { useEffect, useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import FileUpload from "./FileUpload";
import { useUpload } from "@/hooks/useUpload";
import { TextColumnSelect } from "./TextColumnSelect";
import { FilterColumnSelect } from "./FilterColumnSelect";
import { DynamicFilterInputs } from "./DynamicFilterInputs";
import { usePrepareFilters } from "@/hooks/prepareFilters";
import { useAddFilters } from "@/hooks/addFilters";
import { toast } from "sonner";
import { Select } from "@/components/ui/select";
import TaskSelector from "./TaskSelector";
import type { FilterPayload } from "./types/filterPayload";
import { useGraphJobPolling } from "../hooks/useGraphJobPolling";

const TASK_OPTIONS = [
  { value: "sentiment", label: "Sentiment Analysis" },
  { value: "emotion", label: "Emotion Analysis" },
  { value: "topic", label: "Topic Classifier" },
  { value: "summarizer", label: "Summarizer" },
  { value: "custom", label: "Custom Prompt" },
];

const CUSTOM_PROMPT_PLACEHOLDER = `e.g. "Extract all customer complaints and summarize them in bullet points."`;

const InputPanel = ({ onSubmit, isLoading, onStartAnalysis }) => {
  const handleAddFilters = async () => {
    if (!filePath) return;
    // Only send selected filter columns as filters
    const filtersOnly = selectedFilterColumns.reduce((acc, col) => {
      acc[col] = filterValues[col];
      return acc;
    }, {} as Record<string, unknown>);
    const res = await addFilters(filePath, filtersOnly, textColumn);
    setFilterResult(res);
    if (res && typeof res === "object" && "error" in res && res.error) {
      toast.error(res.error);
    } else {
      toast.success("Filters added successfully!");
    }
  };
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [textColumn, setTextColumn] = useState<string>("");
  const [selectedFilterColumns, setSelectedFilterColumns] = useState<string[]>(
    []
  );
  const [filterValues, setFilterValues] = useState<Record<string, unknown>>({});
  const { columns, filePath, uploadFile, setColumns } = useUpload();
  const {
    filters,
    loading: filtersLoading,
    prepareFilters,
  } = usePrepareFilters();

  const { addFilters, addFiltersLoading, addFiltersResult } = useAddFilters();

  // Track if filter API has been called
  const [filtersReady, setFiltersReady] = useState(false);
  const [task, setTask] = useState<string>("sentiment");
  const [customPrompt, setCustomPrompt] = useState<string>("");
  // Sentiment method and model state
  const [sentimentMethod, setSentimentMethod] = useState<string>("simple");
  const [sentimentModel, setSentimentModel] = useState<string>("simple");

  // Emotion method and model state
  const [emotionMethod, setEmotionMethod] = useState<string>("simple");
  const [emotionModel, setEmotionModel] = useState<string>("simple");

  // Topic method and model state
  const [topicMethod, setTopicMethod] = useState<string>("simple");
  const [topicModel, setTopicModel] = useState<string>("bert");
  const [topicBatchSize, setTopicBatchSize] = useState<number>(16);

  // Store the result from addFilters to use as input for analysis
  const [filterResult, setFilterResult] = useState<Record<
    string,
    unknown
  > | null>(null);

  const handleFileUpload = (file: File | null) => {
    setSelectedFile(file);
    if (file) {
      uploadFile(file);
      setFiltersReady(false);
      setSelectedFilterColumns([]);
      setFilterValues({});
      setFilterResult(null);
    } else {
      setFiltersReady(false);
      setSelectedFilterColumns([]);
      setFilterValues({});
      setColumns([]);
      setTextColumn("");
      setFilterResult(null);
    }
  };

  const handleFilterChange = (col: string, value: unknown) => {
    setFilterValues((prev: Record<string, unknown>) => ({
      ...prev,
      [col]: value,
    }));
  };

  const handlePrepareFilters = async () => {
    if (filePath && selectedFilterColumns.length > 0) {
      await prepareFilters(filePath, selectedFilterColumns);
      setFiltersReady(true);
    }
  };

  const { startGraphJobWithPolling, stopPolling } = useGraphJobPolling();

  const handleSubmit = async () => {
    if (onStartAnalysis) onStartAnalysis();
    const analysisInput: FilterPayload = {
      ...(filterResult || {}),
      task,
      ...(task === "custom" ? { prompt: customPrompt } : {}),
      ...(task === "sentiment"
        ? { method: sentimentMethod, model: sentimentModel }
        : {}),
      ...(task === "emotion"
        ? { method: emotionMethod, model: emotionModel }
        : {}),
      ...(task === "topic"
        ? { method: topicMethod, model: topicModel, batch_size: topicBatchSize }
        : {}),
    };
    startGraphJobWithPolling(
      analysisInput,
      (result) => {
        onSubmit(result);
        console.log(result);
        stopPolling();
      },
      (err) => {
        console.error("Error in job polling:", err);
        stopPolling();
      }
    );
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Upload & Configure Filters</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Upload Button */}
          <FileUpload
            onFileSelect={handleFileUpload}
            selectedFile={selectedFile}
          />

          {/* Select Text Column */}
          <TextColumnSelect
            columns={columns}
            value={textColumn}
            onChange={setTextColumn}
          />

          {/* Select Columns to Filter */}
          <FilterColumnSelect
            columns={columns}
            value={selectedFilterColumns}
            onChange={setSelectedFilterColumns}
          />

          {/* Filter Button */}
          <Button
            onClick={handlePrepareFilters}
            disabled={
              !filePath || selectedFilterColumns.length === 0 || filtersLoading
            }
            className="w-full"
            variant="secondary"
          >
            {filtersLoading ? "Loading Filters..." : "Filter"}
          </Button>

          {/* Render Filter Inputs Dynamically only after filter API is called */}
          {filtersReady && (
            <>
              <DynamicFilterInputs
                selectedFilterColumns={selectedFilterColumns}
                filtersMeta={filters || {}}
                filterValues={filterValues}
                onFilterChange={handleFilterChange}
              />

              {/* Add Filter Button */}
              <Button
                onClick={handleAddFilters}
                disabled={
                  !filePath ||
                  selectedFilterColumns.length === 0 ||
                  addFiltersLoading
                }
                className="w-full"
                variant="outline"
              >
                {addFiltersLoading ? "Adding Filters..." : "Add Filters"}
              </Button>
            </>
          )}

          {/* Task Selection (moved to TaskSelector) */}
          <TaskSelector
            task={task}
            setTask={setTask}
            sentimentMethod={sentimentMethod}
            setSentimentMethod={setSentimentMethod}
            sentimentModel={sentimentModel}
            setSentimentModel={setSentimentModel}
            emotionMethod={emotionMethod}
            setEmotionMethod={setEmotionMethod}
            emotionModel={emotionModel}
            setEmotionModel={setEmotionModel}
            topicMethod={topicMethod}
            setTopicMethod={setTopicMethod}
            topicModel={topicModel}
            setTopicModel={setTopicModel}
            topicBatchSize={topicBatchSize}
            setTopicBatchSize={setTopicBatchSize}
            customPrompt={customPrompt}
            setCustomPrompt={setCustomPrompt}
            TASK_OPTIONS={TASK_OPTIONS}
            CUSTOM_PROMPT_PLACEHOLDER={CUSTOM_PROMPT_PLACEHOLDER}
          />

          <Button
            onClick={handleSubmit}
            disabled={
              !selectedFile ||
              !textColumn ||
              isLoading ||
              !filtersReady ||
              !filterResult ||
              (task === "custom" && !customPrompt)
            }
            className="w-full"
          >
            {isLoading ? "Running Analysis..." : "Submit Task"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default InputPanel;
