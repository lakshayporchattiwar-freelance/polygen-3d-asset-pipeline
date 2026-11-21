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
from app.api.root import router as root_router
from app.api.health import router as health_router

setup_logging("INFO")
logger = get_logger("polygen.main")


def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        docs_url="/docs" if settings.environment.lower() in ("development", "dev") else None,
        redoc_url="/redoc" if settings.environment.lower() in ("development", "dev") else None,
    )

    # Request ID middleware (must be added before CORS for header propagation)
    app.add_middleware(RequestIdMiddleware)

    # CORS from configuration
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Exception handlers (standard error envelope)
    from starlette.exceptions import HTTPException as StarletteHTTPException
    from fastapi.exceptions import RequestValidationError

    app.add_exception_handler(StarletteHTTPException, http_exception_handler)
    app.add_exception_handler(RequestValidationError, validation_exception_handler)
    app.add_exception_handler(Exception, unhandled_exception_handler)

    # Routers
    app.include_router(root_router)
    app.include_router(health_router)

    logger.info("Application created (env=%s, auth_mode=%s)", settings.environment, settings.auth_mode)
    return app


app = create_app()
