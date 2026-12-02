"""Configurações globais do Organizador de Links — Hetosoft."""

import os
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent  # .../backend
PROJECT_ROOT = BASE_DIR.parent  # .../sites_hetosoft_react

for env_candidate in (PROJECT_ROOT / ".env", BASE_DIR / ".env"):
    if env_candidate.exists():
        load_dotenv(dotenv_path=env_candidate, override=False)

INSTANCE_DIR = BASE_DIR / "instance"
INSTANCE_DIR.mkdir(parents=True, exist_ok=True)

DB_PATH = str(INSTANCE_DIR / "meus_links.db")
DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{DB_PATH}")

SECRET_KEY = os.getenv("SECRET_KEY", "hetosoft-links-dev-key")
EMPRESA = "Hetosoft Sistemas"
TITULO_SISTEMA = "HETOSOFT • Central de Links"
VERSAO_SISTEMA = "v1.0.0"

GEMINI_API_KEY = (os.getenv("GEMINI_API_KEY") or "").strip()
GEMINI_MODEL = (os.getenv("GEMINI_MODEL") or "gemini-3.5-flash-lite").strip()
GEMINI_MODEL_RESERVA = (os.getenv("GEMINI_MODEL_RESERVA") or "gemini-3.1-flash-lite").strip()

AI_PROVIDER = (os.getenv("AI_PROVIDER") or "gemini").strip().lower()
AI_API_KEY = (os.getenv("AI_API_KEY") or "").strip()
AI_MODEL = (os.getenv("AI_MODEL") or "gemini-2.5-flash").strip()
AI_TIMEOUT_SECONDS = int((os.getenv("AI_TIMEOUT_SECONDS") or "20").strip() or "20")
AI_FRASES_CACHE_TTL_MINUTES = int(
    (os.getenv("AI_FRASES_CACHE_TTL_MINUTES") or "120").strip() or "120"
)

SEFAZ_MONITOR_ENABLED = (os.getenv("SEFAZ_MONITOR_ENABLED") or "true").strip().lower() in (
    "1",
    "true",
    "sim",
    "yes",
    "on",
)
SEFAZ_CHECK_INTERVAL_SECONDS = int(
    (os.getenv("SEFAZ_CHECK_INTERVAL_SECONDS") or "120").strip() or "120"
)
SEFAZ_TIMEOUT_SECONDS = int((os.getenv("SEFAZ_TIMEOUT_SECONDS") or "8").strip() or "8")
SEFAZ_ALERT_COOLDOWN_SECONDS = int(
    (os.getenv("SEFAZ_ALERT_COOLDOWN_SECONDS") or "600").strip() or "600"
)
SEFAZ_UFS = (os.getenv("SEFAZ_UFS") or "SP,MG,MT,MS,PR,RS,BA,SVRS,AN").strip()
NFSE_ENDPOINTS = (os.getenv("NFSE_ENDPOINTS") or "https://www.nfse.gov.br/EmissorNacional").strip()
SEFAZ_CERT_PFX_PATH = (os.getenv("SEFAZ_CERT_PFX_PATH") or "").strip()
SEFAZ_CERT_PFX_PASSWORD = (os.getenv("SEFAZ_CERT_PFX_PASSWORD") or "").strip()

_cors_raw = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
CORS_ORIGINS = [origem.strip() for origem in _cors_raw.split(",") if origem.strip()]


class Config:
    DB_PATH = DB_PATH
    DATABASE_URL = DATABASE_URL
    SECRET_KEY = SECRET_KEY
    EMPRESA = EMPRESA
    TITULO_SISTEMA = TITULO_SISTEMA
    VERSAO_SISTEMA = VERSAO_SISTEMA
    GEMINI_API_KEY = GEMINI_API_KEY
    GEMINI_MODEL = GEMINI_MODEL
    GEMINI_MODEL_RESERVA = GEMINI_MODEL_RESERVA
    AI_PROVIDER = AI_PROVIDER
    AI_API_KEY = AI_API_KEY
    AI_MODEL = AI_MODEL
    AI_TIMEOUT_SECONDS = AI_TIMEOUT_SECONDS
    AI_FRASES_CACHE_TTL_MINUTES = AI_FRASES_CACHE_TTL_MINUTES
    SEFAZ_MONITOR_ENABLED = SEFAZ_MONITOR_ENABLED
    SEFAZ_CHECK_INTERVAL_SECONDS = SEFAZ_CHECK_INTERVAL_SECONDS
    SEFAZ_TIMEOUT_SECONDS = SEFAZ_TIMEOUT_SECONDS
    SEFAZ_ALERT_COOLDOWN_SECONDS = SEFAZ_ALERT_COOLDOWN_SECONDS
    SEFAZ_UFS = SEFAZ_UFS
    NFSE_ENDPOINTS = NFSE_ENDPOINTS
    SEFAZ_CERT_PFX_PATH = SEFAZ_CERT_PFX_PATH
    SEFAZ_CERT_PFX_PASSWORD = SEFAZ_CERT_PFX_PASSWORD
    CORS_ORIGINS = CORS_ORIGINS


settings = Config()