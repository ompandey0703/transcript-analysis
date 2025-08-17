import React from "react";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface TopicOutputPanelProps {
  result: {
    topic_counts: Record<string, number>;
    sample: Array<{ call_transcript: string; Topic: string }>;
    total: number;
    chart_data: Array<{ label: string; value: number }>;
    bar_chart_data?: {
      month_wise: Array<{ [key: string]: number | string }>;
      year_wise: Array<{ [key: string]: number | string }>;
    };
    summary?: string;
  };
}

// Topic color mapping for consistent visualization
const TOPIC_COLORS: Record<string, string> = {
  billing: "#FF6B6B", // Red
  technical_support: "#4ECDC4", // Teal
  product_inquiry: "#45B7D1", // Blue
  customer_service: "#96CEB4", // Green
  shipping: "#FFEAA7", // Yellow
  account: "#DDA0DD", // Plum
  general_inquiry: "#98D8C8", // Mint
  other: "#F7DC6F", // Light Yellow
  complaint: "#FF7675", // Light Red
  compliment: "#00B894", // Dark Green
  request: "#0984E3", // Dark Blue
  question: "#6C5CE7", // Purple
  cancellation: "#FD79A8", // Pink
  upgrade: "#FDCB6E", // Orange
};

const getColorForTopic = (topic: string): string => {
  return TOPIC_COLORS[topic.toLowerCase()] || "#95A5A6"; // Default gray
};

const TopicOutputPanel: React.FC<TopicOutputPanelProps> = ({ result }) => {
  const { topic_counts, total, chart_data, bar_chart_data, summary } = result;
  const [selectedTimeframe, setSelectedTimeframe] = React.useState<
    "month" | "year"
  >("month");

  // Prepare bar chart data using useMemo
  const barData = React.useMemo(() => {
    if (!bar_chart_data) return [];
    return selectedTimeframe === "month"
      ? bar_chart_data.month_wise
      : bar_chart_data.year_wise;
  }, [bar_chart_data, selectedTimeframe]);

  const barKeys = React.useMemo(() => {
    if (!barData.length) return [];
    const keys = Object.keys(barData[0]).filter(
      (key) => key !== "month" && key !== "year"
    );
    return keys;
  }, [barData]);

  return (
    <div className="space-y-8">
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

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300">
            Total Calls Analyzed
          </h3>
          <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
            {total.toLocaleString()}
          </p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300">
            Topics Identified
          </h3>
          <p className="text-3xl font-bold text-green-600 dark:text-green-400">
            {Object.keys(topic_counts).length}
          </p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300">
            Most Common Topic
          </h3>
          <p className="text-xl font-bold text-purple-600 dark:text-purple-400 capitalize">
            {Object.entries(topic_counts).sort((a, b) => b[1] - a[1])[0]?.[0] ||
              "N/A"}
          </p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
          <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-200">
            Topic Distribution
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
                    fill={getColorForTopic(entry.label)}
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
                    style={{ backgroundColor: getColorForTopic(entry.label) }}
                  />
                  <span className="text-gray-700 dark:text-gray-300 capitalize truncate">
                    {entry.label.replace(/_/g, " ")}: {entry.value}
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
              Topic Trends
            </h3>
            <div className="flex gap-2">
              <button
                onClick={() => setSelectedTimeframe("month")}
                className={`px-3 py-1 rounded text-sm ${
                  selectedTimeframe === "month"
                    ? "bg-blue-500 text-white"
                    : "bg-gray-200 text-gray-700 dark:bg-gray-600 dark:text-gray-300"
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setSelectedTimeframe("year")}
                className={`px-3 py-1 rounded text-sm ${
                  selectedTimeframe === "year"
                    ? "bg-blue-500 text-white"
                    : "bg-gray-200 text-gray-700 dark:bg-gray-600 dark:text-gray-300"
                }`}
              >
                Yearly
              </button>
            </div>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={barData}
                margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey={selectedTimeframe === "month" ? "month" : "year"}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  tick={{ fontSize: 12, fill: "#64748b" }}
                />
                <YAxis
                  label={{
                    value: "Number of Calls",
                    angle: -90,
                    position: "insideLeft",
                    style: { fontWeight: "bold", fill: "#64748b" },
                  }}
                  tick={{ fontSize: 12, fill: "#64748b" }}
                />
                <Tooltip
                  wrapperStyle={{ fontSize: "14px", fontWeight: "bold" }}
                />
                <Legend />
                {barKeys.map((topic) => (
                  <Bar
                    key={topic}
                    dataKey={topic}
                    fill={getColorForTopic(topic)}
                    radius={[4, 4, 0, 0]}
                    name={topic.replace(/_/g, " ")}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Topic Breakdown */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
        <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-200">
          Topic Breakdown
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(topic_counts)
            .sort((a, b) => b[1] - a[1])
            .map(([topic, count]) => {
              const percentage = ((count / total) * 100).toFixed(1);
              return (
                <div
                  key={topic}
                  className="p-4 border border-gray-200 dark:border-gray-600 rounded-lg"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className="px-3 py-1 rounded-full text-sm font-medium text-white capitalize"
                      style={{
                        backgroundColor: getColorForTopic(topic),
                      }}
                    >
                      {topic.replace(/_/g, " ")}
                    </span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {percentage}%
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-gray-800 dark:text-gray-200">
                    {count.toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    calls
                  </div>
                  <div className="mt-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className="h-2 rounded-full"
                      style={{
                        backgroundColor: getColorForTopic(topic),
                        width: `${percentage}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};

export default TopicOutputPanel;
