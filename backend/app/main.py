from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.logging import setup_logging, get_logger
from app.core.errors import (
    http_exception_handler,
    validation_exception_handler,
    unhandled_exception_handler,
)
from app.core.middleware import RequestIdMiddleware
from app.api.generations import router as generations_router
from app.api.health import router as health_router
from app.api.root import router as root_router
from app.services.worker import start_worker, stop_worker

setup_logging("INFO")
logger = get_logger("polygen.main")


def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        docs_url="/docs" if settings.environment.lower() in ("development", "dev") else None,
        redoc_url="/redoc" if settings.environment.lower() in ("development", "dev") else None,
    )

    # Request ID middleware
    app.add_middleware(RequestIdMiddleware)

    # CORS from configuration
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list,
        allow_credentials=True,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type", "X-Request-Id"],
    )

    # Exception handlers
    from starlette.exceptions import HTTPException as StarletteHTTPException
    from fastapi.exceptions import RequestValidationError

    app.add_exception_handler(StarletteHTTPException, http_exception_handler)
    app.add_exception_handler(RequestValidationError, validation_exception_handler)
    app.add_exception_handler(Exception, unhandled_exception_handler)

    # Routers
    app.include_router(root_router)
    app.include_router(health_router)
    app.include_router(generations_router)

    @app.on_event("startup")
    async def _startup():
        start_worker()
        logger.info("Worker started on startup")

    @app.on_event("shutdown")
    async def _shutdown():
        stop_worker()
        logger.info("Worker stopped on shutdown")

    logger.info("Application created (env=%s, auth_mode=%s)", settings.environment, settings.auth_mode)
    return app


app = create_app()
