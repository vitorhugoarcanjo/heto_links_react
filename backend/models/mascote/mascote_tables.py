"""DDL das tabelas do Mascote IA no SQLite (personagens, humores, ciclos e pool de frases)."""


def criar_tabelas_mascote(cursor):
    # 1. Personagens cadastrados (CRUD / expansão sem mexer em DDL)
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS mascote_personagens (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            slug TEXT NOT NULL UNIQUE,
            nome TEXT NOT NULL,
            estilo_prompt TEXT NOT NULL DEFAULT '',
            humores_json TEXT NOT NULL DEFAULT '[]',
            tags_json TEXT NOT NULL DEFAULT '[]',
            ativo INTEGER NOT NULL DEFAULT 1,
            criado_em TEXT DEFAULT CURRENT_TIMESTAMP,
            atualizado_em TEXT DEFAULT CURRENT_TIMESTAMP
        );
        """
    )

    # 2. Catálogo de humores (permite adicionar novos humores via dados/CRUD)
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS mascote_humores (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            codigo TEXT NOT NULL UNIQUE,
            nome TEXT NOT NULL DEFAULT '',
            descricao_prompt TEXT NOT NULL DEFAULT '',
            ativo INTEGER NOT NULL DEFAULT 1,
            criado_em TEXT DEFAULT CURRENT_TIMESTAMP,
            atualizado_em TEXT DEFAULT CURRENT_TIMESTAMP
        );
        """
    )

    # 3. Estado do ciclo de renovação (padrão: 30 frases alvo, janela de 180s = 3 min)
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS mascote_humor_ciclos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            personagem TEXT NOT NULL,
            forma TEXT NOT NULL DEFAULT 'padrao',
            humor TEXT NOT NULL,
            alvo_frases INTEGER NOT NULL DEFAULT 30,
            janela_segundos INTEGER NOT NULL DEFAULT 180,
            ultima_renovacao_epoch INTEGER NOT NULL DEFAULT 0,
            ultima_renovacao_em TEXT,
            criado_em TEXT DEFAULT CURRENT_TIMESTAMP,
            atualizado_em TEXT DEFAULT CURRENT_TIMESTAMP,
            UNIQUE (personagem, forma, humor)
        );
        """
    )

    # 4. Pool e histórico de frases por (personagem, forma, humor)
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS mascote_frases_pool (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            personagem TEXT NOT NULL,
            forma TEXT NOT NULL DEFAULT 'padrao',
            humor TEXT NOT NULL,
            texto TEXT NOT NULL,
            texto_normalizado TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'disponivel',
            vezes_exibida INTEGER NOT NULL DEFAULT 0,
            exibida_em TEXT,
            gerada_em TEXT DEFAULT CURRENT_TIMESTAMP,
            criado_em TEXT DEFAULT CURRENT_TIMESTAMP,
            atualizado_em TEXT DEFAULT CURRENT_TIMESTAMP,
            UNIQUE (personagem, forma, humor, texto_normalizado)
        );
        """
    )

    cursor.execute(
        """
        CREATE INDEX IF NOT EXISTS idx_mascote_pool_status_ordem
        ON mascote_frases_pool (personagem, forma, humor, status, id);
        """
    )

    cursor.execute(
        """
        CREATE INDEX IF NOT EXISTS idx_mascote_ciclos_chave
        ON mascote_humor_ciclos (personagem, forma, humor);
        """
    )