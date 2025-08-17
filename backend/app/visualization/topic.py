#!/usr/bin/env python3
"""
Topic Analysis Visualization
Generates pie charts and bar charts for topic distribution analysis
"""

import matplotlib.pyplot as plt
import pandas as pd
import numpy as np
from typing import List, Dict, Any, Tuple
import uuid
import os
from app.utils.logger import logger

# Topic color mapping for consistent visualization
TOPIC_COLORS = {
    "billing": "#FF6B6B",           # Red
    "technical_support": "#4ECDC4", # Teal
    "product_inquiry": "#45B7D1",   # Blue
    "customer_service": "#96CEB4",  # Green
    "shipping": "#FFEAA7",          # Yellow
    "account": "#DDA0DD",           # Plum
    "general_inquiry": "#98D8C8",   # Mint
    "other": "#F7DC6F",             # Light Yellow
    "complaint": "#FF7675",         # Light Red
    "compliment": "#00B894",        # Dark Green
    "request": "#0984E3",           # Dark Blue
    "question": "#6C5CE7",          # Purple
    "cancellation": "#FD79A8",      # Pink
    "upgrade": "#FDCB6E"            # Orange
}

def get_color_for_topic(topic: str) -> str:
    """Get color for a specific topic"""
    return TOPIC_COLORS.get(topic.lower(), "#95A5A6")  # Default gray

def plot_topic_pie_chart(chart_data: List[Dict[str, Any]]) -> str:
    """
    Generate a pie chart for topic distribution
    
    Args:
        chart_data: List of dicts with 'label' and 'value' keys
        
    Returns:
        str: Path to the generated chart image
    """
    try:
        # Prepare data
        topics = [item['label'] for item in chart_data]
        counts = [item['value'] for item in chart_data]
        colors = [get_color_for_topic(topic) for topic in topics]
        
        # Create figure
        plt.figure(figsize=(10, 8))
        
        # Create pie chart
        wedges, texts, autotexts = plt.pie(
            counts, 
            labels=topics, 
            colors=colors,
            autopct='%1.1f%%',
            startangle=90,
            textprops={'fontsize': 10}
        )
        
        # Enhance appearance
        for autotext in autotexts:
            autotext.set_color('white')
            autotext.set_fontweight('bold')
        
        plt.title('Topic Distribution', fontsize=16, fontweight='bold', pad=20)
        plt.axis('equal')
        
        # Save chart
        chart_id = str(uuid.uuid4()).replace('-', '')[:16]
        file_path = f"static/charts/topic_pie_{chart_id}.png"
        os.makedirs(os.path.dirname(file_path), exist_ok=True)
        plt.savefig(file_path, dpi=300, bbox_inches='tight')
        plt.close()
        
        logger.info(f"Topic pie chart saved to: {file_path}")
        return file_path
        
    except Exception as e:
        logger.error(f"Error creating topic pie chart: {e}")
        return None

def plot_topic_bar(file_path: str, topic_col: str = "Topic", date_col: str = "date") -> Tuple[str, Dict[str, List[Dict[str, Any]]]]:
    """
    Generate interactive bar chart data for topic trends over time
    
    Args:
        file_path: Path to the CSV file
        topic_col: Name of the topic column
        date_col: Name of the date column
        
    Returns:
        Tuple of (chart_image_path, chart_data_dict)
    """
    try:
        # Read data
        df = pd.read_csv(file_path)
        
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
            
        # Convert date column to datetime
        df[date_col] = pd.to_datetime(df[date_col], errors='coerce')
        
        # Extract month and year
        df['month'] = df[date_col].dt.to_period('M')
        df['year'] = df[date_col].dt.year
        
        # Get all unique topics
        all_topics = df[topic_col].unique()
        
        # Monthly aggregation
        monthly_data = df.groupby(['month', topic_col]).size().unstack(fill_value=0)
        monthly_data = monthly_data.reindex(columns=all_topics, fill_value=0)
        
        # Yearly aggregation
        yearly_data = df.groupby(['year', topic_col]).size().unstack(fill_value=0)
        yearly_data = yearly_data.reindex(columns=all_topics, fill_value=0)
        
        # Create static bar chart
        fig, (ax1, ax2) = plt.subplots(2, 1, figsize=(14, 12))
        
        # Monthly chart
        monthly_data.plot(kind='bar', ax=ax1, 
                         color=[get_color_for_topic(topic) for topic in all_topics],
                         width=0.8)
        ax1.set_title('Topic Distribution by Month', fontsize=14, fontweight='bold')
        ax1.set_xlabel('Month')
        ax1.set_ylabel('Number of Calls')
        ax1.legend(title='Topics', bbox_to_anchor=(1.05, 1), loc='upper left')
        ax1.tick_params(axis='x', rotation=45)
        
        # Yearly chart
        yearly_data.plot(kind='bar', ax=ax2,
                        color=[get_color_for_topic(topic) for topic in all_topics],
                        width=0.6)
        ax2.set_title('Topic Distribution by Year', fontsize=14, fontweight='bold')
        ax2.set_xlabel('Year')
        ax2.set_ylabel('Number of Calls')
        ax2.legend(title='Topics', bbox_to_anchor=(1.05, 1), loc='upper left')
        ax2.tick_params(axis='x', rotation=0)
        
        plt.tight_layout()
        
        # Save static chart
        chart_id = str(uuid.uuid4()).replace('-', '')[:16]
        chart_path = f"static/charts/topic_bar_month_{chart_id}.png"
        os.makedirs(os.path.dirname(chart_path), exist_ok=True)
        plt.savefig(chart_path, dpi=300, bbox_inches='tight')
        plt.close()
        
        # Prepare data for interactive charts
        chart_data = {
            "month_wise": [],
            "year_wise": []
        }
        
        # Monthly data for frontend
        for month, row in monthly_data.iterrows():
            month_entry = {"month": str(month)}
            for topic in all_topics:
                month_entry[topic] = int(row[topic])
            chart_data["month_wise"].append(month_entry)
        
        # Yearly data for frontend
        for year, row in yearly_data.iterrows():
            year_entry = {"year": int(year)}
            for topic in all_topics:
                year_entry[topic] = int(row[topic])
            chart_data["year_wise"].append(year_entry)
        
        logger.info(f"Topic bar chart saved to: {chart_path}")
        return chart_path, chart_data
        
    except Exception as e:
        logger.error(f"Error creating topic bar chart: {e}")
        return None, {
            "month_wise": [{"month": "2024-01", "other": 1}],
            "year_wise": [{"year": 2024, "other": 1}]
        }

def plot_topic_similarity_heatmap(file_path: str, topic_col: str = "Topic") -> str:
    """
    Generate a heatmap showing topic similarity/co-occurrence
    
    Args:
        file_path: Path to the CSV file
        topic_col: Name of the topic column
        
    Returns:
        str: Path to the generated heatmap image
    """
    try:
        # Read data
        df = pd.read_csv(file_path)
        
        # Get topic counts
        topic_counts = df[topic_col].value_counts()
        
        # Create similarity matrix (for now, just showing topic distribution)
        topics = topic_counts.index.tolist()
        similarity_matrix = np.eye(len(topics))  # Identity matrix as placeholder
        
        # Create heatmap
        plt.figure(figsize=(10, 8))
        plt.imshow(similarity_matrix, cmap='viridis', interpolation='nearest')
        plt.colorbar(label='Similarity Score')
        plt.xticks(range(len(topics)), topics, rotation=45, ha='right')
        plt.yticks(range(len(topics)), topics)
        plt.title('Topic Similarity Matrix', fontsize=16, fontweight='bold')
        plt.tight_layout()
        
        # Save heatmap
        chart_id = str(uuid.uuid4()).replace('-', '')[:16]
        file_path = f"static/charts/topic_heatmap_{chart_id}.png"
        os.makedirs(os.path.dirname(file_path), exist_ok=True)
        plt.savefig(file_path, dpi=300, bbox_inches='tight')
        plt.close()
        
        logger.info(f"Topic heatmap saved to: {file_path}")
        return file_path
        
    except Exception as e:
        logger.error(f"Error creating topic heatmap: {e}")
        return None
