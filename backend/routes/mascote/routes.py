"""Endpoints REST para Mascote IA e Frases Dinâmicas (/api/mascote)."""

from __future__ import annotations

from flask import Blueprint, request

from backend.services.ai_service import consultar_suporte_fiscal, obter_frases_dinamicas
from backend.services.sefaz_monitor import obter_status_fiscal
from backend.utils.responses import json_erro, json_ok

mascote_bp = Blueprint("mascote", __name__)


@mascote_bp.post("/ia")
def post_mascote_ia():
    body = request.get_json(silent=True) or {}
    pergunta = str(body.get("pergunta") or body.get("mensagem") or "").strip()
    personagem = str(body.get("personagem") or "robo").strip()
    incluir_status = bool(body.get("incluir_contexto_fiscal", True))

    if not pergunta:
        return json_erro("Informe a pergunta ou erro fiscal em 'pergunta'.", status=400)

    contexto = body.get("contexto_fiscal")
    if contexto is None and incluir_status:
        status_atual = obter_status_fiscal()
        contexto = {
            "resumo": status_atual.get("resumo"),
            "servicos_fora_ou_instaveis": [
                {
                    "codigo": s.get("codigo"),
                    "nome": s.get("nome"),
                    "estado": s.get("estado"),
                    "contingencia": s.get("contingencia"),
                }
                for s in status_atual.get("servicos", [])
                if s.get("estado") in ("instavel", "fora", "lento")
            ],
        }

    try:
        resultado = consultar_suporte_fiscal(
            pergunta=pergunta,
            contexto_fiscal=contexto if isinstance(contexto, dict) else None,
            personagem=personagem,
        )
        return json_ok(resultado)
    except ValueError as exc:
        return json_erro(str(exc), status=400)
    except Exception as exc:
        return json_erro(f"Falha ao processar consulta fiscal: {exc}", status=500)


@mascote_bp.get("/frases-ia")
def get_frases_ia():
    personagem = str(request.args.get("personagem") or "robo").strip()
    forcar = str(request.args.get("refresh") or "").strip().lower() in ("1", "true", "sim")
    status_atual = obter_status_fiscal()
    contexto = {"resumo": status_atual.get("resumo")}

    try:
        resultado = obter_frases_dinamicas(
            personagem=personagem,
            contexto_fiscal=contexto,
            forcar_atualizacao=forcar,
        )
        return json_ok(resultado)
    except Exception as exc:
        return json_erro(f"Falha ao obter frases do mascote: {exc}", status=500)