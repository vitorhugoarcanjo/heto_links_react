"""Registro de Blueprints da API."""

import os

from flask import Blueprint

from backend.config.settings import settings
from backend.routes.links.routes import links_bp
from backend.routes.mascote import mascote_bp
from backend.routes.monitoramento_fiscal import monitoramento_fiscal_bp
from backend.routes.preenc_nfe_nfce import preenc_nfe_nfce_bp
from backend.routes.sped_fiscal import sped_fiscal_bp
from backend.services.sefaz_monitor import iniciar_monitor_background
from backend.utils.responses import json_ok

config_bp = Blueprint("config", __name__)


@config_bp.get("/settings")
def obter_settings():
    """Expõe título, empresa e versão do settings.py para o footer global do frontend."""
    return json_ok(
        {
            "nome_sistema": settings.TITULO_SISTEMA,
            "empresa": settings.EMPRESA,
            "versao": settings.VERSAO_SISTEMA,
        }
    )


# ===========================================
# ============ REGISTRO ============
# ===========================================


def registrar_blueprints(app):
    """Registra todos os blueprints da aplicação."""

    # ============ CONFIG GLOBAL ============
    app.register_blueprint(config_bp, url_prefix="/api")

    # ============ LINKS ============
    app.register_blueprint(links_bp, url_prefix="/api/links")

    # ============ SPED FISCAL ============
    app.register_blueprint(sped_fiscal_bp, url_prefix="/api/sped_fiscal")

    # ============ PREEN NFE E NFCE ============
    app.register_blueprint(preenc_nfe_nfce_bp)

    # ============ MONITORAMENTO FISCAL ============
    app.register_blueprint(monitoramento_fiscal_bp, url_prefix="/api/monitoramento-fiscal")

    # ============ MASCOTE ============
    app.register_blueprint(mascote_bp, url_prefix="/api/mascote")

    if not app.debug or os.environ.get("WERKZEUG_RUN_MAIN") == "true":
        iniciar_monitor_background()

    print("✅ Rotas registradas")