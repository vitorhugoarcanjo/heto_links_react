from __future__ import annotations

import re
from typing import Any, Callable

from backend.services.fiscal_lookup import consultar_cep, consultar_cnpj, consultar_ncm
from backend.services.sefaz_monitor import obter_status_fiscal

ProvedorContextoFn = Callable[[str, str], dict[str, Any] | None]

_PROVEDORES_CONTEXTO: dict[str, ProvedorContextoFn] = {}


def registrar_provedor_contexto(nome: str, fn: ProvedorContextoFn) -> None:
    chave = (nome or "").strip().lower()
    if chave and callable(fn):
        _PROVEDORES_CONTEXTO[chave] = fn


def montar_contexto_fiscal_padrao() -> dict[str, Any]:
    status_atual = obter_status_fiscal()
    servicos_criticos = [
        {
            "id": s.get("id"),
            "codigo": s.get("codigo"),
            "nome": s.get("nome"),
            "categoria": s.get("categoria"),
            "estado": s.get("estado"),
            "detalhe": s.get("detalhe"),
            "contingencia": s.get("contingencia"),
            "url": s.get("url"),
        }
        for s in status_atual.get("servicos", [])
        if s.get("estado") in ("instavel", "fora", "lento")
    ]
    return {
        "resumo": status_atual.get("resumo"),
        "ultima_verificacao": status_atual.get("ultima_verificacao"),
        "servicos_fora_ou_instaveis": servicos_criticos,
    }


def enriquecer_contexto_com_consulta_fiscal(pergunta: str) -> dict[str, Any]:
    enriquecimento: dict[str, Any] = {}

    cnpjs = re.findall(r"\b\d{2}\.?\d{3}\.?\d{3}/?\d{4}-?\d{2}\b", pergunta)
    if cnpjs:
        try:
            enriquecimento["cnpj"] = consultar_cnpj(cnpjs[0])
        except Exception as exc:
            enriquecimento["cnpj_erro"] = str(exc)

    match_ncm = re.search(r"\bncm\s*[:#-]?\s*(\d{2,8})\b", pergunta, flags=re.IGNORECASE)
    if match_ncm:
        try:
            enriquecimento["ncm"] = consultar_ncm(match_ncm.group(1))
        except Exception as exc:
            enriquecimento["ncm_erro"] = str(exc)

    match_cep = re.search(r"\bcep\s*[:#-]?\s*(\d{5}-?\d{3})\b", pergunta, flags=re.IGNORECASE)
    if match_cep:
        try:
            enriquecimento["cep"] = consultar_cep(match_cep.group(1))
        except Exception as exc:
            enriquecimento["cep_erro"] = str(exc)

    return enriquecimento


def montar_contexto_operacional(
    categoria_evento: str = "suporte",
    pergunta: str = "",
    incluir_fiscal: bool = True,
) -> dict[str, Any]:
    contexto: dict[str, Any] = {"categoria_evento": categoria_evento}

    if incluir_fiscal:
        contexto["fiscal"] = montar_contexto_fiscal_padrao()
        if pergunta:
            aux = enriquecer_contexto_com_consulta_fiscal(pergunta)
            if aux:
                contexto["consultas_fiscais"] = aux

    for nome, provedor in _PROVEDORES_CONTEXTO.items():
        try:
            dado = provedor(categoria_evento, pergunta)
            if dado:
                contexto[nome] = dado
        except Exception as exc:
            contexto[f"{nome}_erro"] = str(exc)

    return contexto