"""Repositório SQLite para pool de frases, ciclos (3 min / 30 frases) e humores do mascote."""

from __future__ import annotations

import json
import re
import time
import unicodedata
from typing import Any

from backend.utils.database.db import get_conexao_direct

ALVO_FRASES_POR_HUMOR = 30
JANELA_RENOVACAO_SEGUNDOS = 180  # 3 minutos

HUMORES_INICIAIS: tuple[tuple[str, str, str], ...] = (
    ("normal", "Normal", "Reação equilibrada e natural no dia a dia."),
    ("feliz", "Feliz", "Alegria, entusiasmo e positividade."),
    ("surpreso", "Surpreso", "Espanto, descoberta repentina ou reação de choque."),
    ("doidao", "Doidão", "Energia caótica, zoeira e reações exageradas."),
    ("digitando", "Digitando", "Foco rápido enquanto processa ou escreve algo."),
    ("morgado", "Morgado", "Cansaço, moleza ou falta de energia."),
    ("dormindo", "Dormindo", "Sonolência profunda, cochilo ou modo descanso."),
    ("susto", "Susto", "Assustado com algo inesperado na tela."),
    ("clicado", "Clicado", "Reação imediata ao ser clicado ou cutucado."),
    ("tonto", "Tonto", "Meio perdido, confuso ou girando."),
    ("zonzo", "Zonzo", "Atordoado, cabeça leve ou recuperando o foco."),
    ("animado", "Animado", "Empolgação alta e vontade de agir."),
    ("bravo", "Bravo", "Irritação leve, impaciência ou postura firme."),
    ("triste", "Triste", "Abatimento, melancolia ou empatia."),
    ("pensando", "Pensando", "Analisando, refletindo ou ponderando."),
)


def normalizar_chave_texto(texto: str) -> str:
    limpo = unicodedata.normalize("NFKD", str(texto or ""))
    sem_acentos = "".join(ch for ch in limpo if not unicodedata.combining(ch))
    return re.sub(r"\s+", " ", sem_acentos).strip().lower()


def _normalizar_forma(forma: str | None) -> str:
    valor = str(forma or "").strip().lower()
    return valor or "padrao"


def _normalizar_humor(humor: str | None) -> str:
    valor = str(humor or "").strip().lower()
    return valor or "feliz"


def garantir_humores_iniciais(extras: list[str] | None = None) -> None:
    """Garante os humores base e registra qualquer humor novo passado dinamicamente."""
    conexao = get_conexao_direct()
    try:
        cursor = conexao.cursor()
        for codigo, nome, descricao in HUMORES_INICIAIS:
            cursor.execute(
                """
                INSERT INTO mascote_humores (codigo, nome, descricao_prompt, ativo)
                VALUES (?, ?, ?, 1)
                ON CONFLICT(codigo) DO UPDATE SET
                    nome = CASE WHEN mascote_humores.nome = '' THEN excluded.nome ELSE mascote_humores.nome END,
                    descricao_prompt = CASE
                        WHEN mascote_humores.descricao_prompt = '' THEN excluded.descricao_prompt
                        ELSE mascote_humores.descricao_prompt
                    END,
                    atualizado_em = CURRENT_TIMESTAMP;
                """,
                (codigo, nome, descricao),
            )

        for codigo_raw in extras or []:
            codigo = _normalizar_humor(codigo_raw)
            if not codigo:
                continue
            cursor.execute(
                """
                INSERT INTO mascote_humores (codigo, nome, descricao_prompt, ativo)
                VALUES (?, ?, ?, 1)
                ON CONFLICT(codigo) DO NOTHING;
                """,
                (codigo, codigo.capitalize(), f"Reação de humor '{codigo}' do personagem."),
            )

        conexao.commit()
    finally:
        conexao.close()


def sincronizar_personagem_sql(
    slug: str,
    nome: str,
    estilo_prompt: str = "",
    humores: list[str] | None = None,
    tags: list[str] | None = None,
) -> None:
    """Mantém o personagem sincronizado na tabela mascote_personagens."""
    slug_limpo = str(slug or "").strip().lower()
    if not slug_limpo:
        return
    humores_json = json.dumps(list(humores or []), ensure_ascii=False)
    tags_json = json.dumps(list(tags or []), ensure_ascii=False)

    conexao = get_conexao_direct()
    try:
        cursor = conexao.cursor()
        cursor.execute(
            """
            INSERT INTO mascote_personagens (slug, nome, estilo_prompt, humores_json, tags_json, ativo)
            VALUES (?, ?, ?, ?, ?, 1)
            ON CONFLICT(slug) DO UPDATE SET
                nome = excluded.nome,
                estilo_prompt = excluded.estilo_prompt,
                humores_json = excluded.humores_json,
                tags_json = excluded.tags_json,
                atualizado_em = CURRENT_TIMESTAMP;
            """,
            (slug_limpo, nome or slug_limpo, estilo_prompt, humores_json, tags_json),
        )
        conexao.commit()
    finally:
        conexao.close()


def avaliar_necessidade_renovacao(
    personagem: str,
    forma: str,
    humor: str,
    *,
    forcar_atualizacao: bool = False,
    alvo_frases: int = ALVO_FRASES_POR_HUMOR,
    janela_segundos: int = JANELA_RENOVACAO_SEGUNDOS,
) -> dict[str, Any]:
    """Consulta estoque e ciclo (180s / 30 frases) e retorna quanto falta gerar."""
    p_id = str(personagem or "robo").strip().lower()
    f_id = _normalizar_forma(forma)
    h_id = _normalizar_humor(humor)
    garantir_humores_iniciais([h_id])

    agora_epoch = int(time.time())
    alvo = max(1, int(alvo_frases))
    janela = max(10, int(janela_segundos))

    conexao = get_conexao_direct()
    try:
        cursor = conexao.cursor()
        cursor.execute(
            """
            SELECT alvo_frases, janela_segundos, ultima_renovacao_epoch
            FROM mascote_humor_ciclos
            WHERE personagem = ? AND forma = ? AND humor = ?;
            """,
            (p_id, f_id, h_id),
        )
        ciclo_row = cursor.fetchone()
        if ciclo_row:
            alvo_db = int(ciclo_row[0] or alvo)
            janela_db = int(ciclo_row[1] or janela)
            ultima_epoch = int(ciclo_row[2] or 0)
        else:
            alvo_db = alvo
            janela_db = janela
            ultima_epoch = 0

        cursor.execute(
            """
            SELECT COUNT(*)
            FROM mascote_frases_pool
            WHERE personagem = ? AND forma = ? AND humor = ? AND status = 'disponivel';
            """,
            (p_id, f_id, h_id),
        )
        disponiveis = int(cursor.fetchone()[0] or 0)

        cursor.execute(
            """
            SELECT COUNT(*)
            FROM mascote_frases_pool
            WHERE personagem = ? AND forma = ? AND humor = ? AND status = 'usada';
            """,
            (p_id, f_id, h_id),
        )
        usadas_total = int(cursor.fetchone()[0] or 0)

        decorrido = max(0, agora_epoch - ultima_epoch) if ultima_epoch > 0 else janela_db
        janela_vencida = ultima_epoch == 0 or decorrido >= janela_db
        faltam_para_alvo = max(0, alvo_db - disponiveis)

        # Renova quando a janela de 3 min (180s) venceu e há menos de 30 disponíveis,
        # quando o estoque está zerado ou quando o usuário força atualização.
        deve_renovar = (
            faltam_para_alvo > 0
            and (forcar_atualizacao or janela_vencida or disponiveis == 0)
        )

        return {
            "personagem": p_id,
            "forma": f_id,
            "humor": h_id,
            "disponiveis": disponiveis,
            "usadas_total": usadas_total,
            "alvo_frases": alvo_db,
            "janela_segundos": janela_db,
            "faltam": faltam_para_alvo if deve_renovar else 0,
            "deve_renovar": deve_renovar,
            "ultima_renovacao_epoch": ultima_epoch,
            "restante_janela_segundos": 0 if janela_vencida else max(0, janela_db - decorrido),
        }
    finally:
        conexao.close()


def listar_frases_usadas_para_exclusao(
    personagem: str,
    forma: str,
    humor: str,
    limite: int = 80,
) -> list[str]:
    """Retorna textos já usados (e do pool atual) para evitar repetição na IA."""
    p_id = str(personagem or "robo").strip().lower()
    f_id = _normalizar_forma(forma)
    h_id = _normalizar_humor(humor)

    conexao = get_conexao_direct()
    try:
        cursor = conexao.cursor()
        cursor.execute(
            """
            SELECT texto
            FROM mascote_frases_pool
            WHERE personagem = ? AND forma = ? AND humor = ?
            ORDER BY CASE WHEN status = 'usada' THEN 0 ELSE 1 END, id DESC
            LIMIT ?;
            """,
            (p_id, f_id, h_id, max(1, int(limite))),
        )
        return [str(row[0]) for row in cursor.fetchall() if row and row[0]]
    finally:
        conexao.close()


def inserir_frases_no_pool(
    personagem: str,
    forma: str,
    humor: str,
    textos: list[str],
    *,
    marcar_ciclo_renovado: bool = True,
    alvo_frases: int = ALVO_FRASES_POR_HUMOR,
    janela_segundos: int = JANELA_RENOVACAO_SEGUNDOS,
) -> int:
    """Insere frases inéditas como 'disponivel' e atualiza o timestamp do ciclo."""
    p_id = str(personagem or "robo").strip().lower()
    f_id = _normalizar_forma(forma)
    h_id = _normalizar_humor(humor)
    garantir_humores_iniciais([h_id])

    agora_epoch = int(time.time())
    inseridas = 0

    conexao = get_conexao_direct()
    try:
        cursor = conexao.cursor()
        for texto_raw in textos:
            texto = " ".join(str(texto_raw or "").split()).strip()
            norm = normalizar_chave_texto(texto)
            if not texto or not norm:
                continue

            cursor.execute(
                """
                INSERT INTO mascote_frases_pool (
                    personagem, forma, humor, texto, texto_normalizado, status, vezes_exibida
                )
                VALUES (?, ?, ?, ?, ?, 'disponivel', 0)
                ON CONFLICT(personagem, forma, humor, texto_normalizado) DO NOTHING;
                """,
                (p_id, f_id, h_id, texto, norm),
            )
            if cursor.rowcount and cursor.rowcount > 0:
                inseridas += 1

        if marcar_ciclo_renovado:
            cursor.execute(
                """
                INSERT INTO mascote_humor_ciclos (
                    personagem, forma, humor, alvo_frases, janela_segundos,
                    ultima_renovacao_epoch, ultima_renovacao_em
                )
                VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
                ON CONFLICT(personagem, forma, humor) DO UPDATE SET
                    alvo_frases = excluded.alvo_frases,
                    janela_segundos = excluded.janela_segundos,
                    ultima_renovacao_epoch = excluded.ultima_renovacao_epoch,
                    ultima_renovacao_em = CURRENT_TIMESTAMP,
                    atualizado_em = CURRENT_TIMESTAMP;
                """,
                (p_id, f_id, h_id, int(alvo_frases), int(janela_segundos), agora_epoch),
            )

        conexao.commit()
        return inseridas
    finally:
        conexao.close()


def consumir_frases_ineditas(
    personagem: str,
    forma: str,
    humor: str,
    quantidade: int = 8,
    *,
    permitir_reciclar_se_vazio: bool = False,
) -> list[dict[str, Any]]:
    """Consome frases 'disponivel' marcando como 'usada' para não repetir."""
    p_id = str(personagem or "robo").strip().lower()
    f_id = _normalizar_forma(forma)
    h_id = _normalizar_humor(humor)
    qtd = max(1, min(ALVO_FRASES_POR_HUMOR, int(quantidade)))

    conexao = get_conexao_direct()
    try:
        cursor = conexao.cursor()
        cursor.execute(
            """
            SELECT id, texto, humor
            FROM mascote_frases_pool
            WHERE personagem = ? AND forma = ? AND humor = ? AND status = 'disponivel'
            ORDER BY id ASC
            LIMIT ?;
            """,
            (p_id, f_id, h_id, qtd),
        )
        rows = cursor.fetchall()

        # Se esgotou todas as frases disponíveis e há fallback autorizado, recicla as mais antigas
        if not rows and permitir_reciclar_se_vazio:
            cursor.execute(
                """
                SELECT id, texto, humor
                FROM mascote_frases_pool
                WHERE personagem = ? AND forma = ? AND humor = ? AND status = 'usada'
                ORDER BY COALESCE(exibida_em, criado_em) ASC, id ASC
                LIMIT ?;
                """,
                (p_id, f_id, h_id, qtd),
            )
            rows = cursor.fetchall()

        ids = [int(r[0]) for r in rows]
        if ids:
            placeholders = ",".join("?" for _ in ids)
            cursor.execute(
                f"""
                UPDATE mascote_frases_pool
                SET status = 'usada',
                    vezes_exibida = vezes_exibida + 1,
                    exibida_em = CURRENT_TIMESTAMP,
                    atualizado_em = CURRENT_TIMESTAMP
                WHERE id IN ({placeholders});
                """,
                ids,
            )

        conexao.commit()
        return [
            {
                "id": int(r[0]),
                "texto": str(r[1]),
                "humor": str(r[2] or h_id),
            }
            for r in rows
        ]
    finally:
        conexao.close()


def registrar_frase_exibida_direta(
    personagem: str,
    forma: str,
    humor: str,
    texto: str,
) -> None:
    """Registra uma fala exibida diretamente no histórico 'usada' para evitar repetição."""
    p_id = str(personagem or "robo").strip().lower()
    f_id = _normalizar_forma(forma)
    h_id = _normalizar_humor(humor)
    texto_limpo = " ".join(str(texto or "").split()).strip()
    norm = normalizar_chave_texto(texto_limpo)
    if not texto_limpo or not norm:
        return

    garantir_humores_iniciais([h_id])
    conexao = get_conexao_direct()
    try:
        cursor = conexao.cursor()
        cursor.execute(
            """
            INSERT INTO mascote_frases_pool (
                personagem, forma, humor, texto, texto_normalizado,
                status, vezes_exibida, exibida_em
            )
            VALUES (?, ?, ?, ?, ?, 'usada', 1, CURRENT_TIMESTAMP)
            ON CONFLICT(personagem, forma, humor, texto_normalizado) DO UPDATE SET
                status = 'usada',
                vezes_exibida = mascote_frases_pool.vezes_exibida + 1,
                exibida_em = CURRENT_TIMESTAMP,
                atualizado_em = CURRENT_TIMESTAMP;
            """,
            (p_id, f_id, h_id, texto_limpo, norm),
        )
        conexao.commit()
    finally:
        conexao.close()