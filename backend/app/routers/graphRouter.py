from fastapi import APIRouter, HTTPException, BackgroundTasks
from app.services.graphServices import start_graph_job, get_graph_job_result
from app.models.pydanticModels import GraphJobRequest

graph_router = APIRouter()

@graph_router.post("/graph/start")
async def start_graph(request: GraphJobRequest, background_tasks: BackgroundTasks):
    try:
        job_id = start_graph_job(request.dict(), background_tasks)
        return {"job_id": job_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@graph_router.get("/graph/result/{job_id}")
async def get_graph_result(job_id: str):
    try:
        result = get_graph_job_result(job_id)
        if result is None:
            return {"status": "pending"}
        return {"status": "completed", **result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))