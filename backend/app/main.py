from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.routers.uploadRouter import upload_router
from app.routers.filterRouter import filter_router
from app.routers.applyFilterRouter import apply_filter_router
from app.routers.graphRouter import graph_router

app = FastAPI()

# Allow CORS for all origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods (GET, POST, etc.)
    allow_headers=["*"],  # Allows all headers
)

# Mount static files
app.mount("/static", StaticFiles(directory="static"), name="static")

# Upload router
app.include_router(upload_router, prefix="/api", tags=["upload"])
# Filter router
app.include_router(filter_router, prefix="/api", tags=["filter"])   
# apply filter router
app.include_router(apply_filter_router, prefix="/api", tags=["apply_filter"])
#apply graph router
app.include_router(graph_router, prefix="/api", tags=["graph"])
