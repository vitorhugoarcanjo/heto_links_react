# backend/routes/mascote/routes.py
"""Endpoints REST para Mascote IA e Frases Dinâmicas (/api/mascote)."""

from __future__ import annotations

import json
from typing import Any

from flask import Blueprint, request

from backend.routes.mascote.queries import montar_contexto_operacional
from backend.routes.mascote.service import executar_consulta_ia_mascote, obter_lote_frases_mascote
from backend.routes.mascote.validators import (
    parse_flag_refresh,
    validar_catalogo_personagens,
    validar_categoria_evento,
    validar_contexto_fiscal,
    validar_evento,
    validar_forma,
    validar_incluir_contexto,
    validar_pergunta_ia,
    validar_personagem,
    validar_prioridade,
    validar_quantidade,
)
from backend.utils.responses import json_erro, json_ok

mascote_bp = Blueprint("mascote", __name__)


def _montar_pergunta_fallback_evento(
    evento: str,
    categoria_evento: str,
    humor_solicitado: str,
    contexto_custom: dict[str, Any] | None,
) -> str:
    ctx_str = json.dumps(contexto_custom or {}, ensure_ascii=False)
    return (
        f"Evento '{evento or 'consulta_mascote'}' "
        f"(categoria '{categoria_evento}', humor '{humor_solicitado or 'padrao'}'). "
        f"Contexto: {ctx_str}. Responda de forma curta para o balão do mascote."
    )


@mascote_bp.post("/ia")
def post_mascote_ia():
    body = request.get_json(silent=True)
    if body is None or not isinstance(body, dict):
        return json_erro("Corpo da requisição deve ser um objeto JSON válido.", status=400)

    try:
        personagem = validar_personagem(body.get("personagem"), padrao="robo")
        forma = validar_forma(body.get("forma"))
        categoria_evento = validar_categoria_evento(
            body.get("categoria") or body.get("categoria_evento"),
            padrao="suporte",
        )
        evento = validar_evento(body.get("evento"))
        prioridade = validar_prioridade(body.get("prioridade"), padrao="normal")
        humor_solicitado = str(body.get("humor") or "").strip().lower()
        incluir_status = validar_incluir_contexto(body)
        contexto_custom = validar_contexto_fiscal(
            body.get("contexto") if "contexto" in body else body.get("contexto_fiscal")
        )
        catalogo_personagens = validar_catalogo_personagens(body.get("catalogoPersonagens"))

        try:
            pergunta = validar_pergunta_ia(body)
        except ValueError as exc_pergunta:
            if evento or contexto_custom is not None:
                pergunta = _montar_pergunta_fallback_evento(
                    evento=evento,
                    categoria_evento=categoria_evento,
                    humor_solicitado=humor_solicitado,
                    contexto_custom=contexto_custom,
                )
            else:
                raise exc_pergunta
    except ValueError as exc:
        return json_erro(str(exc), status=400)

    contexto_operacional = montar_contexto_operacional(
        categoria_evento=categoria_evento,
        pergunta=pergunta,
        incluir_fiscal=(contexto_custom is None and incluir_status),
    )
    if contexto_custom is not None:
        contexto_operacional["contexto_externo"] = contexto_custom

    try:
        resultado = executar_consulta_ia_mascote(
            pergunta=pergunta,
            personagem=personagem,
            contexto_operacional=contexto_operacional,
            categoria_evento=categoria_evento,
            forma=forma,
            humor_solicitado=humor_solicitado,
            evento=evento,
            prioridade=prioridade,
            catalogo_personagens=catalogo_personagens,
        )
        if isinstance(resultado, dict) and not str(resultado.get("texto") or "").strip():
            texto_alternativo = str(
                resultado.get("resumo_balao") or resultado.get("explicacao") or ""
            ).strip()
            if texto_alternativo:
                resultado = {**resultado, "texto": texto_alternativo}
        return json_ok(resultado)
    except ValueError as exc:
        return json_erro(str(exc), status=400)
    except Exception as exc:
        return json_erro(f"Falha ao processar consulta do mascote: {exc}", status=500)


@mascote_bp.get("/frases-ia")
def get_frases_ia():
    try:
        personagem = validar_personagem(request.args.get("personagem"), padrao="robo")
        forma = validar_forma(request.args.get("forma"))
        humor = str(request.args.get("humor") or "").strip().lower()
        categoria_evento = validar_categoria_evento(
            request.args.get("categoria") or request.args.get("categoria_evento"),
            padrao="suporte",
        )
        quantidade = validar_quantidade(request.args.get("quantidade"), padrao=8)
    except ValueError as exc:
        return json_erro(str(exc), status=400)

    forcar = parse_flag_refresh(request.args.get("refresh"))
    incluir_fiscal = categoria_evento == "alerta_fiscal" or parse_flag_refresh(
        request.args.get("incluir_contexto")
    )
    contexto = montar_contexto_operacional(
        categoria_evento=categoria_evento,
        pergunta="",
        incluir_fiscal=incluir_fiscal,
    )
    if forma:
        contexto["forma_ativa"] = forma
    if humor:
        contexto["humor"] = humor

    try:
        resultado = obter_lote_frases_mascote(
            personagem=personagem,
            contexto_operacional=contexto,
            categoria_evento=categoria_evento,
            forcar_atualizacao=forcar,
            forma=forma,
            humor=humor,
            quantidade=quantidade,
        )
        return json_ok(resultado)
    except Exception as exc:
        return json_erro(f"Falha ao obter frases do mascote: {exc}", status=500)