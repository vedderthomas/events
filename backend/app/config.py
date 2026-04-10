from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "sqlite:///./dev.db"
    env: str = "local"
    cookie_name: str = "uwv_person_id"
    cookie_max_age: int = 60 * 60 * 24 * 365  # one year


settings = Settings()
