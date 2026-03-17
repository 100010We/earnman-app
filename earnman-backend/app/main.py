from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import init_db
from app.routes_users import router as users_router
from app.routes_tasks import router as tasks_router
from app.routes_marketplace import router as marketplace_router

app = FastAPI(title="EarnMan API", description="Jamaican Task & Marketplace Platform")

# Disable CORS. Do not remove this for full-stack development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

# Initialize database on startup
@app.on_event("startup")
async def startup():
    init_db()

# Include routers
app.include_router(users_router)
app.include_router(tasks_router)
app.include_router(marketplace_router)

@app.get("/healthz")
async def healthz():
    return {"status": "ok"}
