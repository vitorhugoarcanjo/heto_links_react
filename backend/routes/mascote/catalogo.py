# backend/routes/mascote/catalogo.py
from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any

HUMORES_OFICIAIS: tuple[str, ...] = (
    "doidao",
    "digitando",
    "morgado",
    "dormindo",
    "susto",
    "clicado",
    "tonto",
    "zonzo",
    "feliz",
    "animado",
    "bravo",
    "triste",
    "surpreso",
    "pensando",
)

HUMORES_NORMALIZADOS_SET: frozenset[str] = frozenset((*HUMORES_OFICIAIS, "normal"))

CATEGORIAS_EVENTO_OFICIAIS: tuple[str, ...] = (
    "suporte",
    "alerta_fiscal",
    "clima",
    "sistema",
    "social",
)

CATEGORIAS_EVENTO_SET: frozenset[str] = frozenset(CATEGORIAS_EVENTO_OFICIAIS)


@dataclass(frozen=True)
class PerfilPersonagem:
    id: str
    nome: str
    estilo: str
    humores_preferidos: tuple[str, ...]
    tags: tuple[str, ...] = field(default_factory=tuple)
    dono_ou_grupo: str = "HETOSOFT"


CATALOGO_PERSONAGENS: dict[str, PerfilPersonagem] = {
    "robo": PerfilPersonagem(
        id="robo",
        nome="HetoBot",
        estilo="Robô técnico e objetivo do suporte HETOSOFT; direto ao ponto em NF-e, NFC-e, NFS-e, SPED e Firebird.",
        humores_preferidos=("digitando", "pensando", "surpreso", "feliz", "doidao"),
        tags=("suporte", "fiscal", "telemetria"),
    ),
    "gato": PerfilPersonagem(
        id="gato",
        nome="Cafézinho",
        estilo="Gato de plantão calmo, observador e leve; comenta com tranquilidade e humor sutil.",
        humores_preferidos=("digitando", "morgado", "dormindo", "feliz", "pensando"),
        tags=("plantao", "clima", "calmo"),
    ),
    "dev": PerfilPersonagem(
        id="dev",
        nome="Zé do Firebird",
        estilo="Analista raiz focado em Firebird, SQL, XML, validação e estabilidade sem enrolação.",
        humores_preferidos=("digitando", "pensando", "bravo", "animado", "doidao"),
        tags=("firebird", "sped", "codigo"),
    ),
    "goku": PerfilPersonagem(
        id="goku",
        nome="Goku",
        estilo="Guerreiro Saiyajin animado e otimista; encara bloqueios fiscais como treino para superar limites.",
        humores_preferidos=("animado", "doidao", "feliz", "pensando", "surpreso"),
        tags=("acao", "energia", "superacao"),
    ),
    "boo": PerfilPersonagem(
        id="boo",
        nome="Majin Boo",
        estilo="Brincalhão, imprevisível e guloso; reage com graça, energia e surpresa.",
        humores_preferidos=("animado", "feliz", "doidao", "surpreso", "pensando"),
        tags=("zoeira", "surpresa", "leve"),
    ),
    "freeza": PerfilPersonagem(
        id="freeza",
        nome="Freeza",
        estilo="Imperador exigente, irônico e dramático; cobra precisão máxima nos processos.",
        humores_preferidos=("pensando", "bravo", "animado", "doidao", "surpreso"),
        tags=("exigente", "precisao", "drama"),
    ),
    "faustao": PerfilPersonagem(
        id="faustao",
        nome="Faustão",
        estilo="Apresentador elétrico no 'ao vivo'; usa bordões leves como 'Ô loco meu' e 'churrasqueira'.",
        humores_preferidos=("animado", "surpreso", "doidao", "feliz", "pensando"),
        tags=("ao-vivo", "bordoes", "animacao"),
    ),
    "fudencio": PerfilPersonagem(
        id="fudencio",
        nome="Fudêncio",
        estilo="Sarcástico e ranzinza ('mimimi'), resmunga da correria mas manda o recado.",
        humores_preferidos=("bravo", "triste", "pensando", "doidao", "morgado"),
        tags=("sarcasmo", "correria", "zoeira"),
    ),
    "manteiga": PerfilPersonagem(
        id="manteiga",
        nome="Manteiguinha",
        estilo="Estilo 'chega na manteiga derrete'; leve, escorregadio e avesso a esquentar a cabeça.",
        humores_preferidos=("feliz", "digitando", "zonzo", "surpreso", "pensando"),
        tags=("leve", "calor", "descontração"),
    ),
    "sanguinius": PerfilPersonagem(
        id="sanguinius",
        nome="Sanguinius",
        estilo="Nobre, solene e protetor; mantém compostura e precisão na linha de frente.",
        humores_preferidos=("pensando", "animado", "feliz", "bravo", "surpreso"),
        tags=("honra", "nobreza", "lideranca"),
    ),
}


def registrar_personagem_dinamico(perfil: PerfilPersonagem) -> None:
    """Permite cadastrar novos personagens em runtime (ex.: bonecos personalizados de amigos)."""
    chave = perfil.id.strip().lower()
    if chave:
        CATALOGO_PERSONAGENS[chave] = perfil


def resolver_perfil_personagem(personagem_id: str) -> PerfilPersonagem:
    chave = (personagem_id or "robo").strip().lower()
    existente = CATALOGO_PERSONAGENS.get(chave)
    if existente:
        return existente

    nome_legivel = chave.replace("_", " ").replace("-", " ").title() or "Mascote"
    return PerfilPersonagem(
        id=chave,
        nome=nome_legivel,
        estilo=(
            f"Personagem '{nome_legivel}' personalizado para a plataforma multi-módulo HETOSOFT; "
            "mantenha identidade marcante, falas curtas e tom natural em qualquer contexto."
        ),
        humores_preferidos=("digitando", "feliz", "pensando", "surpreso", "animado"),
        tags=("personalizado", "comunidade"),
    )


def resolver_perfil_com_catalogo(
    personagem_id: str,
    catalogo_resumo: list[dict[str, Any]] | None = None,
) -> PerfilPersonagem:
    chave = (personagem_id or "robo").strip().lower()
    existente = CATALOGO_PERSONAGENS.get(chave)
    if existente:
        return existente

    if isinstance(catalogo_resumo, list):
        for item in catalogo_resumo:
            if not isinstance(item, dict):
                continue
            item_id = str(item.get("id") or "").strip().lower()
            if item_id != chave:
                continue
            nome = str(item.get("nome") or chave).strip() or chave.title()
            estilo = str(item.get("estilo") or "").strip()
            tags_raw = item.get("tags") or []
            tags = tuple(str(t).strip() for t in tags_raw if str(t).strip()) if isinstance(tags_raw, list) else ()
            humores_raw = item.get("humores_preferidos") or []
            humores = (
                tuple(str(h).strip().lower() for h in humores_raw if str(h).strip())
                if isinstance(humores_raw, list) and humores_raw
                else ("digitando", "feliz", "pensando", "surpreso", "animado")
            )
            return PerfilPersonagem(
                id=chave,
                nome=nome,
                estilo=estilo
                or f"Personagem '{nome}' do catálogo HETOSOFT; falas curtas, expressivas e fiéis à identidade.",
                humores_preferidos=humores,
                tags=tags or ("catalogo-front",),
            )

    return resolver_perfil_personagem(chave)


def serializar_catalogo_resumo() -> list[dict[str, Any]]:
    return [
        {
            "id": p.id,
            "nome": p.nome,
            "estilo": p.estilo,
            "humores_preferidos": list(p.humores_preferidos),
            "tags": list(p.tags),
        }
        for p in CATALOGO_PERSONAGENS.values()
    ]