# backend/services/ai_service.py
"""Serviço de integração com provedores de IA com modelo reserva e fallback local."""

from __future__ import annotations

import json
import os
import urllib.error
import urllib.request
from typing import Any

from backend.config.settings import settings

_PROVEDORES_EXIGEM_KEY: frozenset[str] = frozenset({"gemini", "openai", "groq"})

_MODELOS_PADRAO_POR_PROVIDER: dict[str, str] = {
    "gemini": "gemini-3.5-flash-lite",
    "openai": "gpt-4o-mini",
    "groq": "llama-3.3-70b-versatile",
    "ollama": "llama3.2",
}

_HUMORES_VALIDOS: frozenset[str] = frozenset(
    {
        "normal",
        "feliz",
        "surpreso",
        "doidao",
        "digitando",
        "morgado",
        "dormindo",
        "susto",
        "clicado",
        "tonto",
        "zonzo",
        "animado",
        "bravo",
        "triste",
        "pensando",
    }
)


def _env_str(nome: str, padrao: str = "") -> str:
    return (os.getenv(nome) or padrao).strip()


def _env_int(nome: str, padrao: int, minimo: int = 1) -> int:
    bruto = _env_str(nome, str(padrao))
    try:
        return max(minimo, int(bruto))
    except ValueError:
        return padrao


def _normalizar_humor(humor_bruto: Any, padrao: str = "pensando") -> str:
    valor = str(humor_bruto or "").strip().lower()
    return valor if valor in _HUMORES_VALIDOS else (valor or padrao)


def _obter_config_ia() -> dict[str, Any]:
    provider = (_env_str("AI_PROVIDER", getattr(settings, "AI_PROVIDER", "gemini"))).lower()
    gemini_key_fallback = _env_str("GEMINI_API_KEY", getattr(settings, "GEMINI_API_KEY", ""))
    api_key = _env_str("AI_API_KEY", getattr(settings, "AI_API_KEY", "")) or gemini_key_fallback

    modelo_padrao = _MODELOS_PADRAO_POR_PROVIDER.get(provider, "gemini-3.5-flash-lite")
    model = (
        _env_str("AI_MODEL", getattr(settings, "AI_MODEL", ""))
        or modelo_padrao
    )
    model_reserva = (
        _env_str("AI_MODEL_RESERVA", getattr(settings, "AI_MODEL_RESERVA", ""))
        or (
            _env_str("GEMINI_MODEL_RESERVA", getattr(settings, "GEMINI_MODEL_RESERVA", ""))
            if provider == "gemini"
            else ""
        )
    )
    if model_reserva == model:
        model_reserva = ""

    timeout = _env_int("AI_TIMEOUT_SECONDS", getattr(settings, "AI_TIMEOUT_SECONDS", 20), minimo=3)
    ttl_min = _env_int(
        "AI_FRASES_CACHE_TTL_MINUTES",
        getattr(settings, "AI_FRASES_CACHE_TTL_MINUTES", 120),
        minimo=1,
    )

    return {
        "provider": provider,
        "api_key": api_key,
        "model": model,
        "model_reserva": model_reserva,
        "timeout": timeout,
        "ttl_seconds": ttl_min * 60,
    }


def _http_post_json(
    url: str,
    payload: dict[str, Any],
    timeout: int,
    headers: dict[str, str] | None = None,
) -> dict[str, Any]:
    req_headers = {"Content-Type": "application/json", **(headers or {})}
    req = urllib.request.Request(
        url,
        data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
        headers=req_headers,
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            bruto = resp.read().decode("utf-8", errors="replace")
            return json.loads(bruto) if bruto.strip() else {}
    except urllib.error.HTTPError as exc:
        corpo_erro = ""
        try:
            corpo_erro = exc.read().decode("utf-8", errors="replace")[:300]
        except Exception:
            pass
        raise RuntimeError(f"HTTP {exc.code} no provedor ({corpo_erro or exc.reason})") from exc


def _chamar_modelo_especifico(
    system_prompt: str,
    user_prompt: str,
    provider: str,
    api_key: str,
    model: str,
    timeout: int,
) -> str:
    if provider in _PROVEDORES_EXIGEM_KEY and not api_key:
        raise RuntimeError(f"AI_API_KEY não configurada para o provedor '{provider}'.")

    if provider == "gemini":
        url = (
            f"https://generativelanguage.googleapis.com/v1beta/models/"
            f"{model}:generateContent"
        )
        data = _http_post_json(
            url,
            {
                "systemInstruction": {"parts": [{"text": system_prompt}]},
                "contents": [{"role": "user", "parts": [{"text": user_prompt}]}],
                "generationConfig": {"temperature": 0.55},
            },
            timeout=timeout,
            headers={"x-goog-api-key": api_key},
        )
        candidatos = data.get("candidates") or []
        if candidatos:
            partes = (candidatos[0].get("content") or {}).get("parts") or []
            texto = "".join(
                str(p.get("text") or "") for p in partes if isinstance(p, dict)
            ).strip()
            if texto:
                return texto
        raise RuntimeError("Resposta vazia do Gemini.")

    if provider in ("openai", "groq", "ollama"):
        if provider == "openai":
            url = "https://api.openai.com/v1/chat/completions"
            headers = {"Authorization": f"Bearer {api_key}"}
        elif provider == "groq":
            url = "https://api.groq.com/openai/v1/chat/completions"
            headers = {"Authorization": f"Bearer {api_key}"}
        else:
            base_url = _env_str("OLLAMA_BASE_URL", "http://127.0.0.1:11434").rstrip("/")
            url = f"{base_url}/api/chat"
            headers = {}

        if provider == "ollama":
            data = _http_post_json(
                url,
                {
                    "model": model,
                    "stream": False,
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt},
                    ],
                },
                timeout=timeout,
                headers=headers,
            )
            msg = (data.get("message") or {}).get("content") or ""
            if str(msg).strip():
                return str(msg).strip()
            raise RuntimeError("Resposta vazia do Ollama.")

        data = _http_post_json(
            url,
            {
                "model": model,
                "temperature": 0.55,
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
            },
            timeout=timeout,
            headers=headers,
        )
        choices = data.get("choices") or []
        if choices:
            conteudo = ((choices[0].get("message") or {}).get("content") or "").strip()
            if conteudo:
                return conteudo
        raise RuntimeError(f"Resposta vazia do provedor {provider}.")

    raise RuntimeError(f"AI_PROVIDER não suportado: '{provider}'.")


def _chamar_provedor_ia(
    system_prompt: str,
    user_prompt: str,
    cfg: dict[str, Any],
) -> tuple[str, str, bool]:
    """Executa no modelo principal e tenta o modelo reserva em caso de falha.

    Retorna `(texto_resposta, modelo_utilizado, usou_reserva)`.
    """
    provider = cfg["provider"]
    api_key = cfg["api_key"]
    modelo_principal = cfg["model"]
    modelo_reserva = cfg.get("model_reserva") or ""
    timeout = cfg["timeout"]

    try:
        texto = _chamar_modelo_especifico(
            system_prompt=system_prompt,
            user_prompt=user_prompt,
            provider=provider,
            api_key=api_key,
            model=modelo_principal,
            timeout=timeout,
        )
        return texto, modelo_principal, False
    except Exception as exc_principal:
        if not modelo_reserva:
            raise exc_principal
        try:
            texto_reserva = _chamar_modelo_especifico(
                system_prompt=system_prompt,
                user_prompt=user_prompt,
                provider=provider,
                api_key=api_key,
                model=modelo_reserva,
                timeout=timeout,
            )
            return texto_reserva, modelo_reserva, True
        except Exception as exc_reserva:
            raise RuntimeError(
                f"Falha no principal ({modelo_principal}: {exc_principal}) "
                f"e no reserva ({modelo_reserva}: {exc_reserva})"
            ) from exc_reserva


def _extrair_json_objeto(texto: str) -> dict[str, Any] | None:
    limpo = texto.strip()
    if limpo.startswith("```"):
        linhas = [ln for ln in limpo.splitlines() if not ln.strip().startswith("```")]
        limpo = "\n".join(linhas).strip()
    inicio = limpo.find("{")
    fim = limpo.rfind("}")
    if inicio == -1 or fim == -1 or fim <= inicio:
        return None
    try:
        parsed = json.loads(limpo[inicio : fim + 1])
        return parsed if isinstance(parsed, dict) else None
    except json.JSONDecodeError:
        return None


def consultar_suporte_fiscal(
    pergunta: str,
    contexto_fiscal: dict[str, Any] | None = None,
    personagem: str = "robo",
    forma: str = "",
    categoria: str = "",
    perfil_resumo: dict[str, Any] | None = None,
) -> dict[str, Any]:
    pergunta_limpa = pergunta.strip()
    if not pergunta_limpa:
        raise ValueError("Informe a dúvida ou mensagem de erro fiscal.")

    cfg = _obter_config_ia()
    ctx_texto = json.dumps(contexto_fiscal or {}, ensure_ascii=False)
    perfil_texto = json.dumps(perfil_resumo or {}, ensure_ascii=False)
    forma_limpa = (forma or "").strip()
    categoria_limpa = (categoria or "").strip()

    system_prompt = (
        "Você é um assistente técnico e de suporte para o sistema HETOSOFT "
        "(NF-e, NFC-e, NFS-e, SPED Fiscal EFD ICMS/IPI, Firebird e rotinas do dia a dia). "
        "Responda em português, de forma clara, objetiva e útil, mantendo a identidade do personagem "
        "e sua transformação/forma atual quando informada.\n"
        "Retorne SEMPRE um JSON válido (sem markdown extra) com as chaves:\n"
        '{"humor": "digitando|feliz|surpreso|doidao|pensando|animado|bravo|triste", '
        '"resumo_balao": "frase curta até 140 chars para o balão do mascote", '
        '"explicacao": "explicação objetiva do erro ou dúvida", '
        '"passos": ["passo 1", "passo 2", "passo 3"], '
        '"contingencia": "sugestão de contingência ou orientação prática se aplicável, ou vazio"}'
    )
    user_prompt = (
        f"Personagem ativo do mascote: {personagem}\n"
        f"Forma / transformação ativa: {forma_limpa or 'padrao'}\n"
        f"Categoria do evento: {categoria_limpa or 'suporte'}\n"
        f"Perfil do personagem: {perfil_texto}\n"
        f"Contexto operacional / fiscal atual: {ctx_texto}\n"
        f"Solicitação / dúvida / erro:\n{pergunta_limpa}"
    )

    try:
        bruto, modelo_usado, usou_reserva = _chamar_provedor_ia(system_prompt, user_prompt, cfg)
        parsed = _extrair_json_objeto(bruto)
        if parsed:
            passos_raw = parsed.get("passos")
            passos = (
                [str(p).strip() for p in passos_raw if str(p).strip()]
                if isinstance(passos_raw, list)
                else []
            )
            explicacao = str(parsed.get("explicacao") or bruto).strip()
            resumo = str(parsed.get("resumo_balao") or explicacao[:130]).strip()[:140]
            contingencia = str(parsed.get("contingencia") or "").strip()
            humor = _normalizar_humor(parsed.get("humor"), padrao="pensando")
            return {
                "modo": "ia",
                "provider": cfg["provider"],
                "model": modelo_usado,
                "usou_reserva": usou_reserva,
                "humor": humor,
                "resumo_balao": resumo,
                "explicacao": explicacao,
                "passos": passos,
                "contingencia": contingencia,
            }

        resumo = bruto.splitlines()[0].strip()[:140] if bruto.splitlines() else "Consulta analisada."
        return {
            "modo": "ia",
            "provider": cfg["provider"],
            "model": modelo_usado,
            "usou_reserva": usou_reserva,
            "humor": "pensando",
            "resumo_balao": resumo,
            "explicacao": bruto,
            "passos": [],
            "contingencia": "",
        }
    except Exception as exc:
        motivo = f"{type(exc).__name__}: {exc}"
        return {
            "modo": "fallback_local",
            "provider": cfg["provider"],
            "model": cfg["model"],
            "usou_reserva": False,
            "humor": "pensando",
            "motivo_fallback": motivo,
            "resumo_balao": "Sem IA ativa agora — usando guia padrão local do sistema.",
            "explicacao": (
                f"Modo fallback ativo ({motivo}). "
                "Verifique código/mensagem do erro, cadastro/CFOP/CST/XML no Firebird e status dos serviços."
            ),
            "passos": [
                "Identifique o código de erro/rejeição (ex.: cStat) ou o evento reportado.",
                "Confira XML, chave, numeração, parâmetros fiscais e dados no Firebird.",
                "Se houver instabilidade externa, avalie contingência ou consulte o painel de monitoramento.",
            ],
            "contingencia": "Avaliar contingência aplicável (SVC-AN / SVC-RS / EPEC / NFC-e offline) em caso de falha no autorizador.",
        }


def obter_frases_dinamicas(
    personagem: str = "robo",
    contexto_fiscal: dict[str, Any] | None = None,
    forcar_atualizacao: bool = False,
    forma: str = "",
    perfil_resumo: dict[str, Any] | None = None,
) -> dict[str, Any]:
    personagem_limpo = (personagem or "robo").strip().lower()
    forma_limpa = (forma or "").strip().lower()
    cfg = _obter_config_ia()

    ctx = dict(contexto_fiscal or {})
    humor_alvo = _normalizar_humor(
        ctx.get("humor_alvo") or (perfil_resumo or {}).get("humor") or ctx.get("humor"),
        padrao="feliz",
    )
    quantidade_alvo = max(
        1,
        min(
            30,
            int(
                (perfil_resumo or {}).get("quantidade")
                or ctx.get("quantidade")
                or 12
            ),
        ),
    )
    evitar_frases = [
        str(f).strip()
        for f in (ctx.get("evitar_frases") or [])
        if str(f).strip()
    ][:40]
    ctx_limpo = {
        k: v
        for k, v in ctx.items()
        if k not in {"evitar_frases", "humor_alvo"}
    }

    if cfg["provider"] in _PROVEDORES_EXIGEM_KEY and not cfg["api_key"]:
        return {
            "personagem": personagem_limpo,
            "forma": forma_limpa,
            "cache_hit": False,
            "fallback": True,
            "expira_em_segundos": 0,
            "frases": [],
        }

    system_prompt = (
        "Você cria falas curtas, naturais e fiéis à personalidade e ao humor do personagem "
        "para um balão de diálogo na tela. Foque na reação, atitude e personalidade do personagem "
        "no humor solicitado; só mencione sistema ou cenário técnico se estiver explícito no contexto.\n"
        "Evite repetir ideias ou estruturas das frases listadas para evitar.\n"
        "Retorne APENAS um JSON válido no formato:\n"
        '{"frases": [{"humor": "humor_solicitado", "texto": "frase curta até 110 chars"}]}'
    )
    user_prompt = (
        f"Gere {quantidade_alvo} frases curtas inéditas em português para o personagem '{personagem_limpo}' "
        f"(forma ativa: '{forma_limpa or 'padrao'}', humor: '{humor_alvo}').\n"
        f"Perfil: {json.dumps(perfil_resumo or {}, ensure_ascii=False)}\n"
        f"Contexto: {json.dumps(ctx_limpo, ensure_ascii=False)}\n"
        f"Frases já usadas para NÃO repetir nem parafrasear: {json.dumps(evitar_frases, ensure_ascii=False)}"
    )

    try:
        bruto, modelo_usado, usou_reserva = _chamar_provedor_ia(system_prompt, user_prompt, cfg)
        parsed = _extrair_json_objeto(bruto)
        frases_limpas: list[dict[str, str]] = []
        if parsed and isinstance(parsed.get("frases"), list):
            for item in parsed["frases"]:
                if not isinstance(item, dict):
                    continue
                texto = str(item.get("texto") or "").strip()[:120]
                humor = _normalizar_humor(item.get("humor"), padrao=humor_alvo)
                if texto:
                    frases_limpas.append({"humor": humor, "texto": texto})

        if frases_limpas:
            return {
                "personagem": personagem_limpo,
                "forma": forma_limpa,
                "model": modelo_usado,
                "usou_reserva": usou_reserva,
                "cache_hit": False,
                "expira_em_segundos": 0,
                "frases": frases_limpas[:quantidade_alvo],
            }
    except Exception:
        pass

    return {
        "personagem": personagem_limpo,
        "forma": forma_limpa,
        "cache_hit": False,
        "fallback": True,
        "expira_em_segundos": 0,
        "frases": [],
    }