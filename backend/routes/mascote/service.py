# backend/routes/mascote/service.py
from __future__ import annotations

from typing import Any

from backend.routes.mascote.catalogo import resolver_perfil_com_catalogo
from backend.routes.mascote.formatters import (
    formatar_resposta_ia,
    normalizar_humor_frase,
    normalizar_lista_frases,
)
from backend.routes.mascote.mascote_frases_repo import (
    ALVO_FRASES_POR_HUMOR,
    JANELA_RENOVACAO_SEGUNDOS,
    avaliar_necessidade_renovacao,
    consumir_frases_ineditas,
    inserir_frases_no_pool,
    listar_frases_usadas_para_exclusao,
    registrar_frase_exibida_direta,
    sincronizar_personagem_sql,
)
from backend.routes.mascote.schemas import montar_schema_frases
from backend.services.ai_service import consultar_suporte_fiscal, obter_frases_dinamicas


def _montar_descricao_ia(
    personagem_id: str,
    categoria_evento: str,
    forma: str = "",
    catalogo_resumo: list[dict[str, Any]] | None = None,
    humor_alvo: str = "",
) -> str:
    perfil = resolver_perfil_com_catalogo(personagem_id, catalogo_resumo)
    humores = ", ".join(perfil.humores_preferidos)
    tags = ", ".join(perfil.tags) if perfil.tags else "geral"
    forma_info = f" Forma ativa: [{forma}]." if forma else ""
    humor_info = f" Humor obrigatório: [{humor_alvo}]." if humor_alvo else ""
    return (
        f"{perfil.id} ({perfil.nome}) — {perfil.estilo}{forma_info}{humor_info} "
        f"Tags: [{tags}]. Categoria atual: [{categoria_evento}]. "
        f"Humores preferidos: [{humores}]."
    )


def executar_consulta_ia_mascote(
    pergunta: str,
    personagem: str,
    contexto_operacional: dict[str, Any] | None,
    categoria_evento: str = "suporte",
    *,
    forma: str = "",
    humor_solicitado: str = "",
    evento: str = "",
    prioridade: str = "normal",
    catalogo_personagens: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    perfil = resolver_perfil_com_catalogo(personagem, catalogo_personagens)
    sincronizar_personagem_sql(
        slug=perfil.id,
        nome=perfil.nome,
        estilo_prompt=perfil.estilo,
        humores=list(perfil.humores_preferidos),
        tags=list(perfil.tags),
    )

    ctx = dict(contexto_operacional or {})
    if forma:
        ctx["forma_ativa"] = forma
    if evento:
        ctx["evento"] = evento
    if prioridade:
        ctx["prioridade"] = prioridade

    perfil_resumo = {
        "id": perfil.id,
        "nome": perfil.nome,
        "estilo": perfil.estilo,
        "forma": forma or "padrao",
        "tags": list(perfil.tags),
    }

    resultado_bruto = consultar_suporte_fiscal(
        pergunta=pergunta,
        contexto_fiscal=ctx or None,
        personagem=_montar_descricao_ia(perfil.id, categoria_evento, forma=forma, catalogo_resumo=catalogo_personagens),
        forma=forma,
        categoria=categoria_evento,
        perfil_resumo=perfil_resumo,
    )

    servicos_criticos = (ctx.get("fiscal") or {}).get("servicos_fora_ou_instaveis") or []
    humor_padrao_perfil = perfil.humores_preferidos[0] if perfil.humores_preferidos else "digitando"
    if humor_solicitado:
        humor_sugerido = normalizar_humor_frase(humor_solicitado, padrao=humor_padrao_perfil)
    elif categoria_evento == "alerta_fiscal" or servicos_criticos:
        humor_sugerido = "surpreso"
    elif categoria_evento == "clima":
        humor_sugerido = "pensando"
    else:
        humor_sugerido = humor_padrao_perfil

    resposta = formatar_resposta_ia(
        personagem=perfil.id,
        categoria_evento=categoria_evento,
        humor_sugerido=humor_sugerido,
        resultado=resultado_bruto,
        forma=forma,
    )
    if resposta.get("texto"):
        registrar_frase_exibida_direta(
            personagem=perfil.id,
            forma=forma,
            humor=str(resposta.get("humor") or humor_sugerido),
            texto=str(resposta.get("texto")),
        )
    return resposta


def obter_lote_frases_mascote(
    personagem: str,
    contexto_operacional: dict[str, Any] | None,
    categoria_evento: str = "suporte",
    forcar_atualizacao: bool = False,
    *,
    forma: str = "",
    humor: str = "",
    quantidade: int = 8,
    catalogo_personagens: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    perfil = resolver_perfil_com_catalogo(personagem, catalogo_personagens)
    sincronizar_personagem_sql(
        slug=perfil.id,
        nome=perfil.nome,
        estilo_prompt=perfil.estilo,
        humores=list(perfil.humores_preferidos),
        tags=list(perfil.tags),
    )

    humor_padrao = perfil.humores_preferidos[0] if perfil.humores_preferidos else "feliz"
    humor_alvo = normalizar_humor_frase(humor, padrao=humor_padrao) if humor else humor_padrao
    forma_limpa = (forma or "padrao").strip().lower() or "padrao"
    qtd_solicitada = max(1, min(ALVO_FRASES_POR_HUMOR, int(quantidade or 8)))

    estado = avaliar_necessidade_renovacao(
        personagem=perfil.id,
        forma=forma_limpa,
        humor=humor_alvo,
        forcar_atualizacao=forcar_atualizacao,
        alvo_frases=ALVO_FRASES_POR_HUMOR,
        janela_segundos=JANELA_RENOVACAO_SEGUNDOS,
    )

    gerou_agora = False
    if estado["deve_renovar"] and estado["faltam"] > 0:
        usadas_existentes = listar_frases_usadas_para_exclusao(
            personagem=perfil.id,
            forma=forma_limpa,
            humor=humor_alvo,
            limite=80,
        )
        usadas_set = {t.strip().lower() for t in usadas_existentes if t}

        ctx_reacao = dict(contexto_operacional or {})
        ctx_reacao["humor_alvo"] = humor_alvo
        ctx_reacao["foco_reacao_personagem"] = True
        ctx_reacao["evitar_frases"] = usadas_existentes[-40:]

        perfil_resumo = {
            "id": perfil.id,
            "nome": perfil.nome,
            "estilo": perfil.estilo,
            "forma": forma_limpa,
            "humor": humor_alvo,
            "categoria": categoria_evento,
            "quantidade": int(estado["faltam"]),
        }

        bruto = obter_frases_dinamicas(
            personagem=_montar_descricao_ia(
                perfil.id,
                categoria_evento,
                forma=forma_limpa,
                catalogo_resumo=catalogo_personagens,
                humor_alvo=humor_alvo,
            ),
            contexto_fiscal=ctx_reacao,
            forcar_atualizacao=True,
            forma=forma_limpa,
            perfil_resumo=perfil_resumo,
        )

        candidatas = normalizar_lista_frases(bruto.get("frases"), humor_padrao=humor_alvo)
        textos_novos: list[str] = []
        for item in candidatas:
            txt = str(item.get("texto") or "").strip()
            if txt and txt.lower() not in usadas_set:
                textos_novos.append(txt)
                usadas_set.add(txt.lower())

        inseridas = inserir_frases_no_pool(
            personagem=perfil.id,
            forma=forma_limpa,
            humor=humor_alvo,
            textos=textos_novos,
            marcar_ciclo_renovado=True,
            alvo_frases=ALVO_FRASES_POR_HUMOR,
            janela_segundos=JANELA_RENOVACAO_SEGUNDOS,
        )
        gerou_agora = inseridas > 0

    consumidas = consumir_frases_ineditas(
        personagem=perfil.id,
        forma=forma_limpa,
        humor=humor_alvo,
        quantidade=qtd_solicitada,
        permitir_reciclar_se_vazio=True,
    )

    frases_formatadas = [
        {"humor": normalizar_humor_frase(item.get("humor"), padrao=humor_alvo), "texto": item["texto"]}
        for item in consumidas
    ]

    pos_estado = avaliar_necessidade_renovacao(
        personagem=perfil.id,
        forma=forma_limpa,
        humor=humor_alvo,
        forcar_atualizacao=False,
        alvo_frases=ALVO_FRASES_POR_HUMOR,
        janela_segundos=JANELA_RENOVACAO_SEGUNDOS,
    )

    return montar_schema_frases(
        personagem=perfil.id,
        categoria_evento=categoria_evento,
        frases=frases_formatadas,
        cache_hit=not gerou_agora,
        expira_em_segundos=int(pos_estado.get("restante_janela_segundos") or 0),
        forma=forma_limpa,
        fallback=len(frases_formatadas) == 0,
    )