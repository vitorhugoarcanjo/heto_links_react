"""Endpoints REST para Monitoramento Fiscal SEFAZ/NFS-e e Consultas (/api/monitoramento-fiscal)."""

from __future__ import annotations

from flask import Blueprint, request

from backend.services.fiscal_lookup import consultar_cep, consultar_cnpj, consultar_ncm
from backend.services.sefaz_monitor import executar_verificacao_agora, obter_status_fiscal
from backend.utils.responses import json_erro, json_ok

monitoramento_fiscal_bp = Blueprint("monitoramento_fiscal", __name__)


@monitoramento_fiscal_bp.get("/status")
def get_monitoramento_status():
    return json_ok(obter_status_fiscal())


@monitoramento_fiscal_bp.post("/verificar-agora")
def post_monitoramento_verificar_agora():
    try:
        return json_ok(executar_verificacao_agora(), message="Verificação fiscal concluída.")
    except Exception as exc:
        return json_erro(f"Falha ao verificar serviços fiscais: {exc}", status=500)


@monitoramento_fiscal_bp.get("/consulta/cnpj/<cnpj>")
def get_consulta_cnpj(cnpj: str):
    try:
        return json_ok(consultar_cnpj(cnpj))
    except ValueError as exc:
        return json_erro(str(exc), status=400)
    except LookupError as exc:
        return json_erro(str(exc), status=404)
    except Exception as exc:
        return json_erro(f"Falha na consulta de CNPJ: {exc}", status=502)


@monitoramento_fiscal_bp.get("/consulta/ncm")
def get_consulta_ncm():
    termo = str(request.args.get("q") or request.args.get("codigo") or "").strip()
    if not termo:
        return json_erro("Informe o parâmetro 'q' (código NCM ou termo).", status=400)
    try:
        return json_ok(consultar_ncm(termo))
    except ValueError as exc:
        return json_erro(str(exc), status=400)
    except Exception as exc:
        return json_erro(f"Falha na consulta de NCM: {exc}", status=502)


@monitoramento_fiscal_bp.get("/consulta/cep/<cep>")
def get_consulta_cep(cep: str):
    try:
        return json_ok(consultar_cep(cep))
    except ValueError as exc:
        return json_erro(str(exc), status=400)
    except LookupError as exc:
        return json_erro(str(exc), status=404)
    except Exception as exc:
        return json_erro(f"Falha na consulta de CEP: {exc}", status=502)