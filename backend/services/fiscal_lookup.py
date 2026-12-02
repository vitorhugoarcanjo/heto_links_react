from __future__ import annotations

import json
import re
import threading
import time
from typing import Any
import urllib.error
import urllib.parse
import urllib.request

_CACHE_LOCK = threading.Lock()
_CACHE_LOOKUP: dict[str, tuple[float, Any]] = {}
_TTL_PADRAO_S = 3600
_TIMEOUT_S = 6


def _get_cache(chave: str) -> Any | None:
    agora = time.monotonic()
    with _CACHE_LOCK:
        item = _CACHE_LOOKUP.get(chave)
        if item and item[0] > agora:
            return item[1]
    return None


def _set_cache(chave: str, valor: Any, ttl_s: int = _TTL_PADRAO_S) -> None:
    with _CACHE_LOCK:
        _CACHE_LOOKUP[chave] = (time.monotonic() + ttl_s, valor)


def _http_get_json(url: str, timeout_s: int = _TIMEOUT_S) -> Any:
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "Hetosoft-FiscalLookup/1.0", "Accept": "application/json"},
        method="GET",
    )
    with urllib.request.urlopen(req, timeout=timeout_s) as resp:
        bruto = resp.read().decode("utf-8", errors="replace")
        return json.loads(bruto)


def consultar_cnpj(cnpj: str) -> dict[str, Any]:
    limpo = re.sub(r"\D", "", cnpj or "")
    if len(limpo) != 14:
        raise ValueError("CNPJ deve conter 14 dígitos.")

    cache_key = f"cnpj:{limpo}"
    cached = _get_cache(cache_key)
    if cached is not None:
        return {**cached, "cache_hit": True}

    try:
        dados = _http_get_json(f"https://brasilapi.com.br/api/cnpj/v1/{limpo}")
        normalizado = {
            "cnpj": limpo,
            "razao_social": dados.get("razao_social") or "",
            "nome_fantasia": dados.get("nome_fantasia") or "",
            "situacao_cadastral": dados.get("descricao_situacao_cadastral") or "",
            "uf": dados.get("uf") or "",
            "municipio": dados.get("municipio") or "",
            "codigo_municipio_ibge": dados.get("codigo_municipio_ibge"),
            "cep": re.sub(r"\D", "", str(dados.get("cep") or "")),
            "cnae_fiscal": dados.get("cnae_fiscal"),
            "cnae_fiscal_descricao": dados.get("cnae_fiscal_descricao") or "",
            "regime_tributario": dados.get("regime_tributario") or [],
        }
        _set_cache(cache_key, normalizado)
        return {**normalizado, "cache_hit": False}
    except urllib.error.HTTPError as exc:
        if exc.code == 404:
            raise LookupError("CNPJ não encontrado na BrasilAPI.") from exc
        raise RuntimeError(f"Falha ao consultar CNPJ (HTTP {exc.code}).") from exc
    except Exception as exc:
        raise RuntimeError(f"Erro ao consultar CNPJ: {exc}") from exc


def consultar_ncm(codigo_ou_busca: str) -> dict[str, Any]:
    termo = (codigo_ou_busca or "").strip()
    if not termo:
        raise ValueError("Informe o código NCM ou termo de busca.")

    digitos = re.sub(r"\D", "", termo)
    cache_key = f"ncm:{digitos or termo.lower()}"
    cached = _get_cache(cache_key)
    if cached is not None:
        return {**cached, "cache_hit": True}

    try:
        if len(digitos) >= 2:
            dados = _http_get_json(f"https://brasilapi.com.br/api/ncm/v1/{digitos}")
            resultado = {
                "termo": termo,
                "encontrado": True,
                "ncm": dados,
            }
            _set_cache(cache_key, resultado)
            return {**resultado, "cache_hit": False}

        lista = _http_get_json(
            f"https://brasilapi.com.br/api/ncm/v1?search={urllib.parse.quote(termo)}"
        )
        itens = lista if isinstance(lista, list) else []
        resultado = {
            "termo": termo,
            "encontrado": len(itens) > 0,
            "total": len(itens),
            "itens": itens[:30],
        }
        _set_cache(cache_key, resultado)
        return {**resultado, "cache_hit": False}
    except urllib.error.HTTPError as exc:
        if exc.code == 404:
            return {"termo": termo, "encontrado": False, "ncm": None, "itens": [], "cache_hit": False}
        raise RuntimeError(f"Falha ao consultar NCM (HTTP {exc.code}).") from exc
    except Exception as exc:
        raise RuntimeError(f"Erro ao consultar NCM: {exc}") from exc


def consultar_cep(cep: str) -> dict[str, Any]:
    limpo = re.sub(r"\D", "", cep or "")
    if len(limpo) != 8:
        raise ValueError("CEP deve conter 8 dígitos.")

    cache_key = f"cep:{limpo}"
    cached = _get_cache(cache_key)
    if cached is not None:
        return {**cached, "cache_hit": True}

    try:
        dados = _http_get_json(f"https://brasilapi.com.br/api/cep/v2/{limpo}")
        normalizado = {
            "cep": limpo,
            "uf": dados.get("state") or "",
            "cidade": dados.get("city") or "",
            "bairro": dados.get("neighborhood") or "",
            "logradouro": dados.get("street") or "",
            "servico": dados.get("service") or "",
        }
        _set_cache(cache_key, normalizado)
        return {**normalizado, "cache_hit": False}
    except urllib.error.HTTPError as exc:
        if exc.code == 404:
            raise LookupError("CEP não encontrado na BrasilAPI.") from exc
        raise RuntimeError(f"Falha ao consultar CEP (HTTP {exc.code}).") from exc
    except Exception as exc:
        raise RuntimeError(f"Erro ao consultar CEP: {exc}") from exc