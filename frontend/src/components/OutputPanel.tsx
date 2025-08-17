import { Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import SentimentOutputPanel from "./SentimentOutputPanel";
import EmotionOutputPanel from "./EmotionOutputPanel";
import TopicOutputPanel from "./TopicOutputPanel";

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
}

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

interface TopicSample {
  call_transcript: string;
  Topic: string;
}

interface TopicChartData {
  label: string;
  value: number;
}

interface TopicResult {
  topic_counts: Record<string, number>;
  sample: TopicSample[];
  total: number;
  file_path?: string;
  chart_data: TopicChartData[];
  pie_chart_path?: string;
  bar_chart_path?: string;
  bar_chart_data?: {
    month_wise: Array<{
      month: string;
      [topic: string]: number | string;
    }>;
    year_wise: Array<{
      year: string;
      [topic: string]: number | string;
    }>;
  };
}

interface OutputPanelProps {
  isLoading: boolean;
  results: {
    task?: string;
    result?: SentimentResult | EmotionResult | TopicResult;
  };
}

const OutputPanel = ({ isLoading, results }: OutputPanelProps) => {
  console.log(results);
  const mockData = [
    {
      id: 1,
      text: "Great product, love it!",
      sentiment: "Positive",
      confidence: 0.95,
    },
    {
      id: 2,
      text: "Not satisfied with quality",
      sentiment: "Negative",
      confidence: 0.87,
    },
    {
      id: 3,
      text: "Average experience",
      sentiment: "Neutral",
      confidence: 0.72,
    },
    {
      id: 4,
      text: "Excellent customer service",
      sentiment: "Positive",
      confidence: 0.92,
    },
    { id: 5, text: "Could be better", sentiment: "Negative", confidence: 0.78 },
  ];

  const chartData = [
    { name: "Positive", value: 45, color: "#0ea5e9" },
    { name: "Negative", value: 30, color: "#ef4444" },
    { name: "Neutral", value: 25, color: "#64748b" },
  ];

  const barData = [
    { month: "Jan", positive: 45, negative: 30, neutral: 25 },
    { month: "Feb", positive: 52, negative: 28, neutral: 20 },
    { month: "Mar", positive: 49, negative: 32, neutral: 19 },
  ];

  const handleExport = () => {
    // Mock CSV export
    const csvContent = mockData
      .map((row) => `"${row.text}","${row.sentiment}",${row.confidence}`)
      .join("\n");

    const blob = new Blob([`"Text","Sentiment","Confidence"\n${csvContent}`], {
      type: "text/csv",
    });

    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "analysis_results.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle>Analysis Results</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-64">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
            <p className="text-muted-foreground">Running analysis...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Render task-specific output panels
  if (results?.result) {
    const task = results.task || "sentiment"; // default to sentiment

    return (
      <div className="space-y-8 p-6 bg-white text-gray-900 rounded-lg shadow-md dark:bg-neutral-900 dark:text-neutral-100">
        {task === "sentiment" && (
          <SentimentOutputPanel result={results.result as SentimentResult} />
        )}
        {task === "emotion" && (
          <EmotionOutputPanel result={results.result as EmotionResult} />
        )}
        {task === "topic" && (
          <TopicOutputPanel result={results.result as TopicResult} />
        )}
        {/* Add other task types here as needed */}
        {!["sentiment", "emotion", "topic"].includes(task) && (
          <div className="text-center text-gray-500 dark:text-gray-400">
            <p>Unsupported task type: {task}</p>
          </div>
        )}
      </div>
    );
  }

  // ...existing code for other tasks or default output...
};

export default OutputPanel;
