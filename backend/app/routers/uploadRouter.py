# POST /upload
# Consumes:
# multipart/form-data

# File types: .csv, .xlsx

from fastapi import APIRouter, File, UploadFile, HTTPException
from app.utils.logger import get_logger
from app.services.uploadServices import process_upload_file
from app.models.pydanticModels import UploadResponse  # <-- Add this import

logger = get_logger(__name__)
upload_router = APIRouter()

@upload_router.post("/upload", response_model=UploadResponse)
async def upload_file(file: UploadFile = File(...)):
    """
    Upload a file and return its parsed content.
    """
    try:
        columns, shape, file_path = process_upload_file(file)
        return UploadResponse(
            status="success",
            columns=columns,
            shape=shape,
            file_path=str(file_path),
            message="File uploaded and parsed successfully"
        )
    except Exception as e:
        logger.error(f"Error processing file: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")


