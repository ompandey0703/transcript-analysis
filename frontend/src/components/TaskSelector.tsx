import React from "react";

interface TaskSelectorProps {
  task: string;
  setTask: (v: string) => void;
  sentimentMethod: string;
  setSentimentMethod: (v: string) => void;
  sentimentModel: string;
  setSentimentModel: (v: string) => void;
  emotionMethod: string;
  setEmotionMethod: (v: string) => void;
  emotionModel: string;
  setEmotionModel: (v: string) => void;
  topicMethod: string;
  setTopicMethod: (v: string) => void;
  topicModel: string;
  setTopicModel: (v: string) => void;
  topicBatchSize: number;
  setTopicBatchSize: (v: number) => void;
  customPrompt: string;
  setCustomPrompt: (v: string) => void;
  TASK_OPTIONS: { value: string; label: string }[];
  CUSTOM_PROMPT_PLACEHOLDER: string;
}

const TaskSelector: React.FC<TaskSelectorProps> = ({
  task,
  setTask,
  sentimentMethod,
  setSentimentMethod,
  sentimentModel,
  setSentimentModel,
  emotionMethod,
  setEmotionMethod,
  emotionModel,
  setEmotionModel,
  topicMethod,
  setTopicMethod,
  topicModel,
  setTopicModel,
  topicBatchSize,
  setTopicBatchSize,
  customPrompt,
  setCustomPrompt,
  TASK_OPTIONS,
  CUSTOM_PROMPT_PLACEHOLDER,
}) => {
  return (
    <div className="space-y-2">
      <label className="block font-semibold text-foreground dark:text-gray-200">
        Task
      </label>
      <select
        className="w-full border rounded px-2 py-1 bg-background text-foreground dark:bg-[#232326] dark:text-gray-100 dark:border-[#27272a]"
        value={task}
        onChange={(e) => {
          setTask(e.target.value);
          // Reset task-specific options when switching tasks
          if (e.target.value !== "sentiment") {
            setSentimentMethod("simple");
            setSentimentModel("simple");
          }
          if (e.target.value !== "emotion") {
            setEmotionMethod("simple");
            setEmotionModel("simple");
          }
          if (e.target.value !== "topic") {
            setTopicMethod("simple");
            setTopicModel("bert");
            setTopicBatchSize(16);
          }
        }}
      >
        {TASK_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      {/* Sentiment method/model options */}
      {task === "sentiment" && (
        <div className="space-y-2">
          <div>
            <label className="block font-medium mb-1">Sentiment Method</label>
            <div className="flex gap-4">
              {[
                { value: "chunked", label: "Chunked" },
                { value: "batched", label: "Batched" },
                { value: "simple", label: "Simple" },
              ].map((opt) => (
                <label
                  key={opt.value}
                  className="flex items-center gap-1 rounded-md px-2 py-1 cursor-pointer border border-input bg-background text-foreground dark:bg-[#232326] dark:text-gray-100 dark:border-[#27272a]"
                  style={{ borderRadius: "0.5rem" }}
                >
                  <input
                    type="radio"
                    name="sentiment-method"
                    value={opt.value}
                    checked={sentimentMethod === opt.value}
                    onChange={() => setSentimentMethod(opt.value)}
                    className="accent-primary rounded-full"
                  />
                  {opt.label}
                </label>
              ))}
            </div>
          </div>
          <div>
            <label className="block font-medium mb-1">Sentiment Model</label>
            <div className="flex gap-4">
              {[
                { value: "roberta", label: "RoBERTa" },
                { value: "distilbert", label: "DistilBERT" },
                { value: "simple", label: "Simple" },
              ].map((opt) => (
                <label
                  key={opt.value}
                  className="flex items-center gap-1 rounded-md px-2 py-1 cursor-pointer border border-input bg-background text-foreground dark:bg-[#232326] dark:text-gray-100 dark:border-[#27272a]"
                  style={{ borderRadius: "0.5rem" }}
                >
                  <input
                    type="radio"
                    name="sentiment-model"
                    value={opt.value}
                    checked={sentimentModel === opt.value}
                    onChange={() => setSentimentModel(opt.value)}
                    className="accent-primary rounded-full"
                  />
                  {opt.label}
                </label>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Emotion method/model options */}
      {task === "emotion" && (
        <div className="space-y-2">
          <div>
            <label className="block font-medium mb-1">Emotion Method</label>
            <div className="flex gap-4">
              {[
                { value: "chunked", label: "Chunked" },
                { value: "batched", label: "Batched" },
                { value: "simple", label: "Simple" },
              ].map((opt) => (
                <label
                  key={opt.value}
                  className="flex items-center gap-1 rounded-md px-2 py-1 cursor-pointer border border-input bg-background text-foreground dark:bg-[#232326] dark:text-gray-100 dark:border-[#27272a]"
                  style={{ borderRadius: "0.5rem" }}
                >
                  <input
                    type="radio"
                    name="emotion-method"
                    value={opt.value}
                    checked={emotionMethod === opt.value}
                    onChange={() => setEmotionMethod(opt.value)}
                    className="accent-primary rounded-full"
                  />
                  {opt.label}
                </label>
              ))}
            </div>
          </div>
          <div>
            <label className="block font-medium mb-1">Emotion Model</label>
            <div className="flex gap-4">
              {[
                { value: "goemotions", label: "GoEmotions" },
                { value: "simple", label: "Simple" },
              ].map((opt) => (
                <label
                  key={opt.value}
                  className="flex items-center gap-1 rounded-md px-2 py-1 cursor-pointer border border-input bg-background text-foreground dark:bg-[#232326] dark:text-gray-100 dark:border-[#27272a]"
                  style={{ borderRadius: "0.5rem" }}
                >
                  <input
                    type="radio"
                    name="emotion-model"
                    value={opt.value}
                    checked={emotionModel === opt.value}
                    onChange={() => setEmotionModel(opt.value)}
                    className="accent-primary rounded-full"
                  />
                  {opt.label}
                </label>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Topic method/model options */}
      {task === "topic" && (
        <div className="space-y-2">
          <div>
            <label className="block font-medium mb-1">Topic Method</label>
            <div className="flex gap-4">
              {[
                { value: "simple", label: "Simple (Keywords)" },
                {
                  value: "sentence_transformer",
                  label: "Sentence Transformer",
                },
                { value: "onnx", label: "ONNX Runtime (Fastest)" },
              ].map((opt) => (
                <label
                  key={opt.value}
                  className="flex items-center gap-1 rounded-md px-2 py-1 cursor-pointer border border-input bg-background text-foreground dark:bg-[#232326] dark:text-gray-100 dark:border-[#27272a]"
                  style={{ borderRadius: "0.5rem" }}
                >
                  <input
                    type="radio"
                    name="topic-method"
                    value={opt.value}
                    checked={topicMethod === opt.value}
                    onChange={() => setTopicMethod(opt.value)}
                    className="accent-primary rounded-full"
                  />
                  {opt.label}
                </label>
              ))}
            </div>
          </div>
          <div>
            <label className="block font-medium mb-1">Topic Model</label>
            <div className="flex gap-4">
              {[
                { value: "bert", label: "BERT (MiniLM-L6-v2)" },
                { value: "simple", label: "Simple Keywords" },
              ].map((opt) => (
                <label
                  key={opt.value}
                  className="flex items-center gap-1 rounded-md px-2 py-1 cursor-pointer border border-input bg-background text-foreground dark:bg-[#232326] dark:text-gray-100 dark:border-[#27272a]"
                  style={{ borderRadius: "0.5rem" }}
                >
                  <input
                    type="radio"
                    name="topic-model"
                    value={opt.value}
                    checked={topicModel === opt.value}
                    onChange={() => setTopicModel(opt.value)}
                    className="accent-primary rounded-full"
                  />
                  {opt.label}
                </label>
              ))}
            </div>
          </div>
          {(topicMethod === "sentence_transformer" ||
            topicMethod === "onnx") && (
            <div>
              <label className="block font-medium mb-1">Batch Size</label>
              <input
                type="number"
                className="w-20 border rounded px-2 py-1 bg-background text-foreground dark:bg-[#232326] dark:text-gray-100 dark:border-[#27272a]"
                value={topicBatchSize}
                onChange={(e) => setTopicBatchSize(Number(e.target.value))}
                min={1}
                max={64}
              />
              <span className="ml-2 text-sm text-gray-500 dark:text-gray-400">
                (1-64, higher = faster but more memory)
              </span>
            </div>
          )}
        </div>
      )}

      {task === "custom" && (
        <textarea
          className="w-full border rounded px-2 py-1 bg-background text-foreground dark:bg-[#232326] dark:text-gray-100 dark:border-[#27272a]"
          rows={3}
          placeholder={CUSTOM_PROMPT_PLACEHOLDER}
          value={customPrompt}
          onChange={(e) => setCustomPrompt(e.target.value)}
        />
      )}
    </div>
  );
};

export default TaskSelector;
