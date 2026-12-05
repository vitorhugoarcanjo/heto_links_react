# backend/routes/mascote/schemas.py
from __future__ import annotations

from typing import Any


def montar_schema_frases(
    personagem: str,
    categoria_evento: str,
    frases: list[dict[str, str]],
    cache_hit: bool,
    expira_em_segundos: int,
    *,
    forma: str = "",
    stale: bool = False,
    fallback: bool = False,
) -> dict[str, Any]:
    if fallback:
        origem = "fallback_local"
    elif stale:
        origem = "stale"
    elif cache_hit:
        origem = "cache"
    else:
        origem = "ia"

    payload: dict[str, Any] = {
        "frases": frases,
        "origem": origem,
        "personagem": personagem,
        "forma": forma,
        "categoria_evento": categoria_evento,
        "cache_hit": cache_hit,
        "expira_em_segundos": max(0, int(expira_em_segundos)),
    }
    if stale:
        payload["stale"] = True
    if fallback:
        payload["fallback"] = True
    return payload