from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
from routers import auth, users, robot

# Create database tables
Base.metadata.create_all(bind=engine)

# Initialize FastAPI app
app = FastAPI(
    title="Robot App Backend API",
    description="Backend API for Robot Control Application",
    version="1.0.0"
)

# CORS middleware configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(users.router, prefix="/api/users", tags=["Users"])
app.include_router(robot.router, prefix="/api/robot", tags=["Robot"])

@app.get("/")
async def root():
    return {
        "status": "success",
        "message": "Robot App Backend API is running",
        "data": {
            "version": "1.0.0",
            "endpoints": {
                "auth": "/api/auth",
                "users": "/api/users",
                "robot": "/api/robot"
            }
        }
    }

@app.get("/api/health")
async def health_check():
    return {
        "status": "success",
        "message": "API is healthy",
        "data": {}
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

