"""
sped_validator.py
=================
Varredura completa (100% das linhas) de um arquivo SPED Fiscal (EFD ICMS/IPI)
em Python puro, ANTES de chamar a IA.

Fluxo de uso:

    from sped_validator import (
        SpedValidator, ConfigValidacao, montar_payload_ia,
        gerar_txt_corrigido, cruzar_com_banco, ColunasBanco,
    )

    texto = open("sped.txt", "rb").read().decode("latin-1")   # preserva os bytes 1:1
    rel = SpedValidator(texto, ConfigValidacao()).validar()

    # 1) (opcional) cruzar com o Firebird: passe listas de dicts já carregadas
    rel.issues += cruzar_com_banco(rel, movimentos, movimentos_itens, ColunasBanco())

    # 2) enviar para a IA apenas o resumo + exemplos por regra
    payload = montar_payload_ia(rel)

    # 3) depois de revisar, gerar o .txt corrigido (somente correções determinísticas)
    novo_txt, log = gerar_txt_corrigido(texto, rel.issues)
    open("sped_corrigido.txt", "wb").write(novo_txt.encode("latin-1"))

IMPORTANTE
- A tabela CAMPOS_ESPERADOS (qtd. de campos por registro) segue o leiaute mais
  comum do Guia Prático. Ela varia por versão (COD_VER do 0000). Confira com o
  leiaute do período que você gera e ajuste via ConfigValidacao.layout_campos.
- Tolerâncias de centavos são configuráveis em ConfigValidacao.
"""
from __future__ import annotations

import json
import re
import sys
from collections import Counter, defaultdict
from dataclasses import dataclass, field
from datetime import date, timedelta
from decimal import Decimal, InvalidOperation, ROUND_HALF_UP
from typing import Any, Dict, List, Optional, Tuple

ZERO = Decimal("0")
ERRO = "ERRO"
ADVERTENCIA = "ADVERTENCIA"

ORIGEM_TXT = "TXT"            # ajuste na geração/formatação do arquivo
ORIGEM_SISTEMA = "SISTEMA"    # corrigir na origem (Firebird / sistema) e regerar
ORIGEM_MANUAL = "MANUAL"      # precisa de análise humana

BLOCOS_ORDEM = ["0", "B", "C", "D", "E", "G", "H", "K", "1", "9"]

# Quantidade de campos (contando o REG) por registro. Ajuste ao leiaute do período.
CAMPOS_ESPERADOS: Dict[str, int] = {
    "0000": 15, "0001": 2, "0005": 10, "0100": 14, "0150": 13, "0190": 3,
    "0200": 13, "0400": 3, "0450": 3, "0990": 2,
    "C001": 2, "C100": 29, "C170": 38, "C190": 12, "C990": 2,
    "D001": 2, "D100": 25, "D190": 9, "D990": 2,
    "E001": 2, "E100": 3, "E110": 15, "E990": 2,
    "G001": 2, "G990": 2,
    "H001": 2, "H005": 4, "H010": 11, "H990": 2,
    "1001": 2, "1990": 2,
    "9001": 2, "9900": 3, "9990": 2, "9999": 2,
}

# índices (0 = REG) de campos numéricos / de data por registro
CAMPOS_NUMERICOS: Dict[str, List[int]] = {
    "C100": [11, 13, 14, 15, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28],
    "C170": [4, 6, 7, 12, 13, 14, 15, 16, 17],
    "C190": [3, 4, 5, 6, 7, 8, 9, 10],
    "D100": [14, 15, 17, 18, 19, 20],
    "D190": [3, 4, 5, 6, 7],
    "H005": [2],
    "H010": [3, 4, 5],
    "E110": list(range(1, 15)),
    "E111": [3],
}
CAMPOS_DATA: Dict[str, List[int]] = {
    "0000": [3, 4], "C100": [9, 10], "D100": [10, 11], "H005": [1], "E100": [1, 2],
}

COD_SIT_REGULAR = {"00", "01", "06", "07", "08"}
COD_SIT_EXTEMP = {"01", "03", "07"}
COD_SIT_CANCEL_DENEG = {"02", "03", "04"}
COD_SIT_INUTIL = {"05"}
MODELOS_COM_CHAVE = {"55", "65", "57", "58", "67"}

CST_ICMS_VALIDOS = {"00", "10", "20", "30", "40", "41", "50", "51", "60", "70", "90"}
CSOSN_VALIDOS = {"101", "102", "103", "201", "202", "203", "300", "400", "500", "900"}
TIPOS_ITEM_NCM_OBRIG = {"00", "01", "02", "03", "04", "05", "06", "10"}

PAI_E = {
    "E110": "E100", "E111": "E110", "E112": "E111", "E113": "E111",
    "E115": "E110", "E116": "E110",
    "E210": "E200", "E220": "E210", "E230": "E220", "E240": "E220", "E250": "E210",
    "E510": "E500", "E520": "E500", "E530": "E520",
}
RAIZES_E = {"E100", "E200", "E500"}

RE_NUM = re.compile(r"^-?\d+(,\d+)?$")
RE_CTRL = re.compile(r"[\x00-\x08\x0b-\x1f\x7f]")


# --------------------------------------------------------------------------- #
# Utilitários
# --------------------------------------------------------------------------- #
def dec(valor: Optional[str]) -> Decimal:
    if valor is None or valor == "":
        return ZERO
    try:
        return Decimal(valor.replace(",", "."))
    except InvalidOperation:
        return ZERO


def r2(valor: Decimal) -> Decimal:
    return valor.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def parse_data(s: str) -> Optional[date]:
    if len(s) != 8 or not s.isdigit():
        return None
    try:
        return date(int(s[4:]), int(s[2:4]), int(s[:2]))
    except ValueError:
        return None


def so_digitos(s: str) -> bool:
    return s.isdigit()


def cnpj_valido(s: str) -> bool:
    if len(s) != 14 or not s.isdigit() or len(set(s)) == 1:
        return False
    pesos1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
    pesos2 = [6] + pesos1
    nums = [int(c) for c in s]
    for n, pesos in ((12, pesos1), (13, pesos2)):
        r = sum(a * b for a, b in zip(nums[:n], pesos)) % 11
        dv = 0 if r < 2 else 11 - r
        if nums[n] != dv:
            return False
    return True


def cpf_valido(s: str) -> bool:
    if len(s) != 11 or not s.isdigit() or len(set(s)) == 1:
        return False
    nums = [int(c) for c in s]
    for n in (9, 10):
        r = sum(a * b for a, b in zip(nums[:n], range(n + 1, 1, -1))) % 11
        dv = 0 if r < 2 else 11 - r
        if nums[n] != dv:
            return False
    return True


def chave_dv_valido(chave: str) -> bool:
    if len(chave) != 44 or not chave.isdigit():
        return False
    soma, peso = 0, 2
    for c in reversed(chave[:43]):
        soma += int(c) * peso
        peso = 2 if peso == 9 else peso + 1
    r = soma % 11
    dv = 0 if r in (0, 1) else 11 - r
    return int(chave[43]) == dv


def ultimo_dia_mes(d: date) -> date:
    prox = date(d.year + (d.month == 12), (d.month % 12) + 1, 1)
    return prox - timedelta(days=1)


def get(campos: List[str], i: int) -> str:
    return campos[i] if i < len(campos) else ""


# --------------------------------------------------------------------------- #
# Modelos
# --------------------------------------------------------------------------- #
@dataclass
class ConfigValidacao:
    tol_calculo: Decimal = Decimal("0.02")      # BC x ALIQ = VL
    tol_total: Decimal = Decimal("0.05")        # somatórios de itens/analíticos
    max_linha_chars: int = 400
    validar_dv_chave: bool = True
    layout_campos: Dict[str, int] = field(default_factory=dict)  # sobrescreve CAMPOS_ESPERADOS


@dataclass
class Correcao:
    """Correção determinística: troca UM campo de UMA linha, sem mudar a estrutura."""
    numero_linha: int
    campo_idx: int           # índice dentro de campos (0 = REG)
    valor_antigo: str
    valor_novo: str


@dataclass
class Issue:
    numero_linha: int
    registro: str
    severidade: str
    codigo_regra: str
    mensagem: str
    linha_original: str = ""
    campo: str = ""
    origem: str = ORIGEM_SISTEMA
    sugestao: str = ""
    correcao: Optional[Correcao] = None

    def to_dict(self) -> Dict[str, Any]:
        return {
            "numero_linha": self.numero_linha,
            "registro": self.registro,
            "severidade": self.severidade,
            "codigo_regra": self.codigo_regra,
            "mensagem": self.mensagem,
            "campo": self.campo,
            "origem": self.origem,
            "sugestao": self.sugestao,
            "linha_original": self.linha_original,
            "correcao_automatica": self.correcao is not None,
        }


@dataclass
class Linha:
    num: int
    raw: str
    campos: List[str]
    reg: str
    bloco: str
    valida: bool = True


@dataclass
class RelatorioSped:
    total_linhas: int
    resumo_blocos: Dict[str, Dict[str, Any]]
    issues: List[Issue]
    cabecalho: Dict[str, Any]
    documentos: List[Dict[str, Any]]  # usado no cruzamento com o banco

    def contagem_por_severidade(self) -> Dict[str, int]:
        c = Counter(i.severidade for i in self.issues)
        return {ERRO: c.get(ERRO, 0), ADVERTENCIA: c.get(ADVERTENCIA, 0)}

    def to_dict(self) -> Dict[str, Any]:
        return {
            "total_linhas": self.total_linhas,
            "cabecalho": self.cabecalho,
            "totais": self.contagem_por_severidade(),
            "resumo_blocos": self.resumo_blocos,
            "inconsistencias": [i.to_dict() for i in self.issues],
        }


# --------------------------------------------------------------------------- #
# Validador
# --------------------------------------------------------------------------- #
class SpedValidator:
    def __init__(self, texto: str, config: Optional[ConfigValidacao] = None):
        self.cfg = config or ConfigValidacao()
        self.texto = texto
        self.layout = {**CAMPOS_ESPERADOS, **self.cfg.layout_campos}
        self.linhas: List[Linha] = []
        self.issues: List[Issue] = []
        self.documentos: List[Dict[str, Any]] = []

        # cadastros
        self.cad_part: Dict[str, int] = {}
        self.cad_unid: Dict[str, int] = {}
        self.cad_item: Dict[str, int] = {}
        self.cad_nat: Dict[str, int] = {}

        # cabeçalho (0000)
        self.dt_ini: Optional[date] = None
        self.dt_fin: Optional[date] = None
        self.cnpj_0000 = ""
        self.perfil = ""
        self.uf_0000 = ""

        # acumuladores
        self.debitos_docs = ZERO
        self.chaves_vistas: Dict[str, int] = {}
        self.docs_vistos: Dict[Tuple, int] = {}

    # ------------------------------------------------------------------ util
    def _add(self, linha: Linha, codigo: str, sev: str, msg: str, campo: str = "",
             origem: str = ORIGEM_SISTEMA, sugestao: str = "",
             correcao: Optional[Correcao] = None) -> None:
        self.issues.append(Issue(
            numero_linha=linha.num, registro=linha.reg, severidade=sev,
            codigo_regra=codigo, mensagem=msg,
            linha_original=linha.raw[: self.cfg.max_linha_chars],
            campo=campo, origem=origem, sugestao=sugestao, correcao=correcao,
        ))

    # ------------------------------------------------------------- execução
    def validar(self) -> RelatorioSped:
        self._parse()
        self._indexar_cadastros()
        self._validar_ordem_blocos()
        self._validar_bloco0()
        self._validar_blocos_c_d()
        self._validar_bloco_e()
        self._validar_bloco_h()
        self._validar_bloco9()
        self.issues.sort(key=lambda i: (i.numero_linha, i.codigo_regra))
        return RelatorioSped(
            total_linhas=len(self.linhas),
            resumo_blocos=self._resumo_blocos(),
            issues=self.issues,
            cabecalho={
                "dt_ini": self.dt_ini.strftime("%d%m%Y") if self.dt_ini else "",
                "dt_fin": self.dt_fin.strftime("%d%m%Y") if self.dt_fin else "",
                "cnpj": self.cnpj_0000, "perfil": self.perfil, "uf": self.uf_0000,
            },
            documentos=self.documentos,
        )

    # ---------------------------------------------------------------- parse
    def _parse(self) -> None:
        texto = self.texto
        if texto.startswith("\ufeff") or texto.startswith("ï»¿"):
            self._issue_arquivo("EST-001", "Arquivo com BOM/UTF-8. O PVA espera ISO-8859-1/CP1252.",
                                ORIGEM_TXT)
        brutas = texto.split("\n")
        if brutas and brutas[-1] == "":
            brutas.pop()

        # heurística de UTF-8 (bytes lidos como latin-1 viram "Ã" + símbolo)
        if re.search(r"Ã[\x80-\xbf]", texto):
            self._issue_arquivo("EST-002", "Possível arquivo em UTF-8 (sequências 'Ã?' encontradas). "
                                "Gere em ISO-8859-1/CP1252.", ORIGEM_TXT)

        for n, bruta in enumerate(brutas, start=1):
            raw = bruta[:-1] if bruta.endswith("\r") else bruta
            linha = Linha(num=n, raw=raw, campos=[], reg="", bloco="")
            if raw.strip() == "":
                linha.valida = False
                self._add(linha, "EST-003", ERRO, "Linha em branco no arquivo.",
                          origem=ORIGEM_TXT, sugestao="Remover a linha em branco.")
                self.linhas.append(linha)
                continue
            if "\r" in raw:
                self._add(linha, "EST-004", ERRO, "Quebra de linha (CR) embutida na linha.",
                          origem=ORIGEM_TXT)
            if RE_CTRL.search(raw):
                self._add(linha, "EST-005", ERRO, "Caractere de controle inválido na linha.",
                          origem=ORIGEM_TXT)
            if re.search(r"[\x80-\x9f]", raw):
                self._add(linha, "EST-006", ADVERTENCIA,
                          "Caractere fora do ISO-8859-1 puro (faixa CP1252). Pode ser rejeitado.",
                          origem=ORIGEM_TXT)
            if not (raw.startswith("|") and raw.endswith("|")) or len(raw) < 3:
                linha.valida = False
                self._add(linha, "EST-007", ERRO, "Linha não inicia e/ou não termina com '|'.",
                          origem=ORIGEM_TXT)
                self.linhas.append(linha)
                continue

            campos = raw.split("|")[1:-1]
            linha.campos = campos
            linha.reg = campos[0]
            linha.bloco = linha.reg[:1]
            if not re.fullmatch(r"[0-9A-Z]\d{3}", linha.reg):
                linha.valida = False
                self._add(linha, "EST-008", ERRO, f"Código de registro inválido: '{linha.reg}'.",
                          origem=ORIGEM_TXT)
                self.linhas.append(linha)
                continue
            self.linhas.append(linha)
            self._validar_formato_campos(linha)

    def _issue_arquivo(self, codigo: str, msg: str, origem: str) -> None:
        l = Linha(num=0, raw="", campos=[], reg="", bloco="")
        self._add(l, codigo, ERRO, msg, origem=origem)

    def _validar_formato_campos(self, l: Linha) -> None:
        esperado = self.layout.get(l.reg)
        if esperado is not None and len(l.campos) != esperado:
            self._add(l, "EST-010", ERRO,
                      f"Quantidade de campos {len(l.campos)} difere do leiaute ({esperado}).",
                      origem=ORIGEM_TXT,
                      sugestao="Conferir o leiaute do período e o gerador do registro.")
        for i, v in enumerate(l.campos):
            if i == 0:
                continue
            if v != v.strip() or "  " in v:
                corr = Correcao(l.num, i, v, " ".join(v.split()))
                self._add(l, "EST-011", ADVERTENCIA,
                          f"Campo {i} com espaços sobrando/duplicados.",
                          campo=str(i), origem=ORIGEM_TXT, correcao=corr,
                          sugestao="Remover espaços extras.")
        for i in CAMPOS_NUMERICOS.get(l.reg, []):
            v = get(l.campos, i)
            if v and not RE_NUM.match(v):
                self._add(l, "EST-012", ERRO,
                          f"Campo {i} com formato numérico inválido: '{v}' (use vírgula decimal, sem milhar).",
                          campo=str(i), origem=ORIGEM_TXT)
        for i in CAMPOS_DATA.get(l.reg, []):
            v = get(l.campos, i)
            if v and parse_data(v) is None:
                self._add(l, "EST-013", ERRO, f"Campo {i} com data inválida: '{v}' (esperado ddmmaaaa).",
                          campo=str(i), origem=ORIGEM_TXT)

    # ----------------------------------------------------------- cadastros
    def _indexar_cadastros(self) -> None:
        for l in self.linhas:
            if not l.valida:
                continue
            if l.reg == "0150":
                self._cadastrar(self.cad_part, get(l.campos, 1), l, "CAD-001", "COD_PART")
            elif l.reg == "0190":
                self._cadastrar(self.cad_unid, get(l.campos, 1), l, "CAD-002", "UNID")
            elif l.reg == "0200":
                self._cadastrar(self.cad_item, get(l.campos, 1), l, "CAD-003", "COD_ITEM")
            elif l.reg == "0400":
                self._cadastrar(self.cad_nat, get(l.campos, 1), l, "CAD-004", "COD_NAT")

    def _cadastrar(self, destino: Dict[str, int], chave: str, l: Linha, codigo: str, nome: str) -> None:
        if not chave:
            self._add(l, codigo, ERRO, f"{nome} vazio no cadastro.", campo="1", origem=ORIGEM_SISTEMA)
            return
        if chave in destino:
            self._add(l, codigo, ERRO,
                      f"{nome} '{chave}' duplicado (primeira ocorrência na linha {destino[chave]}).",
                      campo="1", origem=ORIGEM_SISTEMA,
                      sugestao="Remover a duplicidade na geração do cadastro.")
        else:
            destino[chave] = l.num

    # --------------------------------------------------------------- blocos
    def _validar_ordem_blocos(self) -> None:
        validas = [l for l in self.linhas if l.valida]
        if not validas:
            return
        if validas[0].reg != "0000":
            self._add(validas[0], "BLC-001", ERRO, "Primeiro registro do arquivo deve ser o 0000.",
                      origem=ORIGEM_TXT)
        if validas[-1].reg != "9999":
            self._add(validas[-1], "BLC-002", ERRO, "Último registro do arquivo deve ser o 9999.",
                      origem=ORIGEM_TXT)
        if sum(1 for l in validas if l.reg == "0000") > 1:
            for l in [x for x in validas if x.reg == "0000"][1:]:
                self._add(l, "BLC-003", ERRO, "Registro 0000 duplicado.", origem=ORIGEM_TXT)

        ultimo_idx = -1
        blocos: Dict[str, List[Linha]] = defaultdict(list)
        for l in validas:
            if l.bloco not in BLOCOS_ORDEM:
                self._add(l, "BLC-004", ERRO, f"Bloco '{l.bloco}' inexistente no leiaute.", origem=ORIGEM_TXT)
                continue
            idx = BLOCOS_ORDEM.index(l.bloco)
            if idx < ultimo_idx:
                self._add(l, "BLC-005", ERRO, f"Registro do bloco {l.bloco} fora da ordem dos blocos.",
                          origem=ORIGEM_TXT)
            ultimo_idx = max(ultimo_idx, idx)
            blocos[l.bloco].append(l)

        for b, lista in blocos.items():
            if b == "0":
                # o bloco 0 começa com 0000 (abertura do arquivo) seguido de 0001
                if len(lista) < 2 or lista[1].reg != "0001":
                    self._add(lista[0], "BLC-006", ERRO, "Bloco 0 deve ter 0000 seguido de 0001.",
                              origem=ORIGEM_TXT)
            elif lista[0].reg != f"{b}001":
                self._add(lista[0], "BLC-006", ERRO, f"Bloco {b} deve iniciar com {b}001.", origem=ORIGEM_TXT)
            fim_esperado = "9999" if b == "9" else f"{b}990"
            if lista[-1].reg != fim_esperado:
                self._add(lista[-1], "BLC-007", ERRO, f"Bloco {b} deve terminar com {fim_esperado}.",
                          origem=ORIGEM_TXT)
            ab = next((x for x in lista if x.reg == f"{b}001"), None)
            if ab and get(ab.campos, 1) not in ("0", "1"):
                self._add(ab, "BLC-008", ERRO, f"IND_MOV inválido em {b}001 (esperado 0 ou 1).",
                          campo="1", origem=ORIGEM_TXT)
            if ab and b != "0" and get(ab.campos, 1) == "1" and len(lista) > 2:
                self._add(ab, "BLC-009", ERRO,
                          f"{b}001 indica bloco sem dados (1), mas há {len(lista) - 2} registro(s) de dados.",
                          campo="1", origem=ORIGEM_SISTEMA)
            if ab and b not in ("0", "9") and get(ab.campos, 1) == "0" and len(lista) == 2:
                self._add(ab, "BLC-010", ADVERTENCIA,
                          f"{b}001 indica bloco com dados (0), mas só existem {b}001 e {b}990.",
                          campo="1", origem=ORIGEM_SISTEMA)
            fim = lista[-1]
            if fim.reg == f"{b}990":
                real = len(lista)
                informado = get(fim.campos, 1)
                if informado != str(real):
                    corr = Correcao(fim.num, 1, informado, str(real))
                    self._add(fim, "BLC-011", ERRO,
                              f"{b}990 informa {informado} linhas, mas o bloco tem {real}.",
                              campo="1", origem=ORIGEM_TXT, correcao=corr)

    # --------------------------------------------------------------- bloco 0
    def _validar_bloco0(self) -> None:
        for l in self.linhas:
            if not l.valida or l.bloco != "0":
                continue
            c = l.campos
            if l.reg == "0000":
                self._v_0000(l)
            elif l.reg == "0150":
                self._v_0150(l)
            elif l.reg == "0200":
                self._v_0200(l)
            elif l.reg == "0190":
                if not get(c, 2):
                    self._add(l, "CAD-020", ERRO, "Descrição da unidade (0190) vazia.", campo="2")
            elif l.reg == "0400":
                if not get(c, 2):
                    self._add(l, "CAD-021", ERRO, "Descrição da natureza (0400) vazia.", campo="2")

    def _v_0000(self, l: Linha) -> None:
        c = l.campos
        self.dt_ini, self.dt_fin = parse_data(get(c, 3)), parse_data(get(c, 4))
        self.cnpj_0000, self.perfil, self.uf_0000 = get(c, 6), get(c, 13), get(c, 8)
        if self.dt_ini and self.dt_fin:
            if self.dt_ini.day != 1:
                self._add(l, "B0-001", ERRO, "DT_INI deve ser o primeiro dia do mês.", campo="3")
            if self.dt_fin != ultimo_dia_mes(self.dt_ini):
                self._add(l, "B0-002", ERRO, "DT_FIN deve ser o último dia do mesmo mês de DT_INI.", campo="4")
        if not cnpj_valido(self.cnpj_0000):
            if get(c, 7) and cpf_valido(get(c, 7)):
                pass
            else:
                self._add(l, "B0-003", ERRO, f"CNPJ/CPF do contribuinte inválido: '{self.cnpj_0000}'.", campo="6")
        if self.perfil not in ("A", "B", "C"):
            self._add(l, "B0-004", ERRO, "IND_PERFIL inválido (esperado A, B ou C).", campo="13", origem=ORIGEM_TXT)
        if get(c, 14) not in ("0", "1"):
            self._add(l, "B0-005", ERRO, "IND_ATIV inválido (esperado 0 ou 1).", campo="14", origem=ORIGEM_TXT)
        if get(c, 2) not in ("0", "1"):
            self._add(l, "B0-006", ERRO, "COD_FIN inválido (esperado 0 ou 1).", campo="2", origem=ORIGEM_TXT)
        if not re.fullmatch(r"\d{3}", get(c, 1)):
            self._add(l, "B0-007", ERRO, "COD_VER (versão do leiaute) inválido.", campo="1", origem=ORIGEM_TXT)
        if not re.fullmatch(r"[A-Z]{2}", get(c, 8)):
            self._add(l, "B0-008", ERRO, "UF inválida no 0000.", campo="8")
        if get(c, 10) and not re.fullmatch(r"\d{7}", get(c, 10)):
            self._add(l, "B0-009", ERRO, "COD_MUN do 0000 deve ter 7 dígitos.", campo="10")

    def _v_0150(self, l: Linha) -> None:
        c = l.campos
        cnpj, cpf = get(c, 4), get(c, 5)
        if cnpj and cpf:
            self._add(l, "CAD-010", ERRO, "Participante com CNPJ e CPF preenchidos ao mesmo tempo.")
        elif cnpj and not cnpj_valido(cnpj):
            self._add(l, "CAD-011", ERRO, f"CNPJ do participante inválido: '{cnpj}'.", campo="4")
        elif cpf and not cpf_valido(cpf):
            self._add(l, "CAD-012", ERRO, f"CPF do participante inválido: '{cpf}'.", campo="5")
        elif not cnpj and not cpf and get(c, 3) == "1058":
            self._add(l, "CAD-013", ERRO, "Participante nacional sem CNPJ/CPF.")
        if get(c, 3) == "1058" and not re.fullmatch(r"\d{7}", get(c, 7)):
            self._add(l, "CAD-014", ERRO, "COD_MUN do participante deve ter 7 dígitos.", campo="7")
        if not get(c, 2):
            self._add(l, "CAD-015", ERRO, "Nome do participante vazio.", campo="2")

    def _v_0200(self, l: Linha) -> None:
        c = l.campos
        tipo, ncm, cest, unid = get(c, 6), get(c, 7), get(c, 12), get(c, 5)
        if tipo not in {"00", "01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "99"}:
            self._add(l, "CAD-030", ERRO, f"TIPO_ITEM inválido: '{tipo}'.", campo="6")
        if tipo in TIPOS_ITEM_NCM_OBRIG and not ncm:
            self._add(l, "CAD-031", ERRO, f"NCM obrigatório para TIPO_ITEM {tipo}.", campo="7")
        if ncm and not (ncm.isdigit() and len(ncm) in (2, 8)):
            self._add(l, "CAD-032", ERRO, f"NCM inválido: '{ncm}' (8 dígitos).", campo="7")
        elif ncm and len(ncm) == 2 and tipo != "99":
            self._add(l, "CAD-033", ADVERTENCIA, "NCM com 2 dígitos (gênero) — confirmar se é permitido.", campo="7")
        if cest and not (cest.isdigit() and len(cest) == 7):
            self._add(l, "CAD-034", ERRO, f"CEST inválido: '{cest}' (7 dígitos).", campo="12")
        if unid and unid not in self.cad_unid:
            self._add(l, "CAD-035", ERRO, f"UNID_INV '{unid}' não cadastrada no 0190.", campo="5")
        if not get(c, 2):
            self._add(l, "CAD-036", ERRO, "Descrição do item vazia.", campo="2")

    # ------------------------------------------------------------ blocos C/D
    def _checar_cfop_oper(self, l: Linha, cfop: str, ind_oper: str, codigo: str) -> None:
        if not (len(cfop) == 4 and cfop.isdigit()):
            self._add(l, codigo + "0", ERRO, f"CFOP inválido: '{cfop}'.")
            return
        if ind_oper == "0" and cfop[0] not in "123":
            self._add(l, codigo + "1", ERRO, f"CFOP {cfop} incompatível com operação de entrada (IND_OPER=0).")
        elif ind_oper == "1" and cfop[0] not in "567":
            self._add(l, codigo + "2", ERRO, f"CFOP {cfop} incompatível com operação de saída (IND_OPER=1).")

    def _checar_cst(self, l: Linha, cst: str, codigo: str, idx: int) -> None:
        ok = (len(cst) == 3 and cst[0] in "012345678"
              and (cst[1:] in CST_ICMS_VALIDOS or cst in CSOSN_VALIDOS))
        if not ok:
            self._add(l, codigo, ERRO, f"CST_ICMS inválido: '{cst}'.", campo=str(idx))

    def _checar_calc(self, l: Linha, bc: Decimal, aliq: Decimal, vl: Decimal, codigo: str, rotulo: str) -> None:
        if aliq > 0:
            esperado = r2(bc * aliq / Decimal(100))
            if abs(esperado - vl) > self.cfg.tol_calculo:
                self._add(l, codigo, ERRO,
                          f"{rotulo}: BC {bc} x ALIQ {aliq}% = {esperado}, informado {vl}.")
        elif aliq == 0 and vl > self.cfg.tol_calculo:
            self._add(l, codigo, ERRO, f"{rotulo}: alíquota zero com valor de imposto {vl}.")

    def _validar_blocos_c_d(self) -> None:
        abertos: Dict[str, Dict[str, Any]] = {}
        prefixos = {"C100": "C1", "D100": "D1", "D500": "D5"}

        def fechar_todos() -> None:
            for reg in list(abertos):
                self._fechar_doc(abertos.pop(reg))

        for l in self.linhas:
            if not l.valida:
                continue
            if l.bloco not in ("C", "D"):
                fechar_todos()
                continue
            reg = l.reg
            if reg in prefixos:
                fechar_todos()
                doc = {"tipo": reg, "linha": l, "c": l.campos, "filhos": defaultdict(list)}
                abertos[reg] = doc
                if reg == "C100":
                    self._v_c100(l)
                elif reg == "D100":
                    self._v_d100(l)
                continue
            pref = reg[:2]
            pai = next((t for t, p in prefixos.items() if p == pref and t in abertos), None)
            if pai:
                abertos[pai]["filhos"][reg].append(l)
                self._v_filho(abertos[pai], l)
            elif pref in prefixos.values() and reg not in ("C001", "C990", "D001", "D990"):
                self._add(l, "DOC-001", ERRO, f"Registro {reg} sem registro pai (documento) correspondente.",
                          origem=ORIGEM_TXT)
            else:
                fechar_todos()
        fechar_todos()

    # ---------- C100 / D100 (cabeçalho do documento)
    def _validar_chave(self, l: Linha, c: List[str], idx_chave: int, idx_mod: int,
                       idx_ser: int, idx_num: int, idx_dt: int, idx_emit: int) -> None:
        chave, mod, sit = get(c, idx_chave), get(c, idx_mod), get(c, 5)
        if mod in MODELOS_COM_CHAVE and sit not in COD_SIT_INUTIL:
            if not chave:
                self._add(l, "DOC-010", ERRO, f"Chave de acesso obrigatória para modelo {mod}.",
                          campo=str(idx_chave))
                return
        if not chave:
            return
        if not (chave.isdigit() and len(chave) == 44):
            self._add(l, "DOC-011", ERRO, f"Chave de acesso inválida (44 dígitos): '{chave}'.",
                      campo=str(idx_chave))
            return
        if self.cfg.validar_dv_chave and not chave_dv_valido(chave):
            self._add(l, "DOC-012", ERRO, "Dígito verificador da chave de acesso inválido.", campo=str(idx_chave))
        if chave in self.chaves_vistas:
            self._add(l, "DOC-013", ERRO,
                      f"Chave de acesso duplicada (primeira ocorrência na linha {self.chaves_vistas[chave]}).",
                      campo=str(idx_chave))
        else:
            self.chaves_vistas[chave] = l.num
        if chave[20:22] != mod and mod:
            self._add(l, "DOC-014", ERRO, f"Modelo da chave ({chave[20:22]}) difere do COD_MOD ({mod}).")
        ser, num = get(c, idx_ser), get(c, idx_num)
        if ser.isdigit() and chave[22:25] != ser.zfill(3)[-3:]:
            self._add(l, "DOC-015", ERRO, f"Série da chave ({chave[22:25]}) difere da SER ({ser}).")
        if num.isdigit() and int(chave[25:34]) != int(num):
            self._add(l, "DOC-016", ERRO, f"Número da chave ({int(chave[25:34])}) difere de NUM_DOC ({num}).")
        dt = parse_data(get(c, idx_dt))
        if dt and chave[2:6] != dt.strftime("%y%m"):
            self._add(l, "DOC-017", ERRO, f"AAMM da chave ({chave[2:6]}) difere da data de emissão.")
        if get(c, idx_emit) == "0" and self.cnpj_0000 and chave[6:20] != self.cnpj_0000:
            self._add(l, "DOC-018", ERRO, "Emissão própria, mas o CNPJ da chave não é o do contribuinte.")

    def _v_c100(self, l: Linha) -> None:
        c = l.campos
        oper, emit, part, mod, sit = get(c, 1), get(c, 2), get(c, 3), get(c, 4), get(c, 5)
        if oper not in ("0", "1"):
            self._add(l, "DOC-020", ERRO, "IND_OPER inválido (0 ou 1).", campo="1", origem=ORIGEM_TXT)
        if emit not in ("0", "1"):
            self._add(l, "DOC-021", ERRO, "IND_EMIT inválido (0 ou 1).", campo="2", origem=ORIGEM_TXT)
        if sit not in {"00", "01", "02", "03", "04", "05", "06", "07", "08"}:
            self._add(l, "DOC-022", ERRO, f"COD_SIT inválido: '{sit}'.", campo="5")
        if sit in COD_SIT_REGULAR or (sit not in COD_SIT_INUTIL and part):
            if not part:
                self._add(l, "DOC-023", ERRO, "COD_PART obrigatório para documento com situação regular.", campo="3")
            elif part not in self.cad_part:
                self._add(l, "DOC-024", ERRO, f"COD_PART '{part}' não cadastrado no 0150.", campo="3")
        self._validar_chave(l, c, 8, 4, 6, 7, 9, 2)

        dt_doc, dt_es = parse_data(get(c, 9)), parse_data(get(c, 10))
        if dt_doc and dt_es and dt_doc > dt_es:
            self._add(l, "DOC-025", ERRO, "DT_DOC posterior a DT_E_S.")
        ref = dt_es or dt_doc
        if ref and self.dt_ini and self.dt_fin and sit in COD_SIT_REGULAR and sit not in COD_SIT_EXTEMP:
            if not (self.dt_ini <= ref <= self.dt_fin):
                self._add(l, "DOC-026", ERRO,
                          "Data do documento/entrada-saída fora do período da escrituração "
                          "(use COD_SIT extemporâneo se aplicável).")

        chave_doc = (emit, part if emit == "1" else "", mod, get(c, 6), get(c, 7))
        if get(c, 7):
            if chave_doc in self.docs_vistos:
                self._add(l, "DOC-027", ERRO,
                          f"Documento duplicado (mod {mod}, série {get(c, 6)}, nº {get(c, 7)}); "
                          f"visto antes na linha {self.docs_vistos[chave_doc]}.")
            else:
                self.docs_vistos[chave_doc] = l.num

        if sit in COD_SIT_INUTIL | COD_SIT_CANCEL_DENEG:
            for i in (11, 13, 14, 15, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28):
                if dec(get(c, i)) != 0:
                    self._add(l, "DOC-030", ERRO,
                              f"Documento com COD_SIT {sit} (cancelado/denegado/inutilizado) com valor no campo {i}.",
                              campo=str(i), sugestao="Zerar/limpar valores de documentos cancelados.")
                    break

    def _v_d100(self, l: Linha) -> None:
        c = l.campos
        sit, part, mod = get(c, 5), get(c, 3), get(c, 4)
        if sit in COD_SIT_REGULAR and part and part not in self.cad_part:
            self._add(l, "DOC-040", ERRO, f"COD_PART '{part}' não cadastrado no 0150.", campo="3")
        self._validar_chave(l, c, 9, 4, 6, 8, 10, 2)
        if sit in COD_SIT_INUTIL | COD_SIT_CANCEL_DENEG and dec(get(c, 14)) != 0:
            self._add(l, "DOC-041", ERRO, f"D100 com COD_SIT {sit} e VL_DOC preenchido.", campo="14")

    # ---------- filhos
    def _v_filho(self, doc: Dict[str, Any], l: Linha) -> None:
        pai: Linha = doc["linha"]
        oper = get(pai.campos, 1)
        sit = get(pai.campos, 5)
        c = l.campos
        if sit in COD_SIT_INUTIL | COD_SIT_CANCEL_DENEG:
            self._add(l, "DOC-050", ERRO,
                      f"Registro {l.reg} em documento com COD_SIT {sit} (cancelado/denegado/inutilizado).",
                      origem=ORIGEM_SISTEMA, sugestao="Remover registros filhos de documentos cancelados.")
            return
        if l.reg == "C170":
            self._v_c170(doc, l, oper)
        elif l.reg == "C190":
            self._v_c190(doc, l, oper)
        elif l.reg == "D190":
            self._checar_cst(l, get(c, 1), "DOC-070", 1)
            self._checar_cfop_oper(l, get(c, 2), oper, "DOC-07")
            self._checar_calc(l, dec(get(c, 5)), dec(get(c, 3)), dec(get(c, 6)), "DOC-073", "D190")

    def _v_c170(self, doc: Dict[str, Any], l: Linha, oper: str) -> None:
        c = l.campos
        n_ant = len(doc["filhos"]["C170"]) - 1
        num_item = get(c, 1)
        if not num_item.isdigit() or int(num_item) != n_ant + 1:
            self._add(l, "DOC-051", ADVERTENCIA,
                      f"NUM_ITEM '{num_item}' fora da sequência (esperado {n_ant + 1}).", campo="1")
        cod_item = get(c, 2)
        if cod_item not in self.cad_item:
            self._add(l, "DOC-052", ERRO, f"COD_ITEM '{cod_item}' não cadastrado no 0200.", campo="2")
        unid = get(c, 5)
        if unid and unid not in self.cad_unid:
            self._add(l, "DOC-053", ERRO, f"UNID '{unid}' não cadastrada no 0190.", campo="5")
        if get(c, 11) and get(c, 11) not in self.cad_nat:
            self._add(l, "DOC-054", ERRO, f"COD_NAT '{get(c, 11)}' não cadastrado no 0400.", campo="11")
        if dec(get(c, 4)) <= 0:
            self._add(l, "DOC-055", ERRO, "Quantidade do item deve ser maior que zero.", campo="4")
        self._checar_cst(l, get(c, 9), "DOC-056", 9)
        self._checar_cfop_oper(l, get(c, 10), oper, "DOC-05")
        self._checar_calc(l, dec(get(c, 12)), dec(get(c, 13)), dec(get(c, 14)), "DOC-057", "C170 ICMS")
        if dec(get(c, 16)) > 0 or dec(get(c, 17)) > 0:
            self._checar_calc(l, dec(get(c, 15)), dec(get(c, 16)), dec(get(c, 17)), "DOC-058", "C170 ICMS-ST")

    def _v_c190(self, doc: Dict[str, Any], l: Linha, oper: str) -> None:
        c = l.campos
        self._checar_cst(l, get(c, 1), "DOC-060", 1)
        self._checar_cfop_oper(l, get(c, 2), oper, "DOC-06")
        self._checar_calc(l, dec(get(c, 5)), dec(get(c, 3)), dec(get(c, 6)), "DOC-063", "C190 ICMS")
        chave = (get(c, 1), get(c, 2), get(c, 3))
        doc.setdefault("chaves_190", {})
        if chave in doc["chaves_190"]:
            self._add(l, "DOC-065", ERRO,
                      f"C190 duplicado para CST/CFOP/ALIQ {chave} no mesmo documento "
                      f"(linha {doc['chaves_190'][chave]}).")
        else:
            doc["chaves_190"][chave] = l.num
        cfop = get(c, 2)
        if cfop[:1] in ("5", "6", "7"):
            self.debitos_docs += dec(get(c, 6))

    # ---------- fechamento do documento
    def _fechar_doc(self, doc: Dict[str, Any]) -> None:
        tipo: str = doc["tipo"]
        l: Linha = doc["linha"]
        c = doc["c"]
        filhos = doc["filhos"]
        sit = get(c, 5)
        tol = self.cfg.tol_total

        if tipo == "C100":
            self._registrar_documento(doc)
            if sit in COD_SIT_REGULAR:
                c190, c170 = filhos.get("C190", []), filhos.get("C170", [])
                if not c190:
                    self._add(l, "DOC-080", ERRO, "C100 regular sem registro analítico C190.", origem=ORIGEM_SISTEMA)
                    return
                soma = lambda regs, i: sum((dec(get(x.campos, i)) for x in regs), ZERO)
                chk = [
                    ("DOC-081", "VL_DOC x soma VL_OPR (C190)", dec(get(c, 11)), soma(c190, 4)),
                    ("DOC-082", "VL_BC_ICMS x soma C190", dec(get(c, 20)), soma(c190, 5)),
                    ("DOC-083", "VL_ICMS x soma C190", dec(get(c, 21)), soma(c190, 6)),
                    ("DOC-084", "VL_BC_ICMS_ST x soma C190", dec(get(c, 22)), soma(c190, 7)),
                    ("DOC-085", "VL_ICMS_ST x soma C190", dec(get(c, 23)), soma(c190, 8)),
                    ("DOC-086", "VL_IPI x soma C190", dec(get(c, 24)), soma(c190, 10)),
                ]
                for cod, rotulo, a, b in chk:
                    if abs(a - b) > tol:
                        self._add(l, cod, ERRO, f"{rotulo}: documento {a} x analítico {b}.")
                if c170:
                    vm, vi = dec(get(c, 15)), soma(c170, 6)
                    if abs(vm - vi) > tol:
                        self._add(l, "DOC-087", ERRO, f"VL_MERC {vm} difere da soma dos itens (VL_ITEM) {vi}.")
                    vd, vdi = dec(get(c, 13)), soma(c170, 7)
                    if abs(vd - vdi) > tol:
                        self._add(l, "DOC-088", ERRO, f"VL_DESC {vd} difere da soma dos descontos dos itens {vdi}.")
                    # C170 x C190 por (CST, CFOP, ALIQ)
                    ag: Dict[Tuple, List[Decimal]] = defaultdict(lambda: [ZERO, ZERO])
                    for x in c170:
                        k = (get(x.campos, 9), get(x.campos, 10), get(x.campos, 13))
                        ag[k][0] += dec(get(x.campos, 12))
                        ag[k][1] += dec(get(x.campos, 14))
                    k190 = {(get(x.campos, 1), get(x.campos, 2), get(x.campos, 3)): x for x in c190}
                    for k, (bc, ic) in ag.items():
                        alvo = k190.get(k)
                        if not alvo:
                            self._add(l, "DOC-089", ERRO,
                                      f"Itens com CST/CFOP/ALIQ {k} sem C190 correspondente.")
                        else:
                            if abs(dec(get(alvo.campos, 5)) - bc) > tol or abs(dec(get(alvo.campos, 6)) - ic) > tol:
                                self._add(alvo, "DOC-090", ERRO,
                                          f"C190 {k}: BC/ICMS ({get(alvo.campos, 5)}/{get(alvo.campos, 6)}) "
                                          f"difere da soma dos itens ({bc}/{ic}).")
                    for k, alvo in k190.items():
                        if k not in ag and dec(get(alvo.campos, 6)) > 0:
                            self._add(alvo, "DOC-091", ADVERTENCIA,
                                      f"C190 {k} com ICMS sem itens C170 correspondentes.")
                elif self.perfil == "A" and get(c, 4) in ("55", "01"):
                    self._add(l, "DOC-092", ADVERTENCIA,
                              "Perfil A: documento regular sem itens C170 (confirme a obrigatoriedade).")
        elif tipo == "D100":
            if sit in COD_SIT_REGULAR:
                d190 = filhos.get("D190", [])
                if not d190:
                    self._add(l, "DOC-100", ERRO, "D100 regular sem registro analítico D190.")
                else:
                    tot = sum((dec(get(x.campos, 4)) for x in d190), ZERO)
                    if abs(tot - dec(get(c, 14))) > tol:
                        self._add(l, "DOC-101", ERRO,
                                  f"VL_DOC {dec(get(c, 14))} difere da soma de VL_OPR (D190) {tot}.")
                    ic = sum((dec(get(x.campos, 6)) for x in d190), ZERO)
                    if abs(ic - dec(get(c, 19))) > tol:
                        self._add(l, "DOC-102", ERRO,
                                  f"VL_ICMS {dec(get(c, 19))} difere da soma D190 {ic}.")
                    for x in d190:
                        if get(x.campos, 2)[:1] in ("5", "6", "7"):
                            self.debitos_docs += dec(get(x.campos, 6))
        elif tipo == "D500":
            if sit in COD_SIT_REGULAR and not filhos.get("D590"):
                self._add(l, "DOC-110", ERRO, "D500 regular sem registro analítico D590.")

    def _registrar_documento(self, doc: Dict[str, Any]) -> None:
        l, c = doc["linha"], doc["c"]
        itens = []
        for x in doc["filhos"].get("C170", []):
            itens.append({
                "linha": x.num, "num_item": get(x.campos, 1), "cod_item": get(x.campos, 2),
                "qtd": get(x.campos, 4), "vl_item": get(x.campos, 6),
                "cst": get(x.campos, 9), "cfop": get(x.campos, 10),
            })
        self.documentos.append({
            "linha": l.num, "chave": get(c, 8), "mod": get(c, 4), "ser": get(c, 6),
            "num_doc": get(c, 7), "dt_doc": get(c, 9), "vl_doc": get(c, 11),
            "cod_sit": get(c, 5), "ind_oper": get(c, 1), "itens": itens,
        })

    # ------------------------------------------------------------- bloco E
    def _validar_bloco_e(self) -> None:
        vistos: set = set()
        e100: Optional[Linha] = None
        n_e110 = 0

        def checar_e110_pendente() -> None:
            if e100 is not None and n_e110 == 0:
                self._add(e100, "APU-001", ERRO, "E100 sem registro E110 correspondente.")

        for l in self.linhas:
            if not l.valida or l.bloco != "E":
                continue
            reg = l.reg
            if reg in RAIZES_E:
                if reg == "E100":
                    checar_e110_pendente()
                    e100, n_e110 = l, 0
                    ini, fim = parse_data(get(l.campos, 1)), parse_data(get(l.campos, 2))
                    if ini and fim and self.dt_ini and self.dt_fin and (ini != self.dt_ini or fim != self.dt_fin):
                        self._add(l, "APU-002", ERRO, "Período do E100 difere do período do 0000.")
                vistos = set()
            vistos.add(reg)
            pai = PAI_E.get(reg)
            if pai and pai not in vistos:
                self._add(l, "APU-003", ERRO, f"{reg} sem o registro pai {pai}.", origem=ORIGEM_TXT)
            if reg == "E110":
                n_e110 += 1
                if n_e110 > 1:
                    self._add(l, "APU-004", ERRO, "Mais de um E110 para o mesmo E100.")
                self._v_e110(l)
        checar_e110_pendente()

    def _v_e110(self, l: Linha) -> None:
        c = l.campos
        v = lambda i: dec(get(c, i))
        tol = self.cfg.tol_calculo
        calc = (v(1) + v(2) + v(3) + v(4)) - (v(5) + v(6) + v(7) + v(8)) - v(9)
        apurado, cred_transp = v(10), v(13)
        if calc >= 0:
            if abs(apurado - calc) > tol:
                self._add(l, "APU-010", ERRO,
                          f"E110 VL_SLD_APURADO {apurado} difere do cálculo {r2(calc)}.", campo="10")
        else:
            if abs(apurado) > tol:
                self._add(l, "APU-011", ERRO,
                          f"Cálculo resulta em saldo credor ({r2(calc)}), mas VL_SLD_APURADO = {apurado}.", campo="10")
            if abs(cred_transp - (-calc)) > tol:
                self._add(l, "APU-012", ERRO,
                          f"VL_SLD_CREDOR_TRANSPORTAR {cred_transp} difere do esperado {r2(-calc)}.", campo="13")
        recolher_esp = max(ZERO, apurado - v(11))
        if abs(v(12) - recolher_esp) > tol:
            self._add(l, "APU-013", ERRO,
                      f"VL_ICMS_RECOLHER {v(12)} difere de VL_SLD_APURADO - VL_TOT_DED = {r2(recolher_esp)}.",
                      campo="12")
        if abs(v(1) - self.debitos_docs) > self.cfg.tol_total * 20:
            self._add(l, "APU-014", ADVERTENCIA,
                      f"VL_TOT_DEBITOS {v(1)} difere da soma do ICMS de saídas nos analíticos "
                      f"C190/D190 ({r2(self.debitos_docs)}). Pode ser legítimo (outros blocos/ajustes) — revisar.",
                      campo="1", origem=ORIGEM_MANUAL)

    # ------------------------------------------------------------- bloco H
    def _validar_bloco_h(self) -> None:
        h005: Optional[Linha] = None
        soma = ZERO
        itens = 0

        def fechar() -> None:
            if h005 is not None:
                vl = dec(get(h005.campos, 2))
                if itens == 0:
                    self._add(h005, "INV-001", ERRO, "H005 sem itens H010.")
                elif abs(vl - soma) > self.cfg.tol_total:
                    self._add(h005, "INV-002", ERRO, f"H005 VL_INV {vl} difere da soma dos H010 {r2(soma)}.",
                              campo="2")

        for l in self.linhas:
            if not l.valida or l.bloco != "H":
                continue
            c = l.campos
            if l.reg == "H005":
                fechar()
                h005, soma, itens = l, ZERO, 0
                dt = parse_data(get(c, 1))
                if dt and self.dt_fin and dt > self.dt_fin:
                    self._add(l, "INV-003", ERRO, "DT_INV posterior ao fim do período.", campo="1")
                if get(c, 3) not in {"01", "02", "03", "04", "05", "06"}:
                    self._add(l, "INV-004", ERRO, f"MOT_INV inválido: '{get(c, 3)}'.", campo="3")
            elif l.reg == "H010":
                if h005 is None:
                    self._add(l, "INV-005", ERRO, "H010 sem H005.", origem=ORIGEM_TXT)
                    continue
                itens += 1
                soma += dec(get(c, 5))
                if get(c, 1) not in self.cad_item:
                    self._add(l, "INV-006", ERRO, f"COD_ITEM '{get(c, 1)}' não cadastrado no 0200.", campo="1")
                if get(c, 2) and get(c, 2) not in self.cad_unid:
                    self._add(l, "INV-007", ERRO, f"UNID '{get(c, 2)}' não cadastrada no 0190.", campo="2")
                qtd, vu, vi = dec(get(c, 3)), dec(get(c, 4)), dec(get(c, 5))
                if qtd <= 0:
                    self._add(l, "INV-008", ERRO, "Quantidade do inventário deve ser maior que zero.", campo="3")
                if vu <= 0 or vi <= 0:
                    self._add(l, "INV-009", ERRO, "Valor unitário/total do item do inventário zerado ou negativo.")
                if abs(r2(qtd * vu) - vi) > max(Decimal("0.05"), qtd * Decimal("0.00001")):
                    self._add(l, "INV-010", ERRO, f"VL_ITEM {vi} difere de QTD x VL_UNIT = {r2(qtd * vu)}.",
                              campo="5")
                prop = get(c, 6)
                if prop not in ("0", "1", "2"):
                    self._add(l, "INV-011", ERRO, f"IND_PROP inválido: '{prop}'.", campo="6")
                elif prop in ("1", "2") and not get(c, 7):
                    self._add(l, "INV-012", ERRO, "COD_PART obrigatório quando IND_PROP é 1 ou 2.", campo="7")
                elif get(c, 7) and get(c, 7) not in self.cad_part:
                    self._add(l, "INV-013", ERRO, f"COD_PART '{get(c, 7)}' não cadastrado no 0150.", campo="7")
        fechar()

    # ------------------------------------------------------------- bloco 9
    def _validar_bloco9(self) -> None:
        validas = [l for l in self.linhas if l.valida]
        real = Counter(l.reg for l in validas)
        regs9900 = [l for l in validas if l.reg == "9900"]
        informado: Dict[str, Linha] = {}
        for l in regs9900:
            reg = get(l.campos, 1)
            if reg in informado:
                self._add(l, "B9-001", ERRO, f"Registro {reg} repetido no 9900.", origem=ORIGEM_TXT)
                continue
            informado[reg] = l
            qtd = get(l.campos, 2)
            esperado = real.get(reg, 0)
            if reg not in real:
                self._add(l, "B9-002", ERRO, f"9900 referencia registro {reg} que não existe no arquivo.",
                          origem=ORIGEM_TXT)
            elif qtd != str(esperado):
                self._add(l, "B9-003", ERRO, f"9900 de {reg} informa {qtd}, mas existem {esperado}.",
                          campo="2", origem=ORIGEM_TXT,
                          correcao=Correcao(l.num, 2, qtd, str(esperado)))
        faltando = [f"{reg} ({real[reg]})" for reg in sorted(real) if reg not in informado]
        if faltando:
            ref = regs9900[0] if regs9900 else validas[-1]
            self._add(ref, "B9-004", ERRO,
                      f"{len(faltando)} registro(s) sem linha no 9900: " + ", ".join(faltando[:40])
                      + ("..." if len(faltando) > 40 else ""),
                      origem=ORIGEM_TXT,
                      sugestao="Regerar o Bloco 9 (inclui novas linhas, não é troca de campo).")
        l9990 = next((l for l in validas if l.reg == "9990"), None)
        if l9990:
            n9 = sum(1 for l in validas if l.bloco == "9")
            if get(l9990.campos, 1) != str(n9):
                self._add(l9990, "B9-005", ERRO, f"9990 informa {get(l9990.campos, 1)}, mas o bloco 9 tem {n9}.",
                          campo="1", origem=ORIGEM_TXT,
                          correcao=Correcao(l9990.num, 1, get(l9990.campos, 1), str(n9)))
        l9999 = next((l for l in validas if l.reg == "9999"), None)
        if l9999:
            total = len(self.linhas)
            if get(l9999.campos, 1) != str(total):
                self._add(l9999, "B9-006", ERRO, f"9999 informa {get(l9999.campos, 1)}, mas o arquivo tem {total} linhas.",
                          campo="1", origem=ORIGEM_TXT,
                          correcao=Correcao(l9999.num, 1, get(l9999.campos, 1), str(total)))

    # --------------------------------------------------------------- resumo
    def _resumo_blocos(self) -> Dict[str, Dict[str, Any]]:
        out: Dict[str, Dict[str, Any]] = {}
        for l in self.linhas:
            b = l.bloco or "?"
            d = out.setdefault(b, {"linhas": 0, "registros": Counter(), "erros": 0, "advertencias": 0})
            d["linhas"] += 1
            if l.reg:
                d["registros"][l.reg] += 1
        por_linha = {l.num: (l.bloco or "?") for l in self.linhas}
        for i in self.issues:
            b = por_linha.get(i.numero_linha, "?")
            d = out.setdefault(b, {"linhas": 0, "registros": Counter(), "erros": 0, "advertencias": 0})
            d["erros" if i.severidade == ERRO else "advertencias"] += 1
        for d in out.values():
            d["registros"] = dict(sorted(d["registros"].items()))
        return dict(sorted(out.items()))


# --------------------------------------------------------------------------- #
# Cruzamento com o banco (Firebird): receba listas de dicts já carregadas
# --------------------------------------------------------------------------- #
@dataclass
class ColunasBanco:
    """AJUSTE para os nomes reais das colunas de MOVIMENTOS e MOVIMENTOS_ITENS."""
    mov_id: str = "ID"
    mov_chave: str = "CHAVE_NFE"
    mov_numero: str = "NUMERO"
    mov_valor: str = "VALOR_TOTAL"
    item_mov_id: str = "ID_MOVIMENTO"
    item_seq: str = "SEQUENCIA"
    item_codigo: str = "COD_PRODUTO"
    item_cfop: str = "CFOP"
    item_cst: str = "CST"
    item_valor: str = "VALOR_TOTAL"


def cruzar_com_banco(rel: RelatorioSped, movimentos: List[Dict[str, Any]],
                     movimentos_itens: List[Dict[str, Any]],
                     cols: Optional[ColunasBanco] = None,
                     tol: Decimal = Decimal("0.05")) -> List[Issue]:
    cols = cols or ColunasBanco()
    por_chave = {str(m.get(cols.mov_chave) or "").strip(): m for m in movimentos if m.get(cols.mov_chave)}
    itens_por_mov: Dict[Any, List[Dict[str, Any]]] = defaultdict(list)
    for it in movimentos_itens:
        itens_por_mov[it.get(cols.item_mov_id)].append(it)
    for lst in itens_por_mov.values():
        lst.sort(key=lambda x: x.get(cols.item_seq) or 0)

    issues: List[Issue] = []

    def mk(doc: Dict[str, Any], cod: str, msg: str, sev: str = ERRO) -> Issue:
        return Issue(numero_linha=doc["linha"], registro="C100", severidade=sev, codigo_regra=cod,
                     mensagem=msg, origem=ORIGEM_SISTEMA,
                     sugestao="Corrigir no sistema de origem e regerar o SPED.")

    for doc in rel.documentos:
        if doc["cod_sit"] not in COD_SIT_REGULAR or not doc["chave"]:
            continue
        mov = por_chave.get(doc["chave"])
        if not mov:
            issues.append(mk(doc, "BNC-001", f"Chave {doc['chave']} do SPED não localizada em MOVIMENTOS."))
            continue
        vl_banco = dec(str(mov.get(cols.mov_valor) or "0").replace(".", ",") if isinstance(mov.get(cols.mov_valor), str)
                       else str(mov.get(cols.mov_valor) or 0))
        if abs(vl_banco - dec(doc["vl_doc"])) > tol:
            issues.append(mk(doc, "BNC-002",
                             f"VL_DOC no SPED {doc['vl_doc']} difere do banco {vl_banco} (MOVIMENTOS.{cols.mov_valor})."))
        itens_db = itens_por_mov.get(mov.get(cols.mov_id), [])
        if doc["itens"] and len(itens_db) != len(doc["itens"]):
            issues.append(mk(doc, "BNC-003",
                             f"Quantidade de itens: SPED {len(doc['itens'])} x banco {len(itens_db)}."))
        for sp, db in zip(doc["itens"], itens_db):
            lin = Issue(numero_linha=sp["linha"], registro="C170", severidade=ERRO, codigo_regra="",
                        mensagem="", origem=ORIGEM_SISTEMA,
                        sugestao="Corrigir MOVIMENTOS_ITENS e regerar o SPED.")
            if str(db.get(cols.item_cfop) or "") != sp["cfop"]:
                lin.codigo_regra, lin.mensagem = "BNC-004", f"CFOP SPED {sp['cfop']} x banco {db.get(cols.item_cfop)}."
                issues.append(Issue(**{**lin.__dict__}))
            cst_db = str(db.get(cols.item_cst) or "")
            if cst_db and cst_db != sp["cst"]:
                lin.codigo_regra, lin.mensagem = "BNC-005", f"CST SPED {sp['cst']} x banco {cst_db}."
                issues.append(Issue(**{**lin.__dict__}))
            vb = dec(str(db.get(cols.item_valor) or 0))
            if abs(vb - dec(sp["vl_item"])) > tol:
                lin.codigo_regra, lin.mensagem = "BNC-006", f"VL_ITEM SPED {sp['vl_item']} x banco {vb}."
                issues.append(Issue(**{**lin.__dict__}))
    return issues


# --------------------------------------------------------------------------- #
# Payload para a IA (resumo + exemplos por regra, respeitando o teto)
# --------------------------------------------------------------------------- #
def montar_payload_ia(rel: RelatorioSped, max_chars: int = 60000,
                      exemplos_por_regra: int = 5) -> Dict[str, Any]:
    grupos: Dict[str, List[Issue]] = defaultdict(list)
    for i in rel.issues:
        grupos[i.codigo_regra].append(i)

    def montar(n_ex: int, max_linha: int) -> Dict[str, Any]:
        regras = []
        ordenadas = sorted(grupos.items(),
                           key=lambda kv: (kv[1][0].severidade != ERRO, -len(kv[1]), kv[0]))
        for codigo, lst in ordenadas:
            regras.append({
                "codigo_regra": codigo,
                "severidade": lst[0].severidade,
                "origem_provavel": lst[0].origem,
                "ocorrencias": len(lst),
                "mensagem_exemplo": lst[0].mensagem,
                "correcao_automatica_possivel": any(x.correcao for x in lst),
                "exemplos": [{
                    "numero_linha": x.numero_linha, "registro": x.registro, "campo": x.campo,
                    "mensagem": x.mensagem, "linha_original": x.linha_original[:max_linha],
                } for x in lst[:n_ex]],
            })
        return {
            "total_linhas": rel.total_linhas,
            "cabecalho": rel.cabecalho,
            "totais": rel.contagem_por_severidade(),
            "resumo_blocos": rel.resumo_blocos,
            "regras_com_inconsistencia": regras,
        }

    n_ex, max_linha = exemplos_por_regra, 400
    payload = montar(n_ex, max_linha)
    while len(json.dumps(payload, ensure_ascii=False)) > max_chars and (n_ex > 1 or max_linha > 120):
        n_ex = max(1, n_ex - 1)
        max_linha = max(120, max_linha - 80)
        payload = montar(n_ex, max_linha)
    payload["truncado"] = n_ex < exemplos_por_regra
    return payload


# --------------------------------------------------------------------------- #
# Aplicação determinística das correções
# --------------------------------------------------------------------------- #
def gerar_txt_corrigido(texto_original: str, issues: List[Issue]) -> Tuple[str, List[Dict[str, Any]]]:
    """Aplica só Correcao inequívocas (mesmo registro, mesmo nº de campos, estrutura com '|')."""
    eol = "\r\n" if "\r\n" in texto_original else "\n"
    brutas = texto_original.split("\n")
    termina_com_eol = brutas and brutas[-1] == ""
    if termina_com_eol:
        brutas.pop()
    linhas = [b[:-1] if b.endswith("\r") else b for b in brutas]

    por_linha: Dict[int, Dict[int, List[Correcao]]] = defaultdict(lambda: defaultdict(list))
    for i in issues:
        if i.correcao:
            por_linha[i.correcao.numero_linha][i.correcao.campo_idx].append(i.correcao)

    log: List[Dict[str, Any]] = []
    for num, por_campo in por_linha.items():
        if not (1 <= num <= len(linhas)):
            continue
        original = linhas[num - 1]
        if not (original.startswith("|") and original.endswith("|")):
            log.append({"linha": num, "status": "IGNORADA", "motivo": "linha sem delimitadores"})
            continue
        campos = original.split("|")[1:-1]
        qtd_campos = len(campos)
        reg = campos[0]
        aplicou = False
        for idx, lst in por_campo.items():
            novos = {c.valor_novo for c in lst}
            if len(novos) != 1:
                log.append({"linha": num, "campo": idx, "status": "MANUAL",
                            "motivo": "correções conflitantes para o mesmo campo"})
                continue
            if idx >= qtd_campos or "|" in lst[0].valor_novo:
                log.append({"linha": num, "campo": idx, "status": "MANUAL", "motivo": "campo inexistente/valor inválido"})
                continue
            if campos[idx] != lst[0].valor_antigo:
                log.append({"linha": num, "campo": idx, "status": "MANUAL",
                            "motivo": "valor atual difere do esperado pela correção"})
                continue
            campos[idx] = lst[0].valor_novo
            aplicou = True
            log.append({"linha": num, "campo": idx, "status": "APLICADA", "registro": reg,
                        "de": lst[0].valor_antigo, "para": lst[0].valor_novo})
        if aplicou:
            nova = "|" + "|".join(campos) + "|"
            if len(campos) == qtd_campos and campos[0] == reg:
                linhas[num - 1] = nova

    saida = eol.join(linhas) + (eol if termina_com_eol else "")
    return saida, log


# --------------------------------------------------------------------------- #
# CLI de teste:  python sped_validator.py arquivo.txt
# --------------------------------------------------------------------------- #
if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("uso: python sped_validator.py arquivo.txt")
        sys.exit(1)
    with open(sys.argv[1], "rb") as fh:
        conteudo = fh.read().decode("latin-1")
    resultado = SpedValidator(conteudo).validar()
    print(json.dumps(montar_payload_ia(resultado), ensure_ascii=False, indent=2))
