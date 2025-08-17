from pathlib import Path
import pandas as pd
from app.utils.logger import get_logger
from app.utils.file_utils import FileProcessor
from app.utils.preprocessing import Preprocessor

logger = get_logger(__name__)

def to_python_type(val):
    if hasattr(val, "item"):
        return val.item()
    return val

def analyze_columns(file_path: Path, selected_columns: list):
    result = {}

    # Read file content and use FileProcessor
    with open(file_path, "rb") as f:
        content = f.read()
    processor = FileProcessor(content, str(file_path))
    processor.parse() # Convert date columns if needed
    preprocessor = Preprocessor(processor.df)
    preprocessor.convert_date_columns()
    df = preprocessor.df
    for col in selected_columns:
        if col not in df.columns:
            continue

        if pd.api.types.is_numeric_dtype(df[col]):
            result[col] = {
                "type": "numerical",
                "min": to_python_type(df[col].min()),
                "max": to_python_type(df[col].max())
            }
        elif pd.api.types.is_datetime64_any_dtype(df[col]):
            result[col] = {
                "type": "datetime",
                "min": str(df[col].min()),
                "max": str(df[col].max())
            }
        elif df[col].nunique() < 100:  # reasonable cutoff
            result[col] = {
                "type": "categorical",
                "unique_values": df[col].dropna().unique().tolist()
            }
        else:
            result[col] = {"type": "text"}

    return result