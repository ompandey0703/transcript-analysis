from fastapi import APIRouter, HTTPException, Body
from app.utils.logger import get_logger
from app.services.filterServices import analyze_columns
from app.models.pydanticModels import PrepareFiltersRequest, PrepareFiltersResponse

logger = get_logger(__name__)
filter_router = APIRouter()


@filter_router.post("/prepare-filters", response_model=PrepareFiltersResponse)
async def prepare_filters(request: PrepareFiltersRequest):
    """
    Prepare filter options based on the uploaded file's columns.
    Expects: { "file_path": "...", "selected_columns": [...], "transcript_column": "..." }
    """
    try:
        filters = analyze_columns(request.file_path, request.selected_columns)
        return PrepareFiltersResponse(
            status="success",
            file_path=request.file_path,
            filters=filters,
            message="Filters prepared successfully"
        )
    except Exception as e:
        logger.error(f"Error preparing filters: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")
