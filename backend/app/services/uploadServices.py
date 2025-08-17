from fastapi import UploadFile, HTTPException
from app.utils.logger import get_logger
from app.utils.file_utils import FileProcessor

logger = get_logger(__name__)

def process_upload_file(file: UploadFile):
    """
    Process the uploaded file: validate, read, and parse.
    Returns columns and shape info.
    """
    # Validate file type
    if not (file.filename.endswith('.csv') or file.filename.endswith('.xlsx')):
        raise HTTPException(status_code=400, detail="Invalid file type. Only .csv and .xlsx files are allowed.")

    # Read the file content
    content = file.file.read()
    logger.info(f"Received file: {file.filename}, Size: {len(content)} bytes")

    # Use FileProcessor class
    processor = FileProcessor(content, file.filename)
    try:
        processor.validate()
        processor.parse()
        columns, shape = processor.get_columns_and_shape()
        file_path = processor.save_to_static_uploads()
    except Exception as e:
        logger.error(f"File processing error: {e}")
        raise HTTPException(status_code=400, detail=str(e))

    return columns, shape, file_path


# POST /select-columns
# Description: Submits selected text and metadata columns and optional filters.


# Input:

#  {
#   "text_column": "Transcript",
#   "columns": ["Region", "Timestamp"],
#   "filters": {
#     "Region": "South",
#     "Timestamp": ["2024-06-01", "2024-06-30"]
#   },
#   "file_path": string
# }


# Output:

#  {
#   "filtered_data": [ { "Transcript": "...", "Region": "...", ... }, ... ]
# }


