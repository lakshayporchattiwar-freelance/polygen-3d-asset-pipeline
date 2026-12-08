from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field
from typing import List


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    app_name: str = "PolyGen API"
    app_version: str = "0.1.0"
    api_version: str = "v1"

    # Environment / auth mode
    environment: str = Field(default="development", alias="ENVIRONMENT")
    auth_mode: str = Field(default="disabled", alias="AUTH_MODE")

    # CORS
    cors_allow_origins: str = Field(
        default="http://localhost:5173,https://polygen-3d-asset-pipeline.vercel.app", alias="CORS_ALLOW_ORIGINS"
    )

    # Supabase (optional for MVP skeleton)
    supabase_url: str = Field(default="", alias="SUPABASE_URL")
    supabase_service_role_key: str = Field(
        default="", alias="SUPABASE_SERVICE_ROLE_KEY"
    )

    # Model selection
    model_name: str = Field(default="stub", alias="MODEL_NAME")

    # Dev user (used when AUTH_MODE=disabled)
    dev_user_id: str = Field(default="dev-user", alias="DEV_USER_ID")

    # AI providers (Gemini + Groq)
    gemini_api_key: str = Field(default="", alias="GEMINI_API_KEY")
    groq_api_key: str = Field(default="", alias="GROQ_API_KEY")

    @property
    def cors_origins_list(self) -> List[str]:
        return [o.strip() for o in self.cors_allow_origins.split(",") if o.strip()]

    @property
    def is_production(self) -> bool:
        return self.environment.lower() in ("production", "prod")

    def validate_auth_mode(self) -> None:
        if self.is_production and self.auth_mode.lower() == "disabled":
            raise RuntimeError(
                "AUTH_MODE=disabled is not allowed in production. "
                "Set AUTH_MODE=enabled and configure Supabase."
            )


settings = Settings()
settings.validate_auth_mode()
