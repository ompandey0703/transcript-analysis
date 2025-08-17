import matplotlib.pyplot as plt
import pandas as pd
from pathlib import Path
import uuid

def plot_emotion_pie_chart(chart_data, output_dir="static/charts", filename="emotion_pie.png"):
    """
    Generate pie chart for emotion distribution
    
    Args:
        chart_data: List of dicts with 'label' and 'value' keys
        output_dir: Directory to save chart
        filename: Base filename for chart
        
    Returns:
        str: Path to generated chart image
    """
    if not chart_data:
        return None
    
    # Create pie chart
    labels = [item["label"] for item in chart_data]
    values = [item["value"] for item in chart_data]
    
    # Color mapping for common emotions
    emotion_colors = {
        "joy": "#FFD700",          # Gold
        "love": "#FF69B4",         # Hot Pink
        "anger": "#FF4500",        # Red Orange
        "sadness": "#4682B4",      # Steel Blue
        "fear": "#8A2BE2",         # Blue Violet
        "surprise": "#FF8C00",     # Dark Orange
        "disgust": "#8B4513",      # Saddle Brown
        "neutral": "#808080",      # Gray
        "admiration": "#32CD32",   # Lime Green
        "amusement": "#FFB6C1",    # Light Pink
        "annoyance": "#DC143C",    # Crimson
        "approval": "#90EE90",     # Light Green
        "caring": "#FFC0CB",       # Pink
        "confusion": "#DDA0DD",    # Plum
        "curiosity": "#20B2AA",    # Light Sea Green
        "desire": "#FF1493",       # Deep Pink
        "disappointment": "#4169E1", # Royal Blue
        "disapproval": "#B22222",  # Fire Brick
        "embarrassment": "#FF6347", # Tomato
        "excitement": "#FF7F50",   # Coral
        "gratitude": "#98FB98",    # Pale Green
        "grief": "#2F4F4F",        # Dark Slate Gray
        "nervousness": "#9370DB",  # Medium Purple
        "optimism": "#00FF7F",     # Spring Green
        "pride": "#FFD700",        # Gold
        "realization": "#87CEEB",  # Sky Blue
        "relief": "#AFEEEE",       # Pale Turquoise
        "remorse": "#708090",      # Slate Gray
    }
    
    colors = [emotion_colors.get(label.lower(), "#CCCCCC") for label in labels]
    
    plt.figure(figsize=(10, 8))
    plt.pie(values, labels=labels, colors=colors, autopct='%1.1f%%', startangle=90)
    plt.title("Emotion Distribution", fontsize=16, fontweight='bold')
    plt.axis('equal')
    
    # Save chart
    Path(output_dir).mkdir(parents=True, exist_ok=True)
    unique_filename = f"emotion_pie_{uuid.uuid4().hex}.png"
    output_path = str(Path(output_dir) / unique_filename)
    plt.savefig(output_path, dpi=300, bbox_inches='tight')
    plt.close()
    
    return output_path

def plot_emotion_bar(filtered_file_path, emotion_col="Emotion", date_col="date", output_dir="static/charts", filename="emotion_bar_month.png"):
    """
    Generate bar chart for emotion distribution over time
    
    Args:
        filtered_file_path: Path to CSV file with emotion data
        emotion_col: Name of emotion column
        date_col: Name of date column
        output_dir: Directory to save chart
        filename: Base filename for chart
        
    Returns:
        tuple: (chart_path, chart_data_dict)
    """
    from pathlib import Path
    import uuid
    
    df = pd.read_csv(filtered_file_path)
    
    # Auto-detect date column if not present or not specified
    if date_col not in df.columns:
        date_candidates = [col for col in df.columns if 'date' in col.lower()]
        if date_candidates:
            date_col = date_candidates[0]
        else:
            datetime_cols = [col for col in df.columns if pd.api.types.is_datetime64_any_dtype(df[col])]
            if datetime_cols:
                date_col = datetime_cols[0]
            else:
                raise ValueError("No date column found in filtered data.")
    
    df[date_col] = pd.to_datetime(df[date_col], errors='coerce')
    df["month"] = df[date_col].dt.to_period("M")
    df["year"] = df[date_col].dt.year
    
    # Group by month
    grouped_month = df.groupby(["month", emotion_col]).size().unstack(fill_value=0)
    grouped_month.plot(kind="bar", stacked=True, figsize=(12, 8))
    plt.title("Emotion Distribution by Month", fontsize=16, fontweight='bold')
    plt.xlabel("Month")
    plt.ylabel("Count")
    plt.xticks(rotation=45)
    plt.tight_layout()
    
    Path(output_dir).mkdir(parents=True, exist_ok=True)
    unique_filename = f"emotion_bar_month_{uuid.uuid4().hex}.png"
    output_path = str(Path(output_dir) / unique_filename)
    plt.savefig(output_path, dpi=300, bbox_inches='tight')
    plt.close()
    
    bar_chart_data_month = grouped_month.reset_index().to_dict(orient="records")
    for row in bar_chart_data_month:
        if "month" in row:
            row["month"] = str(row["month"])
    
    # Group by year
    grouped_year = df.groupby(["year", emotion_col]).size().unstack(fill_value=0)
    bar_chart_data_year = grouped_year.reset_index().to_dict(orient="records")
    for row in bar_chart_data_year:
        if "year" in row:
            row["year"] = str(row["year"])

    # Combine both in a dict for frontend
    bar_chart_data = {
        "month_wise": bar_chart_data_month,
        "year_wise": bar_chart_data_year
    }
    
    print(f"emotion bar chart data {bar_chart_data}")
    return output_path, bar_chart_data
