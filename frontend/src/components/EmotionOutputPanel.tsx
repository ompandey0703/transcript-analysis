import React, { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

interface EmotionSample {
  call_transcript: string;
  Emotion: string;
}

interface EmotionChartData {
  label: string;
  value: number;
}

interface EmotionResult {
  emotion_counts: Record<string, number>;
  sample: EmotionSample[];
  total: number;
  file_path?: string;
  chart_data: EmotionChartData[];
  pie_chart_path?: string;
  bar_chart_path?: string;
  summary?: string;
  bar_chart_data?: {
    month_wise: Array<{
      month: string;
      [emotion: string]: number | string;
    }>;
    year_wise: Array<{
      year: string;
      [emotion: string]: number | string;
    }>;
  };
}

interface EmotionOutputPanelProps {
  result: EmotionResult | null | undefined;
}

const emotionColors: Record<string, string> = {
  joy: "#FFD700", // Gold
  love: "#FF69B4", // Hot Pink
  anger: "#FF4500", // Red Orange
  sadness: "#4682B4", // Steel Blue
  fear: "#8A2BE2", // Blue Violet
  surprise: "#FF8C00", // Dark Orange
  disgust: "#8B4513", // Saddle Brown
  neutral: "#808080", // Gray
  admiration: "#32CD32", // Lime Green
  amusement: "#FFB6C1", // Light Pink
  annoyance: "#DC143C", // Crimson
  approval: "#90EE90", // Light Green
  caring: "#FFC0CB", // Pink
  confusion: "#DDA0DD", // Plum
  curiosity: "#20B2AA", // Light Sea Green
  desire: "#FF1493", // Deep Pink
  disappointment: "#4169E1", // Royal Blue
  disapproval: "#B22222", // Fire Brick
  embarrassment: "#FF6347", // Tomato
  excitement: "#FF7F50", // Coral
  gratitude: "#98FB98", // Pale Green
  grief: "#2F4F4F", // Dark Slate Gray
  nervousness: "#9370DB", // Medium Purple
  optimism: "#00FF7F", // Spring Green
  pride: "#FFD700", // Gold
  realization: "#87CEEB", // Sky Blue
  relief: "#AFEEEE", // Pale Turquoise
  remorse: "#708090", // Slate Gray
};

const getColorForEmotion = (emotion: string) =>
  emotionColors[emotion.toLowerCase()] || "#CCCCCC";

const EmotionOutputPanel: React.FC<EmotionOutputPanelProps> = ({ result }) => {
  const [selectedTimeframe, setSelectedTimeframe] = useState<"month" | "year">(
    "month"
  );

  if (!result) {
    return (
      <div className="text-gray-500 dark:text-gray-400 text-center py-8">
        No emotion analysis results to display.
      </div>
    );
  }

  const { emotion_counts, sample, total, chart_data, bar_chart_data, summary } =
    result;

  const barData =
    selectedTimeframe === "month"
      ? bar_chart_data?.month_wise || []
      : bar_chart_data?.year_wise || [];

  // Get all unique emotions for consistent coloring
  const allEmotions = Object.keys(emotion_counts);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-extrabold text-primary mb-2 text-center dark:text-primary-200">
        Emotion Analysis Results
      </h2>

      {/* AI Summary Section */}
      {summary && (
        <div className="p-4 mb-6 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-100 dark:border-blue-800">
          <h3 className="text-lg font-semibold text-blue-800 dark:text-blue-300 mb-2">
            AI Analysis Summary
          </h3>
          <p className="text-gray-700 dark:text-gray-300 whitespace-pre-line">
            {summary}
          </p>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
        <div className="text-lg font-semibold text-gray-700 dark:text-gray-200">
          <span className="text-gray-500 dark:text-gray-400">
            Total Calls Analyzed:
          </span>{" "}
          <span className="text-primary font-bold dark:text-primary-200">
            {total}
          </span>
        </div>
        <div>
          <span className="font-semibold text-gray-700 dark:text-gray-200">
            Emotion Distribution:
          </span>
          <ul className="flex flex-wrap gap-4 mt-2">
            {Object.entries(emotion_counts).map(([label, value]) => (
              <li
                key={label}
                className="flex items-center gap-2 text-sm font-medium"
              >
                <div
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: getColorForEmotion(label) }}
                ></div>
                <span className="text-gray-700 dark:text-gray-200 capitalize">
                  {label}: {value}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
          <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-200">
            Emotion Distribution
          </h3>
          <div className="flex flex-col items-center">
            <PieChart width={400} height={300}>
              <Pie
                data={chart_data}
                cx="50%"
                cy="50%"
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {chart_data.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={getColorForEmotion(entry.label)}
                  />
                ))}
              </Pie>
              <Tooltip formatter={(value, name) => [`${value} calls`, name]} />
            </PieChart>
            {/* Custom Legend */}
            <div className="mt-4 grid grid-cols-2 gap-2 max-w-md">
              {chart_data.map((entry, index) => (
                <div key={index} className="flex items-center gap-2 text-sm">
                  <div
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: getColorForEmotion(entry.label) }}
                  />
                  <span className="text-gray-700 dark:text-gray-300 capitalize truncate">
                    {entry.label}: {entry.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bar Chart */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200">
              Emotion Trends
            </h3>
            <div className="flex gap-2">
              <button
                onClick={() => setSelectedTimeframe("month")}
                className={`px-3 py-1 text-sm rounded ${
                  selectedTimeframe === "month"
                    ? "bg-primary text-white"
                    : "bg-gray-200 text-gray-700 dark:bg-gray-600 dark:text-gray-300"
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setSelectedTimeframe("year")}
                className={`px-3 py-1 text-sm rounded ${
                  selectedTimeframe === "year"
                    ? "bg-primary text-white"
                    : "bg-gray-200 text-gray-700 dark:bg-gray-600 dark:text-gray-300"
                }`}
              >
                Yearly
              </button>
            </div>
          </div>
          <div className="flex justify-center">
            <BarChart width={400} height={300} data={barData}>
              <XAxis
                dataKey={selectedTimeframe === "month" ? "month" : "year"}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis />
              <Tooltip />
              {allEmotions.map((emotion) => (
                <Bar
                  key={emotion}
                  dataKey={emotion}
                  stackId="a"
                  fill={getColorForEmotion(emotion)}
                />
              ))}
            </BarChart>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmotionOutputPanel;
