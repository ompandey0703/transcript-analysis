from app.models.pydanticModels import FilterRequest, FilterResponse
from fastapi import APIRouter, HTTPException
from app.services.applyFilterServices import apply_filters_to_file

apply_filter_router = APIRouter()

@apply_filter_router.post("/apply_filters", response_model=FilterResponse)
def apply_filters(request: FilterRequest):
    """Apply filters to a CSV file."""
    try:
        result = apply_filters_to_file(request.file_path, request.filters)
        return FilterResponse(
            status="success",
            filtered_data_preview=result["filtered_data_preview"],
            filtered_file_path=result["filtered_file_path"],
            num_rows=result["num_rows"],
            transcript_column=request.transcript_column
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
