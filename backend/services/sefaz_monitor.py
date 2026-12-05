# backend/services/sefaz_monitor.py
"""Monitoramento em background para endpoints SEFAZ (NF-e/NFC-e) e NFS-e."""

from __future__ import annotations

from collections import deque
from datetime import datetime, timezone
import json
import os
import ssl
import tempfile
import threading
import time
from typing import Any
import urllib.error
import urllib.request

_MONITOR_LOCK = threading.Lock()
_THREAD_INICIADA = False
_STOP_EVENT = threading.Event()
_ULTIMA_EXECUCAO: str | None = None
_SERVICOS_ESTADO: dict[str, dict[str, Any]] = {}
_HISTORICO: deque[dict[str, Any]] = deque(maxlen=60)
_ULTIMO_ALERTA_MASCOTE: dict[str, float] = {}

_ENDPOINTS_SEFAZ_PADRAO: dict[str, str] = {
    "SP": "https://nfe.fazenda.sp.gov.br/ws/nfestatusservico4.asmx",
    "MG": "https://nfe.fazenda.mg.gov.br/nfe2/services/NFeStatus4",
    "MT": "https://nfe.sefaz.mt.gov.br/nfews/v2/services/NfeStatusServico4",
    "MS": "https://nfe.sefaz.ms.gov.br/ws/NFeStatusServico4",
    "PR": "https://nfe.sefa.pr.gov.br/nfe/NFeStatusServico4",
    "RS": "https://nfe.sefazrs.rs.gov.br/ws/NfeStatusServico4/NfeStatusServico4.asmx",
    "BA": "https://nfe.sefaz.ba.gov.br/webservices/NFeStatusServico4/NFeStatusServico4.asmx",
    "SVRS": "https://nfe-svrs.svrs.rs.gov.br/ws/NfeStatusServico/NFeStatusServico4.asmx",
    "AN": "https://www.nfe.fazenda.gov.br/NFeStatusServico4/NFeStatusServico4.asmx",
}

_SOAP_STATUS_SERVICO_4 = (
    '<?xml version="1.0" encoding="utf-8"?>'
    '<soap12:Envelope xmlns:soap12="http://www.w3.org/2003/05/soap-envelope">'
    "<soap12:Body>"
    '<nfeDadosMsg xmlns="http://www.portalfiscal.inf.br/nfe/wsdl/NFeStatusServico4">'
    '<consStatServ xmlns="http://www.portalfiscal.inf.br/nfe" versao="4.00">'
    "<tpAmb>1</tpAmb>"
    "<cUF>35</cUF>"
    "<xServ>STATUS</xServ>"
    "</consStatServ>"
    "</nfeDadosMsg>"
    "</soap12:Body>"
    "</soap12:Envelope>"
)


def _env_str(nome: str, padrao: str = "") -> str:
    return (os.getenv(nome) or padrao).strip()


def _env_bool(nome: str, padrao: bool = True) -> bool:
    val = _env_str(nome, "true" if padrao else "false").lower()
    return val in ("1", "true", "sim", "yes", "on")


def _env_int(nome: str, padrao: int, minimo: int = 1) -> int:
    try:
        return max(minimo, int(_env_str(nome, str(padrao))))
    except ValueError:
        return padrao


def _sugerir_contingencia(codigo_servico: str, categoria: str, estado: str) -> str:
    if estado in ("online", "lento"):
        return ""
    if categoria == "nfse":
        return "Emitir RPS/NFS-e em contingência local ou no portal municipal/nacional assim que normalizar."
    if codigo_servico in ("RS", "SVRS"):
        return "Avaliar SVC-AN (NF-e) ou contingência offline (NFC-e)."
    return "Avaliar SVC-RS ou SVC-AN (NF-e) ou contingência offline / EPEC conforme o caso."


def _carregar_alvos() -> list[dict[str, str]]:
    ufs_raw = _env_str("SEFAZ_UFS", "SP,MG,MT,MS,PR,RS,BA,SVRS,AN")
    alvos: list[dict[str, str]] = []

    for parte in ufs_raw.split(","):
        sigla = parte.strip().upper()
        if not sigla:
            continue
        url = _env_str(f"SEFAZ_URL_{sigla}") or _ENDPOINTS_SEFAZ_PADRAO.get(sigla, "")
        if url:
            alvos.append(
                {
                    "id": f"sefaz_{sigla.lower()}",
                    "codigo": sigla,
                    "nome": f"SEFAZ {sigla}",
                    "categoria": "sefaz",
                    "url": url,
                }
            )

    nfse_raw = _env_str("NFSE_ENDPOINTS", "https://www.nfse.gov.br/EmissorNacional")
    if nfse_raw.startswith("["):
        try:
            itens_json = json.loads(nfse_raw)
            if isinstance(itens_json, list):
                for idx, item in enumerate(itens_json, start=1):
                    if isinstance(item, dict) and item.get("url"):
                        nome = str(item.get("nome") or f"NFS-e {idx}").strip()
                        alvos.append(
                            {
                                "id": f"nfse_{idx}",
                                "codigo": f"NFSE-{idx}",
                                "nome": nome,
                                "categoria": "nfse",
                                "url": str(item["url"]).strip(),
                            }
                        )
                return alvos
        except json.JSONDecodeError:
            pass

    for idx, bruta in enumerate(nfse_raw.split(","), start=1):
        url = bruta.strip()
        if not url:
            continue
        nome = "NFS-e Nacional" if idx == 1 and "nfse.gov.br" in url else f"Portal NFS-e {idx}"
        alvos.append(
            {
                "id": f"nfse_{idx}",
                "codigo": f"NFSE-{idx}",
                "nome": nome,
                "categoria": "nfse",
                "url": url,
            }
        )
    return alvos


def _preparar_materiais_pfx(
    pfx_path: str, pfx_senha: str
) -> tuple[bytes | None, bytes | None]:
    if not pfx_path or not os.path.isfile(pfx_path):
        return None, None
    try:
        from cryptography.hazmat.primitives import serialization
        from cryptography.hazmat.primitives.serialization.pkcs12 import load_key_and_certificates

        with open(pfx_path, "rb") as fh:
            pfx_bytes = fh.read()
        senha_bytes = pfx_senha.encode("utf-8") if pfx_senha else None
        chave, cert, _ = load_key_and_certificates(pfx_bytes, senha_bytes)
        if not chave or not cert:
            return None, None
        cert_pem = cert.public_bytes(serialization.Encoding.PEM)
        key_pem = chave.private_bytes(
            serialization.Encoding.PEM,
            serialization.PrivateFormat.TraditionalOpenSSL,
            serialization.EncryptionAlgorithm.NoEncryption(),
        )
        return cert_pem, key_pem
    except Exception:
        return None, None


def _abrir_url_com_fallback_ssl(
    req: urllib.request.Request,
    timeout_s: int,
    ctx_padrao: ssl.SSLContext,
    permitir_fallback_ssl: bool,
) -> tuple[Any, bool]:
    try:
        return urllib.request.urlopen(req, timeout=timeout_s, context=ctx_padrao), False
    except ssl.SSLError:
        if not permitir_fallback_ssl:
            raise
        ctx_livre = ssl.create_default_context()
        ctx_livre.check_hostname = False
        ctx_livre.verify_mode = ssl.CERT_NONE
        return urllib.request.urlopen(req, timeout=timeout_s, context=ctx_livre), True


def _sondar_endpoint(
    alvo: dict[str, str],
    timeout_s: int,
    cert_pem: bytes | None,
    key_pem: bytes | None,
    permitir_fallback_ssl: bool,
) -> dict[str, Any]:
    url = alvo["url"]
    inicio = time.perf_counter()
    ctx = ssl.create_default_context()
    temp_cert: str | None = None
    temp_key: str | None = None
    usar_soap = False

    try:
        if cert_pem and key_pem and alvo["categoria"] == "sefaz":
            with tempfile.NamedTemporaryFile(delete=False, suffix=".pem") as fc:
                fc.write(cert_pem)
                temp_cert = fc.name
            with tempfile.NamedTemporaryFile(delete=False, suffix=".pem") as fk:
                fk.write(key_pem)
                temp_key = fk.name
            ctx.load_cert_chain(certfile=temp_cert, keyfile=temp_key)
            usar_soap = True

        if usar_soap:
            req = urllib.request.Request(
                url,
                data=_SOAP_STATUS_SERVICO_4.encode("utf-8"),
                headers={
                    "Content-Type": "application/soap+xml; charset=utf-8",
                    "User-Agent": "Hetosoft-Monitor/1.0",
                },
                method="POST",
            )
        else:
            req = urllib.request.Request(
                url,
                headers={"User-Agent": "Hetosoft-Monitor/1.0"},
                method="GET",
            )

        resp, usou_fallback_ssl = _abrir_url_com_fallback_ssl(
            req,
            timeout_s=timeout_s,
            ctx_padrao=ctx,
            permitir_fallback_ssl=(permitir_fallback_ssl and alvo["categoria"] == "sefaz"),
        )
        with resp:
            latencia_ms = int((time.perf_counter() - inicio) * 1000)
            corpo = resp.read(4096).decode("utf-8", errors="replace")
            status_http = getattr(resp, "status", 200)

            cstat_107 = "<cStat>107</cStat>" in corpo
            estado = "lento" if latencia_ms >= 2500 else "online"
            if cstat_107:
                detalhe = "cStat 107 (Serviço em Operação)"
            elif usou_fallback_ssl:
                detalhe = f"HTTP {status_http} (fallback SSL SEFAZ)"
            else:
                detalhe = f"HTTP {status_http}"

            return {
                **alvo,
                "estado": estado,
                "status_http": status_http,
                "latencia_ms": latencia_ms,
                "detalhe": detalhe,
                "contingencia": _sugerir_contingencia(alvo["codigo"], alvo["categoria"], estado),
                "verificado_em": datetime.now(timezone.utc).isoformat(),
            }

    except urllib.error.HTTPError as exc:
        latencia_ms = int((time.perf_counter() - inicio) * 1000)
        codigo_http = exc.code
        if codigo_http >= 500:
            estado = "fora"
        elif codigo_http in (408, 429):
            estado = "instavel"
        elif codigo_http in (400, 404, 405) and alvo["categoria"] == "sefaz":
            estado = "lento" if latencia_ms >= 2500 else "online"
        else:
            estado = "instavel"

        return {
            **alvo,
            "estado": estado,
            "status_http": codigo_http,
            "latencia_ms": latencia_ms,
            "detalhe": f"HTTP {codigo_http}",
            "contingencia": _sugerir_contingencia(alvo["codigo"], alvo["categoria"], estado),
            "verificado_em": datetime.now(timezone.utc).isoformat(),
        }

    except ssl.SSLError:
        latencia_ms = int((time.perf_counter() - inicio) * 1000)
        return {
            **alvo,
            "estado": "instavel",
            "status_http": None,
            "latencia_ms": latencia_ms,
            "detalhe": "Falha handshake SSL/TLS",
            "contingencia": _sugerir_contingencia(alvo["codigo"], alvo["categoria"], "instavel"),
            "verificado_em": datetime.now(timezone.utc).isoformat(),
        }

    except Exception as exc:
        latencia_ms = int((time.perf_counter() - inicio) * 1000)
        msg = str(exc).lower()
        if "timed out" in msg or "timeout" in msg:
            estado = "lento"
            detalhe = "Timeout na conexão"
        elif "getaddrinfo" in msg or "name or service not known" in msg:
            estado = "fora"
            detalhe = "DNS não resolveu o host"
        else:
            estado = "fora"
            detalhe = "Sem resposta do host"

        return {
            **alvo,
            "estado": estado,
            "status_http": None,
            "latencia_ms": latencia_ms,
            "detalhe": detalhe,
            "contingencia": _sugerir_contingencia(alvo["codigo"], alvo["categoria"], estado),
            "verificado_em": datetime.now(timezone.utc).isoformat(),
        }

    finally:
        for caminho in (temp_cert, temp_key):
            if caminho and os.path.exists(caminho):
                try:
                    os.remove(caminho)
                except OSError:
                    pass


def executar_verificacao_agora() -> dict[str, Any]:
    global _ULTIMA_EXECUCAO

    timeout_s = _env_int("SEFAZ_TIMEOUT_SECONDS", 8, minimo=2)
    pfx_path = _env_str("SEFAZ_CERT_PFX_PATH")
    pfx_senha = _env_str("SEFAZ_CERT_PFX_PASSWORD")
    permitir_fallback_ssl = _env_bool("SEFAZ_ALLOW_INSECURE_SSL", True)
    alvos = _carregar_alvos()
    cert_pem, key_pem = _preparar_materiais_pfx(pfx_path, pfx_senha)

    resultados: list[dict[str, Any]] = []
    for alvo in alvos:
        resultados.append(
            _sondar_endpoint(
                alvo,
                timeout_s=timeout_s,
                cert_pem=cert_pem,
                key_pem=key_pem,
                permitir_fallback_ssl=permitir_fallback_ssl,
            )
        )

    agora_iso = datetime.now(timezone.utc).isoformat()
    with _MONITOR_LOCK:
        _ULTIMA_EXECUCAO = agora_iso
        for item in resultados:
            anterior = _SERVICOS_ESTADO.get(item["id"])
            estado_anterior = anterior.get("estado") if anterior else None
            mudou = estado_anterior is not None and estado_anterior != item["estado"]
            _SERVICOS_ESTADO[item["id"]] = {
                **item,
                "estado_anterior": estado_anterior,
                "mudou_estado": mudou,
            }
            if mudou:
                _HISTORICO.appendleft(
                    {
                        "id": item["id"],
                        "codigo": item["codigo"],
                        "nome": item["nome"],
                        "categoria": item["categoria"],
                        "de": estado_anterior,
                        "para": item["estado"],
                        "detalhe": item["detalhe"],
                        "contingencia": item["contingencia"],
                        "ocorrido_em": agora_iso,
                    }
                )

    return obter_status_fiscal()


def obter_status_fiscal() -> dict[str, Any]:
    with _MONITOR_LOCK:
        servicos = list(_SERVICOS_ESTADO.values())
        historico = list(_HISTORICO)
        ultima = _ULTIMA_EXECUCAO

    resumo = {"online": 0, "lento": 0, "instavel": 0, "fora": 0}
    for s in servicos:
        est = s.get("estado", "fora")
        if est in resumo:
            resumo[est] += 1

    return {
        "habilitado": _env_bool("SEFAZ_MONITOR_ENABLED", True),
        "intervalo_segundos": _env_int("SEFAZ_CHECK_INTERVAL_SECONDS", 120, minimo=15),
        "cooldown_alerta_segundos": _env_int("SEFAZ_ALERT_COOLDOWN_SECONDS", 600, minimo=30),
        "ultima_verificacao": ultima,
        "resumo": resumo,
        "servicos": servicos,
        "historico_mudancas": historico,
    }


def _tem_servicos_carregados() -> bool:
    with _MONITOR_LOCK:
        return bool(_SERVICOS_ESTADO)


def _loop_background() -> None:
    if not _tem_servicos_carregados():
        try:
            executar_verificacao_agora()
        except Exception:
            pass

    while not _STOP_EVENT.is_set():
        intervalo = _env_int("SEFAZ_CHECK_INTERVAL_SECONDS", 120, minimo=15)
        if _STOP_EVENT.wait(timeout=intervalo):
            break
        if not _env_bool("SEFAZ_MONITOR_ENABLED", True):
            continue
        try:
            executar_verificacao_agora()
        except Exception:
            pass


def iniciar_monitor_background() -> None:
    global _THREAD_INICIADA
    if not _env_bool("SEFAZ_MONITOR_ENABLED", True):
        return
    with _MONITOR_LOCK:
        if _THREAD_INICIADA:
            return
        _THREAD_INICIADA = True
        t = threading.Thread(target=_loop_background, name="sefaz-monitor-worker", daemon=True)
        t.start()


def obter_alertas_mascote(cooldown_segundos: int | None = None) -> list[dict[str, Any]]:
    """Retorna alertas deduplicados e com cooldown para serviços fora, instáveis ou lentos."""
    cooldown_s = max(
        10,
        int(
            cooldown_segundos
            if cooldown_segundos is not None
            else _env_int("SEFAZ_ALERT_COOLDOWN_SECONDS", 600, minimo=30)
        ),
    )
    agora = time.monotonic()
    status = obter_status_fiscal()
    alertas: list[dict[str, Any]] = []

    with _MONITOR_LOCK:
        for srv in status.get("servicos", []):
            estado = str(srv.get("estado") or "online")
            if estado not in ("fora", "instavel", "lento"):
                continue

            srv_id = str(srv.get("id") or srv.get("codigo") or "")
            if not srv_id:
                continue

            chave_alerta = f"{srv_id}:{estado}"
            ultimo = _ULTIMO_ALERTA_MASCOTE.get(chave_alerta, 0.0)
            if agora - ultimo < cooldown_s:
                continue

            _ULTIMO_ALERTA_MASCOTE[chave_alerta] = agora
            alertas.append(
                {
                    "id": srv_id,
                    "codigo": srv.get("codigo"),
                    "nome": srv.get("nome"),
                    "categoria": srv.get("categoria"),
                    "estado": estado,
                    "detalhe": srv.get("detalhe") or "",
                    "contingencia": srv.get("contingencia") or "",
                    "url": srv.get("url") or "",
                    "cooldown_segundos": cooldown_s,
                }
            )

    return alertas