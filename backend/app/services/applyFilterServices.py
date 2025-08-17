import pandas as pd
import uuid
import os
from app.utils.logger import get_logger

logger = get_logger(__name__)

def apply_filters_to_file(file_path: str, filters: dict):
    """
    Expects file_path: str and filters: dict
    Applies filters to the CSV file at file_path and returns the filtered DataFrame,
    the output file path, and a preview of the filtered data.
    """
    df = pd.read_csv(file_path)
    logger.info(f"Initial columns: {df.columns.tolist()}")
    logger.info(f"Initial row count: {len(df)}")
    logger.info(f"Filters: {filters}")

    for column, filter_config in filters.items():
        if column not in df.columns:
            logger.warning(f"Column '{column}' not found in DataFrame. Skipping.")
            continue
        before = len(df)
        if isinstance(filter_config, list):  # categorical
            logger.info(f"Unique values in '{column}' before filter: {df[column].unique()}")
            df = df[df[column].isin(filter_config)]
        elif isinstance(filter_config, dict) and "start" in filter_config and "end" in filter_config:  # datetime
            logger.info(f"Date range in '{column}' before filter: {df[column].min()} to {df[column].max()}")
            df[column] = pd.to_datetime(df[column], errors="coerce")
            df = df[df[column].between(filter_config["start"], filter_config["end"])]
        elif isinstance(filter_config, dict) and "min" in filter_config and "max" in filter_config:  # numeric
            logger.info(f"Min/Max in '{column}' before filter: {df[column].min()} to {df[column].max()}")
            # Ensure min/max are numbers (handle string input from frontend)
            try:
                min_val = float(filter_config["min"])
                max_val = float(filter_config["max"])
            except Exception as e:
                logger.error(f"Could not convert min/max to float for column '{column}': {e}")
                continue
            df = df[df[column].between(min_val, max_val)]
        logger.info(f"After filtering '{column}': {len(df)} rows (removed {before - len(df)})")

    logger.info(f"Filtered row count: {len(df)}")

    
    # Save filtered CSV
    filename = f"filtered_{uuid.uuid4().hex[:8]}.csv"
    output_dir = os.path.join("static", "filtered")
    os.makedirs(output_dir, exist_ok=True)
    output_path = os.path.join(output_dir, filename)
    df.to_csv(output_path, index=False)

    return {
        "filtered_data_preview": df.head(20).to_dict(orient="records"),
        # "transcript_column": 
        "filtered_file_path": output_path,
        "num_rows": len(df)
    }