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

interface SentimentSample {
  call_transcript: string;
  Sentiment: string;
}

interface SentimentChartData {
  label: string;
  value: number;
}

interface SentimentResult {
  sentiment_counts: Record<string, number>;
  sample: SentimentSample[];
  total: number;
  file_path?: string;
  chart_data: SentimentChartData[];
  pie_chart_path?: string;
  bar_chart_path?: string;
  summary?: string;
  bar_chart_data?: Array<{
    month: string;
    [sentiment: string]: number | string;
  }>;
}

interface SentimentOutputPanelProps {
  result: SentimentResult | null | undefined;
}

const sentimentColors: Record<string, string> = {
  POSITIVE: "#4caf50", // green
  NEGATIVE: "#f44336", // red
  NEUTRAL: "#2196f3", // blue
};

const getColorForSentiment = (sentiment: string) =>
  sentimentColors[sentiment] || "#607d8b";

const SentimentOutputPanel: React.FC<SentimentOutputPanelProps> = ({
  result,
}) => {
  // Always call hooks at the top level!
  const [barType, setBarType] = useState<"month_wise" | "year_wise">(
    "month_wise"
  );

  if (!result) return <div>No sentiment data available.</div>;
  const { sentiment_counts, chart_data, total, bar_chart_data, summary } =
    result;

  // Get current chart data
  const currentBarData =
    bar_chart_data && typeof bar_chart_data === "object"
      ? bar_chart_data[barType] || []
      : [];

  // Get keys for legend and bars
  const barKeys =
    currentBarData.length > 0
      ? Object.keys(currentBarData[0]).filter(
          (key) => key !== (barType === "month_wise" ? "month" : "year")
        )
      : [];

  return (
    <div className="space-y-8 p-6 bg-white rounded-lg shadow-md text-gray-900 dark:bg-neutral-900 dark:text-neutral-100">
      <h2 className="text-2xl font-extrabold text-primary mb-2 text-center dark:text-primary-200">
        Sentiment Analysis Results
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
            Sentiment Distribution:
          </span>
          <ul className="flex flex-wrap gap-4 mt-2">
            {Object.entries(sentiment_counts).map(([label, value]) => (
              <li
                key={label}
                className="px-3 py-1 rounded-full bg-gray-100 text-sm font-medium border border-gray-200 shadow-sm dark:bg-neutral-800 dark:text-neutral-100 dark:border-neutral-700"
              >
                <span
                  className="font-bold"
                  style={{ color: getColorForSentiment(label) }}
                >
                  {label}
                </span>
                : {value}{" "}
                <span className="text-gray-500 dark:text-gray-400">
                  ({((value / total) * 100).toFixed(1)}%)
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Interactive Pie Chart */}
      {chart_data && chart_data.length > 0 && (
        <div className="mb-10">
          <strong className="block text-xl font-extrabold text-gray-700 dark:text-gray-200 mb-4 text-left">
            Pie Chart
          </strong>
          <div className="flex justify-center items-center w-full">
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 shadow flex flex-col items-center">
              <PieChart width={500} height={300}>
                <Pie
                  data={chart_data}
                  dataKey="value"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  outerRadius={120}
                >
                  {chart_data.map((item) => (
                    <Cell
                      key={item.label}
                      fill={getColorForSentiment(item.label)}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) => [`${value} calls`, name]}
                />
              </PieChart>
              {/* Custom Legend */}
              <div className="mt-4 flex justify-center gap-6">
                {chart_data.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center gap-2 text-sm"
                  >
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{
                        backgroundColor: getColorForSentiment(item.label),
                      }}
                    />
                    <span className="text-gray-700 dark:text-gray-300 font-medium">
                      {item.label}: {item.value} (
                      {((item.value / total) * 100).toFixed(1)}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Bar Chart with Dropdown */}
      {bar_chart_data && (
        <div className="mb-10">
          <div className="flex items-center justify-between mb-2">
            <strong className="block text-xl font-extrabold text-gray-700 dark:text-gray-200 text-center">
              Bar Chart (Detailed)
            </strong>
            <div className="flex gap-4 items-center">
              {/* Dropdown */}
              <select
                value={barType}
                onChange={(e) =>
                  setBarType(e.target.value as "month_wise" | "year_wise")
                }
                className="px-3 py-2 rounded-lg border-2 border-primary bg-white dark:bg-neutral-800 dark:text-neutral-100 dark:border-primary focus:outline-none focus:ring-2 focus:ring-primary transition-all font-semibold shadow-sm"
              >
                <option value="month_wise" className="font-semibold">
                  Month Wise
                </option>
                <option value="year_wise" className="font-semibold">
                  Year Wise
                </option>
              </select>
              {/* Custom Legend */}
              <div className="flex gap-2 items-center">
                {barKeys.map((sentiment) => (
                  <div
                    key={sentiment}
                    className="flex items-center gap-1 px-2 py-1 rounded-full bg-gray-100 dark:bg-gray-700 text-sm font-medium border border-gray-200 dark:border-gray-600 shadow-sm"
                  >
                    <span
                      className="inline-block w-4 h-4 rounded-full"
                      style={{
                        backgroundColor: getColorForSentiment(sentiment),
                      }}
                    ></span>
                    <span className="font-bold text-gray-700 dark:text-gray-200">
                      {sentiment}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="flex justify-center items-center w-full">
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 shadow flex justify-center items-center">
              <BarChart width={600} height={300} data={currentBarData}>
                <XAxis
                  dataKey={barType === "month_wise" ? "month" : "year"}
                  label={{
                    value: barType === "month_wise" ? "Month" : "Year",
                    position: "insideBottom",
                    offset: -5,
                    style: { fontWeight: "bold", fill: "#64748b" },
                  }}
                  tick={{ fontSize: 12, fill: "#64748b" }}
                />
                <YAxis
                  label={{
                    value: "Count",
                    angle: -90,
                    position: "insideLeft",
                    style: { fontWeight: "bold", fill: "#64748b" },
                  }}
                  tick={{ fontSize: 12, fill: "#64748b" }}
                />
                <Tooltip
                  wrapperStyle={{ fontSize: "14px", fontWeight: "bold" }}
                />
                {barKeys.map((sentiment) => (
                  <Bar
                    key={sentiment}
                    dataKey={sentiment}
                    fill={getColorForSentiment(sentiment)}
                    radius={[6, 6, 0, 0]}
                  />
                ))}
              </BarChart>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SentimentOutputPanel;
