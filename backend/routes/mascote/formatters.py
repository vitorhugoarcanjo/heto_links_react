# backend/routes/mascote/formatters.py
from __future__ import annotations

from typing import Any

from backend.routes.mascote.catalogo import HUMORES_NORMALIZADOS_SET


def normalizar_humor_frase(humor: Any, padrao: str = "digitando") -> str:
    limpo = str(humor or "").strip().lower()
    if limpo == "normal":
        return "digitando"
    if limpo in HUMORES_NORMALIZADOS_SET:
        return limpo
    return padrao


def normalizar_lista_frases(bruto: Any, humor_padrao: str = "digitando") -> list[dict[str, str]]:
    if not isinstance(bruto, list):
        return []
    saida: list[dict[str, str]] = []
    vistos: set[str] = set()
    for item in bruto:
        if not isinstance(item, dict):
            continue
        texto = " ".join(str(item.get("texto") or "").split()).strip()[:120]
        chave = texto.lower()
        if not texto or chave in vistos:
            continue
        vistos.add(chave)
        saida.append(
            {
                "humor": normalizar_humor_frase(item.get("humor"), padrao=humor_padrao),
                "texto": texto,
            }
        )
    return saida


def formatar_resposta_ia(
    personagem: str,
    categoria_evento: str,
    humor_sugerido: str,
    resultado: dict[str, Any],
    *,
    forma: str = "",
) -> dict[str, Any]:
    passos_raw = resultado.get("passos")
    passos = (
        [" ".join(str(p).split()).strip() for p in passos_raw if str(p).strip()]
        if isinstance(passos_raw, list)
        else []
    )
    explicacao = str(resultado.get("explicacao") or "").strip()
    resumo = " ".join(
        str(resultado.get("resumo_balao") or resultado.get("texto") or explicacao[:130]).split()
    ).strip()[:140]
    texto_balao = resumo or explicacao[:140] or "Consulta concluída."
    contingencia = str(resultado.get("contingencia") or "").strip()
    humor_final = normalizar_humor_frase(resultado.get("humor"), padrao=humor_sugerido)
    modo = str(resultado.get("modo") or "ia").strip().lower()
    origem = "fallback_local" if modo == "fallback_local" else "ia"

    payload: dict[str, Any] = {
        "texto": texto_balao,
        "humor": humor_final,
        "tag": categoria_evento,
        "origem": origem,
        "personagem": personagem,
        "forma": forma,
        "categoria_evento": categoria_evento,
        "modo": modo,
        "provider": resultado.get("provider") or "",
        "model": resultado.get("model") or "",
        "usou_reserva": bool(resultado.get("usou_reserva")),
        "resumo_balao": texto_balao,
        "explicacao": explicacao,
        "passos": passos,
        "contingencia": contingencia,
    }
    if resultado.get("motivo_fallback"):
        payload["motivo_fallback"] = str(resultado["motivo_fallback"])
    return payload