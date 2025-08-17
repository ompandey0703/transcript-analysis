from typing import Any, Dict, List, Optional, TypedDict
from pydantic import BaseModel

class FilterRequest(BaseModel):
    file_path: str
    filters: Dict[str, Any]
    transcript_column: str = None

class FilterResponse(BaseModel):
    status: str
    filtered_data_preview: List[Dict[str, Any]]
    filtered_file_path: str
    num_rows: int
    transcript_column: str = None


class PrepareFiltersRequest(BaseModel):
    file_path: str
    selected_columns: List[str]

class PrepareFiltersResponse(BaseModel):
    status: str
    file_path: str
    filters: Dict[str, Any]
    
class UploadResponse(BaseModel): 
    status: str
    columns: list
    shape: dict
    file_path: str
    message: str
    
class AppState(TypedDict):
    text: str
    task: str
    result: str

class SentimentChartData(BaseModel):
    label: str
    value: int

class SentimentSample(BaseModel):
    transcript: str
    sentiment: str

class SentimentResult(BaseModel):
    sentiment_counts: Dict[str, int]
    sample: List[Dict[str, Any]]
    total: int
    file_path: Optional[str] = None
    chart_data: List[Dict[str, Any]]
    pie_chart_path: Optional[str] = None
    bar_chart_path: Optional[str] = None
    bar_chart_data: Optional[Dict[str, Any]] = None
    summary: Optional[str] = None
    chart_data: List[SentimentChartData]
    pie_chart_path: Optional[str] = None
    bar_chart_path: Optional[str] = None
    # Update: bar_chart_data can be a dict with "month_wise" and "year_wise" lists
    bar_chart_data: Optional[Dict[str, List[Dict[str, Any]]]] = None  # For interactive bar chart rendering

class EmotionChartData(BaseModel):
    label: str
    value: int

class EmotionResult(BaseModel):
    emotion_counts: Dict[str, int]
    sample: List[Dict[str, Any]]
    total: int
    file_path: Optional[str] = None
    chart_data: List[EmotionChartData]
    pie_chart_path: Optional[str] = None
    bar_chart_path: Optional[str] = None
    bar_chart_data: Optional[Dict[str, List[Dict[str, Any]]]] = None  # For interactive bar chart rendering
    summary: Optional[str] = None

class TopicChartData(BaseModel):
    label: str
    value: int

class TopicResult(BaseModel):
    topic_counts: Dict[str, int]
    sample: List[Dict[str, Any]]
    total: int
    file_path: Optional[str] = None
    chart_data: List[TopicChartData]
    pie_chart_path: Optional[str] = None
    bar_chart_path: Optional[str] = None
    bar_chart_data: Optional[Dict[str, List[Dict[str, Any]]]] = None  # For interactive bar chart rendering
    summary: Optional[str] = None


class GraphJobRequest(BaseModel):
    filtered_file_path: str
    transcript_column: str
    task: str  # e.g., "sentiment", "emotion", "topic", "prompt"
    method: Optional[str] = None  # Optional, for method-based tasks
    model: Optional[str] = None  # Optional, for model-based tasks
    prompt: Optional[str] = None  # Optional, for prompt-based tasks
