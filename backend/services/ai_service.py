from __future__ import annotations

import json
import os
import threading
import time
import urllib.request
from typing import Any

_CACHE_LOCK = threading.Lock()
_FRASES_CACHE: dict[str, tuple[float, list[dict[str, str]]]] = {}


def _env_str(nome: str, padrao: str = "") -> str:
    return (os.getenv(nome) or padrao).strip()


def _env_int(nome: str, padrao: int, minimo: int = 1) -> int:
    bruto = _env_str(nome, str(padrao))
    try:
        return max(minimo, int(bruto))
    except ValueError:
        return padrao


def _obter_config_ia() -> dict[str, Any]:
    provider = _env_str("AI_PROVIDER", "gemini").lower()
    api_key = _env_str("AI_API_KEY")
    modelo_padrao = {
        "gemini": "gemini-2.5-flash",
        "openai": "gpt-4o-mini",
        "groq": "llama-3.3-70b-versatile",
        "ollama": "llama3.2",
    }.get(provider, "gpt-4o-mini")
    model = _env_str("AI_MODEL", modelo_padrao)
    timeout = _env_int("AI_TIMEOUT_SECONDS", 20, minimo=3)
    ttl_min = _env_int("AI_FRASES_CACHE_TTL_MINUTES", 120, minimo=1)
    return {
        "provider": provider,
        "api_key": api_key,
        "model": model,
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
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        bruto = resp.read().decode("utf-8", errors="replace")
        return json.loads(bruto) if bruto.strip() else {}


def _chamar_provedor_ia(system_prompt: str, user_prompt: str, cfg: dict[str, Any]) -> str:
    provider = cfg["provider"]
    api_key = cfg["api_key"]
    model = cfg["model"]
    timeout = cfg["timeout"]

    if provider != "ollama" and not api_key:
        raise RuntimeError("AI_API_KEY não configurada no backend/.env.")

    if provider == "gemini":
        url = (
            f"https://generativelanguage.googleapis.com/v1beta/models/"
            f"{model}:generateContent?key={api_key}"
        )
        data = _http_post_json(
            url,
            {
                "systemInstruction": {"parts": [{"text": system_prompt}]},
                "contents": [{"role": "user", "parts": [{"text": user_prompt}]}],
                "generationConfig": {"temperature": 0.35},
            },
            timeout=timeout,
        )
        candidatos = data.get("candidates") or []
        if candidatos:
            partes = (candidatos[0].get("content") or {}).get("parts") or []
            texto = "".join(str(p.get("text") or "") for p in partes if isinstance(p, dict)).strip()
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
                "temperature": 0.35,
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
) -> dict[str, Any]:
    pergunta_limpa = pergunta.strip()
    if not pergunta_limpa:
        raise ValueError("Informe a dúvida ou mensagem de erro fiscal.")

    cfg = _obter_config_ia()
    ctx_texto = json.dumps(contexto_fiscal or {}, ensure_ascii=False)

    system_prompt = (
        "Você é um especialista técnico em suporte fiscal brasileiro (NF-e, NFC-e, NFS-e, "
        "SPED Fiscal EFD ICMS/IPI e banco Firebird) no sistema HETOSOFT. "
        "Responda em português, de forma direta, objetiva e prática para o atendente.\n"
        "Retorne SEMPRE um JSON válido (sem markdown extra) com as chaves:\n"
        '{"resumo_balao": "frase curta até 140 chars para o mascote", '
        '"explicacao": "explicação objetiva do erro ou dúvida", '
        '"passos": ["passo 1", "passo 2", "passo 3"], '
        '"contingencia": "sugestão de contingência se houver instabilidade SEFAZ ou vazio"}'
    )
    user_prompt = (
        f"Personagem ativo do mascote: {personagem}\n"
        f"Contexto fiscal atual (SEFAZ/NFS-e): {ctx_texto}\n"
        f"Dúvida / erro do atendente:\n{pergunta_limpa}"
    )

    try:
        bruto = _chamar_provedor_ia(system_prompt, user_prompt, cfg)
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
            return {
                "modo": "ia",
                "provider": cfg["provider"],
                "model": cfg["model"],
                "resumo_balao": resumo,
                "explicacao": explicacao,
                "passos": passos,
                "contingencia": contingencia,
            }

        resumo = bruto.splitlines()[0].strip()[:140] if bruto.splitlines() else "Dúvida fiscal analisada."
        return {
            "modo": "ia",
            "provider": cfg["provider"],
            "model": cfg["model"],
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
            "motivo_fallback": motivo,
            "resumo_balao": "IA indisponível no momento — confira o passo a passo local.",
            "explicacao": (
                f"Não foi possível consultar a IA ({motivo}). "
                "Verifique cStat/XML, cadastro/CFOP/CST no Firebird e status da SEFAZ."
            ),
            "passos": [
                "Identifique o código cStat ou mensagem exata da rejeição/erro.",
                "Confira XML, chave, série, número, NCM/CFOP/CST e dados no Firebird.",
                "Se houver falha de comunicação com a SEFAZ, avalie contingência (SVC-AN/SVC-RS/EPEC/NFC-e offline).",
            ],
            "contingencia": "Avaliar SVC-AN / SVC-RS / EPEC (NF-e) ou contingência offline (NFC-e) se houver falha no autorizador.",
        }


def obter_frases_dinamicas(
    personagem: str = "robo",
    contexto_fiscal: dict[str, Any] | None = None,
    forcar_atualizacao: bool = False,
) -> dict[str, Any]:
    personagem_limpo = (personagem or "robo").strip().lower()
    cfg = _obter_config_ia()
    agora = time.monotonic()

    with _CACHE_LOCK:
        entrada = _FRASES_CACHE.get(personagem_limpo)
        if not forcar_atualizacao and entrada and entrada[0] > agora:
            return {
                "personagem": personagem_limpo,
                "cache_hit": True,
                "expira_em_segundos": int(entrada[0] - agora),
                "frases": entrada[1],
            }

    system_prompt = (
        "Você cria falas curtas e divertidas para um mascote 3D de suporte fiscal "
        "(NF-e, NFC-e, NFS-e, SPED Fiscal e Firebird) no sistema HETOSOFT. "
        "Retorne APENAS um JSON válido no formato:\n"
        '{"frases": [{"humor": "normal|feliz|surpreso|doidao", "texto": "frase até 110 chars"}]}'
    )
    user_prompt = (
        f"Gere 16 frases curtas em português com a personalidade do personagem '{personagem_limpo}' "
        f"relacionadas ao dia a dia de suporte fiscal e Firebird. "
        f"Contexto atual: {json.dumps(contexto_fiscal or {}, ensure_ascii=False)}"
    )

    try:
        bruto = _chamar_provedor_ia(system_prompt, user_prompt, cfg)
        parsed = _extrair_json_objeto(bruto)
        frases_limpas: list[dict[str, str]] = []
        if parsed and isinstance(parsed.get("frases"), list):
            humores_validos = {"normal", "feliz", "surpreso", "doidao"}
            for item in parsed["frases"]:
                if not isinstance(item, dict):
                    continue
                texto = str(item.get("texto") or "").strip()[:120]
                humor = str(item.get("humor") or "normal").strip().lower()
                if humor not in humores_validos:
                    humor = "normal"
                if texto:
                    frases_limpas.append({"humor": humor, "texto": texto})

        if frases_limpas:
            with _CACHE_LOCK:
                _FRASES_CACHE[personagem_limpo] = (agora + cfg["ttl_seconds"], frases_limpas)
            return {
                "personagem": personagem_limpo,
                "cache_hit": False,
                "expira_em_segundos": cfg["ttl_seconds"],
                "frases": frases_limpas,
            }
    except Exception:
        pass

    with _CACHE_LOCK:
        anterior = _FRASES_CACHE.get(personagem_limpo)
        if anterior:
            return {
                "personagem": personagem_limpo,
                "cache_hit": True,
                "stale": True,
                "expira_em_segundos": max(0, int(anterior[0] - agora)),
                "frases": anterior[1],
            }

    return {
        "personagem": personagem_limpo,
        "cache_hit": False,
        "fallback": True,
        "expira_em_segundos": 0,
        "frases": [],
    }