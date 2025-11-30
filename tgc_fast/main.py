from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.core.database import create_db_and_tables
from app.api.routes import router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Lifespan event handler for startup and shutdown
    """
    # Startup: Create database tables
    create_db_and_tables()
    yield
    # Shutdown: Cleanup (if needed)


# Create FastAPI app
app = FastAPI(
    title="TGC Fast API - Order Management",
    description="FastAPI application for order and product management using SQLModel",
    version="2.0.0",
    lifespan=lifespan
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(router)


@app.get("/", tags=["root"])
def read_root():
    """
    Root endpoint with API information
    """
    return {
        "message": "Welcome to TGC Fast API - Order & Product Management",
        "docs": "/docs",
        "redoc": "/redoc",
        "version": "2.0.0",
        "database": {
            "tables": ["orders", "products", "variants", "options"],
            "description": "Order-based product management system"
        },
        "endpoints": {
            "product": {
                "create": "POST /order/product/ - Creates product (checks/creates order)",
                "update": "PUT /order/product/{product_id}",
                "delete": "DELETE /order/product/{product_id}",
            },
            "order": {
                "get_first": "GET /order/",
            }
        }
    }


@app.get("/health", tags=["health"])
def health_check():
    """
    Health check endpoint
    """
    return {"status": "healthy", "database": "connected"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
