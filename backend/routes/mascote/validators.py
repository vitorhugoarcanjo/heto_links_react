# backend/routes/mascote/validators.py
from __future__ import annotations

import re
from typing import Any

from backend.routes.mascote.catalogo import CATEGORIAS_EVENTO_SET

_RE_PERSONAGEM = re.compile(r"^[a-z0-9_-]{1,32}$")
_RE_FORMA = re.compile(r"^[a-z0-9_-]{0,40}$")
_RE_BOOLEAN_TRUE = frozenset({"1", "true", "sim", "yes", "on"})
_PRIORIDADES_VALIDAS = frozenset({"baixa", "normal", "alta", "critica"})


def validar_personagem(valor: Any, padrao: str = "robo") -> str:
    limpo = str(valor or padrao).strip().lower()
    if not limpo:
        return padrao
    if not _RE_PERSONAGEM.match(limpo):
        raise ValueError("Identificador de personagem inválido.")
    return limpo


def validar_forma(valor: Any) -> str:
    limpo = str(valor or "").strip().lower()
    if not limpo:
        return ""
    if not _RE_FORMA.match(limpo):
        raise ValueError("Identificador de forma inválido.")
    return limpo


def validar_categoria_evento(valor: Any, padrao: str = "suporte") -> str:
    limpo = str(valor or padrao).strip().lower()
    if not limpo:
        return padrao
    if limpo not in CATEGORIAS_EVENTO_SET:
        raise ValueError(
            f"Categoria de evento inválida '{limpo}'. Permitidas: {', '.join(sorted(CATEGORIAS_EVENTO_SET))}."
        )
    return limpo


def validar_evento(valor: Any) -> str:
    evento = str(valor or "").strip()
    if len(evento) > 120:
        raise ValueError("O campo 'evento' excede o limite de 120 caracteres.")
    return evento


def validar_prioridade(valor: Any, padrao: str = "normal") -> str:
    limpo = str(valor or padrao).strip().lower()
    if limpo in _PRIORIDADES_VALIDAS:
        return limpo
    return padrao


def validar_pergunta_ia(body: dict[str, Any]) -> str:
    pergunta = str(
        body.get("pergunta")
        or body.get("mensagem")
        or body.get("texto")
        or ""
    ).strip()
    if not pergunta:
        raise ValueError("Informe a pergunta, erro ou assunto em 'pergunta' ou 'mensagem'.")
    if len(pergunta) > 2000:
        raise ValueError("A pergunta excede o limite de 2000 caracteres.")
    return pergunta


def validar_incluir_contexto(body: dict[str, Any]) -> bool:
    valor = body.get("incluir_contexto_fiscal", True)
    if isinstance(valor, bool):
        return valor
    return str(valor).strip().lower() in _RE_BOOLEAN_TRUE


def validar_contexto_fiscal(raw: Any) -> dict[str, Any] | None:
    if raw is None:
        return None
    if isinstance(raw, dict):
        return raw
    raise ValueError("'contexto' / 'contexto_fiscal' deve ser um objeto JSON.")


def validar_catalogo_personagens(raw: Any) -> list[dict[str, Any]] | None:
    if raw is None:
        return None
    if isinstance(raw, list):
        return [item for item in raw if isinstance(item, dict)][:50]
    raise ValueError("'catalogoPersonagens' deve ser uma lista de objetos.")


def validar_quantidade(valor: Any, padrao: int = 16, minimo: int = 1, maximo: int = 32) -> int:
    if valor is None or str(valor).strip() == "":
        return padrao
    try:
        numero = int(valor)
    except (TypeError, ValueError) as exc:
        raise ValueError("'quantidade' deve ser um número inteiro.") from exc
    return max(minimo, min(maximo, numero))


def parse_flag_refresh(valor: Any) -> bool:
    return str(valor or "").strip().lower() in _RE_BOOLEAN_TRUE