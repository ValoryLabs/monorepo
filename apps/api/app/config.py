import logging
import os
from pathlib import Path

from pydantic import computed_field, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

if os.getenv("DOCKER_ENV"):
    BASE_DIR = Path("/app")
else:
    BASE_DIR = Path(__file__).resolve().parents[3]

ENV_FILE = BASE_DIR / ".env"
LOG_FILE_PATH = BASE_DIR / "log.txt"

class Settings(BaseSettings):
    DEBUG: bool = False
    SECRET_KEY: str
    ALGORITHM: str

    APP_FRONTEND: str
    APP_BACKEND: str

    TWITCH_CLIENT_ID: str
    TWITCH_CLIENT_SECRET: str
    TWITCH_CLIENT_ID_FOR_CLIENT: str
    TWITCH_ACCESS_TOKEN: str

    DATABASE_LOGIN: str = "valory_user"
    DATABASE_PASSWORD: str = "valory_password"
    DATABASE_IP: str = "localhost"
    DATABASE_PORT: int = 5432
    DATABASE_NAME: str = "valory_db"

    REDIS_LOGIN: str = "default"
    REDIS_PASSWORD: str = "valory_password"
    REDIS_IP: str = "localhost"
    REDIS_PORT: int = 6379

    CACHE_TTL: int = 60 * 60 * 24 * 31

    SCHEDULER_UPDATE_INTERVAL: int = 30
    SCHEDULER_ENABLED: bool = True

    model_config = SettingsConfigDict(env_file=ENV_FILE, extra="ignore")

    @model_validator(mode="before")
    @classmethod
    def _blank_is_unset(cls, data):
        """Пустое значение в .env считается отсутствующим — применяется значение по умолчанию."""
        if isinstance(data, dict):
            for key in (
                "DATABASE_LOGIN",
                "DATABASE_PASSWORD",
                "DATABASE_NAME",
                "DATABASE_PORT",
                "DATABASE_IP",
                "REDIS_LOGIN",
                "REDIS_PASSWORD",
                "REDIS_PORT",
                "REDIS_IP",
            ):
                if data.get(key) == "":
                    del data[key]
        return data

    @model_validator(mode="after")
    def _reject_defaults_in_production(self):
        """При DEBUG=False все параметры, кроме IP-адресов, должны отличаться от значений по умолчанию."""
        if self.DEBUG:
            return self
        defaults = {name: field.default for name, field in type(self).model_fields.items()}
        violations = [
            key
            for key in (
                "DATABASE_LOGIN",
                "DATABASE_PASSWORD",
                "DATABASE_NAME",
                "DATABASE_PORT",
                "REDIS_LOGIN",
                "REDIS_PASSWORD",
                "REDIS_PORT",
            )
            if getattr(self, key) == defaults[key]
        ]
        if violations:
            raise ValueError(
                f"when DEBUG=False these must not use default values: {', '.join(violations)}"
            )
        return self

    @computed_field
    @property
    def REDIRECT_URI(self) -> str:
        return f"https://{self.APP_BACKEND}/api/auth/callback"

    @computed_field
    @property
    def DB_URL(self) -> str:
        return f"postgresql+asyncpg://{self.DATABASE_LOGIN}:{self.DATABASE_PASSWORD}@{self.DATABASE_IP}:{self.DATABASE_PORT}/{self.DATABASE_NAME}"

    @computed_field
    @property
    def REDIS_URL(self) -> str:
        if self.REDIS_PASSWORD:
            if self.REDIS_LOGIN and self.REDIS_LOGIN != "default":
                return f"redis://{self.REDIS_LOGIN}:{self.REDIS_PASSWORD}@{self.REDIS_IP}:{self.REDIS_PORT}/0"
            else:
                return f"redis://:{self.REDIS_PASSWORD}@{self.REDIS_IP}:{self.REDIS_PORT}/0"
        else:
            return f"redis://{self.REDIS_IP}:{self.REDIS_PORT}/0"


def setup_logging():
    """Setup logging configuration."""
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
        handlers=[
            logging.FileHandler(LOG_FILE_PATH),  # Используем определенную переменную
            logging.StreamHandler(),
        ],
    )

    # Set specific log levels
    logging.getLogger("apscheduler").setLevel(logging.WARNING)
    logging.getLogger("aiohttp").setLevel(logging.WARNING)

setup_logging()
logger = logging.getLogger(__name__)
settings = Settings()
database_url = settings.DB_URL
redis_url = settings.REDIS_URL
