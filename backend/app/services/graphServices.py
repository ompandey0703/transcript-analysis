import uuid
from app.models.pydanticModels import SentimentResult, EmotionResult
from typing import Optional
from fastapi import BackgroundTasks

# In-memory job store for demonstration (replace with Redis/db in production)
job_store = {}

def start_graph_job(request_data: dict, background_tasks: BackgroundTasks) -> str:
    job_id = str(uuid.uuid4())
    job_store[job_id] = None  # Mark as pending
    background_tasks.add_task(run_graph_flow, job_id, request_data)
    return job_id

def run_graph_flow(job_id: str, request_data: dict):
    import pandas as pd

    # Prepare state using parameters from request_data
    if "filtered_file_path" in request_data and "transcript_column" in request_data:
        df = pd.read_csv(request_data["filtered_file_path"])
        transcript_col = request_data["transcript_column"]
    else:
        df = pd.DataFrame({
            "transcript": ["This call was great", "I'm very unhappy with the service."]
        })
        transcript_col = "transcript"

    # Build state for all tasks
    state = {
        "data": df,
        "transcript_col": transcript_col,
        "batch_size": 8,
        # Add more fields from request_data as needed
        **request_data
    }
    
    # Set task-specific defaults if not provided
    task = request_data.get("task", "sentiment")
    if task == "emotion":
        # Emotion-specific defaults
        state["method"] = request_data.get("method", "simple")
        state["model"] = request_data.get("model", "goemotions")
    elif task == "topic":
        # Topic-specific defaults  
        state["method"] = request_data.get("method", "onnx")  # Try ONNX first, fallback to simple
        state["model"] = request_data.get("model", "bert")
    elif task == "sentiment":
        # Sentiment-specific defaults
        state["method"] = request_data.get("method", "simple")
        state["model"] = request_data.get("model", "roberta")  # Use RoBERTa ONNX model by default
    else:
        # Generic defaults
        state["method"] = request_data.get("method", "simple")
        state["model"] = request_data.get("model", "simple")
    # print(f"Starting graph job {job_id} with state: {state}")

    # Select node/function based on task
    task = request_data.get("task", "sentiment")
    if task == "sentiment":
        from app.langgraph.nodes.run_sentiment import run_sentiment_node
        from app.visualization.sentiment import plot_sentiment_pie_chart, plot_sentiment_bar
        

        result_state = run_sentiment_node(state)
        df = result_state["data"]
        sentiment_counts = df["Sentiment"].value_counts().to_dict()
        sample = df[[transcript_col, "Sentiment"]].head(10).to_dict(orient="records")
        total = len(df)
        chart_data = [{"label": k, "value": v} for k, v in sentiment_counts.items()]

        # Overwrite filtered CSV with sentiment results
        if "filtered_file_path" in request_data:
            df.to_csv(request_data["filtered_file_path"], index=False)

        # Generate chart images
        pie_chart_path = plot_sentiment_pie_chart(chart_data)
        bar_chart_path, bar_chart_data = plot_sentiment_bar(
            request_data["filtered_file_path"],
            sentiment_col="Sentiment",
            date_col="date"
        )

        result = SentimentResult(
            sentiment_counts=sentiment_counts,
            sample=sample,
            total=total,
            file_path=request_data["filtered_file_path"],
            chart_data=chart_data,
            pie_chart_path=pie_chart_path,
            bar_chart_path=bar_chart_path,
            bar_chart_data=bar_chart_data
        )

        # Add summarization
        from app.langgraph.nodes.run_summarizer import run_summarizer_node
        summary_state = {
            "task": task,
            "result": result.dict(),
            "sentiment_counts": sentiment_counts,
            "data": df,
            "metrics": {
                "total_calls": total,
                "positive_ratio": sentiment_counts.get("positive", 0) / total if total > 0 else 0,
                "negative_ratio": sentiment_counts.get("negative", 0) / total if total > 0 else 0,
            }
        }
        summary_result = run_summarizer_node(summary_state)
        result_dict = result.dict()
        result_dict["summary"] = summary_result.get("summary", "")
        job_store[job_id] = {"task": task, "result": result_dict}
    elif task == "emotion":
        from app.langgraph.nodes.run_emotion import run_emotion_node
        from app.visualization.emotion import plot_emotion_pie_chart, plot_emotion_bar
        
        result_state = run_emotion_node(state)
        df = result_state["data"]
        emotion_counts = df["Emotion"].value_counts().to_dict()
        # Create properly formatted sample data
        sample_df = df[[transcript_col, "Emotion"]].head(10).copy()
        sample_df = sample_df.rename(columns={transcript_col: "call_transcript"})
        sample = sample_df.to_dict(orient="records")
        total = len(df)
        chart_data = [{"label": k, "value": v} for k, v in emotion_counts.items()]

        # Overwrite filtered CSV with emotion results
        if "filtered_file_path" in request_data:
            df.to_csv(request_data["filtered_file_path"], index=False)

        # Generate chart images
        pie_chart_path = plot_emotion_pie_chart(chart_data)
        bar_chart_path, bar_chart_data = plot_emotion_bar(
            request_data["filtered_file_path"],
            emotion_col="Emotion",
            date_col="date"
        )

        result = EmotionResult(
            emotion_counts=emotion_counts,
            sample=sample,
            total=total,
            file_path=request_data["filtered_file_path"],
            chart_data=chart_data,
            pie_chart_path=pie_chart_path,
            bar_chart_path=bar_chart_path,
            bar_chart_data=bar_chart_data
        )

        # Add summarization
        from app.langgraph.nodes.run_summarizer import run_summarizer_node
        summary_state = {
            "task": task,
            "result": result.dict(),
            "emotion_counts": emotion_counts,
            "data": df,
            "metrics": {
                "total_calls": total,
                "dominant_emotion": max(emotion_counts.items(), key=lambda x: x[1])[0],
                "emotion_diversity": len(emotion_counts)
            }
        }
        summary_result = run_summarizer_node(summary_state)
        result_dict = result.dict()
        result_dict["summary"] = summary_result.get("summary", "")
        job_store[job_id] = {"task": task, "result": result_dict}
    elif task == "topic":
        from app.langgraph.nodes.run_topic import run_topic_node
        from app.visualization.topic import plot_topic_pie_chart, plot_topic_bar
        from app.models.pydanticModels import TopicResult
        
        result_state = run_topic_node(state)
        df = result_state["data"]
        topic_counts = df["Topic"].value_counts().to_dict()
        # Create properly formatted sample data
        sample_df = df[[transcript_col, "Topic"]].head(10).copy()
        sample_df = sample_df.rename(columns={transcript_col: "call_transcript"})
        sample = sample_df.to_dict(orient="records")
        total = len(df)
        chart_data = [{"label": k, "value": v} for k, v in topic_counts.items()]

        # Overwrite filtered CSV with topic results
        if "filtered_file_path" in request_data:
            df.to_csv(request_data["filtered_file_path"], index=False)

        # Generate chart images
        pie_chart_path = plot_topic_pie_chart(chart_data)
        bar_chart_path, bar_chart_data = plot_topic_bar(
            request_data["filtered_file_path"],
            topic_col="Topic",
            date_col="date"
        )

        result = TopicResult(
            topic_counts=topic_counts,
            sample=sample,
            total=total,
            file_path=request_data["filtered_file_path"],
            chart_data=chart_data,
            pie_chart_path=pie_chart_path,
            bar_chart_path=bar_chart_path,
            bar_chart_data=bar_chart_data
        )

        # Add summarization
        from app.langgraph.nodes.run_summarizer import run_summarizer_node
        summary_state = {
            "task": task,
            "result": result.dict(),
            "topic_counts": topic_counts,
            "data": df,
            "metrics": {
                "total_calls": total,
                "unique_topics": len(topic_counts),
                "dominant_topic": max(topic_counts.items(), key=lambda x: x[1])[0]
            }
        }
        summary_result = run_summarizer_node(summary_state)
        result_dict = result.dict()
        result_dict["summary"] = summary_result.get("summary", "")
        job_store[job_id] = {"task": task, "result": result_dict}
    elif task == "summarizer":
        from app.langgraph.nodes.run_summarizer import run_summarizer_node
        result_state = run_summarizer_node(state)
        # ...handle summarizer result formatting here...
        job_store[job_id] = {"task": task, "result": result_state}
    elif task == "custom":
        from app.langgraph.nodes.handle_prompt import run_custom_prompt
        result_state = run_custom_prompt(state)
        # ...handle custom result formatting here...
        job_store[job_id] = {"task": task, "result": result_state}
    else:
        job_store[job_id] = {"task": task, "error": f"Unknown task: {task}"}

def get_graph_job_result(job_id: str) -> Optional[dict]:
    return job_store.get(job_id)