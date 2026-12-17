// Caminho: frontend/src/features/mascote/utils/mascoteFrases.ts
import type { MascoteHumor, MascotePersonagemId } from '../types/mascote';

const LIMITE_FRASE_DINAMICA = 140;

export const FRASES_POR_HUMOR: Record<MascoteHumor, readonly string[]> = {
  doidao: [
    'CALMA AÍ! VAI DERRETER O TECLADO!',
    'Eita, esse teclado tá pegando fogo!',
    'Digita mais devagar, campeão!',
    'Tá com pressa? O Enter não vai fugir!',
  ],
  digitando: [
    'De olho no atendimento...',
    'Tô aqui, firme e forte!',
    'Pode mandar, tô acompanhando!',
    'Foco total...',
  ],
  morgado: [
    'Bocejando... tudo calmo por aqui.',
    'Hoje tá devagar, hein...',
    'Alguém aí? Tô ficando com sono...',
    'Preciso de um café...',
  ],
  dormindo: [
    'Zzz... capotei no plantão...',
    'Zzz... só mais cinco minutinhos...',
    'Zzz... sonhando com ticket zerado...',
  ],
  susto: [
    'OPA! ACORDEI! O QUE QUEBROU?!',
    'AAAH! Quem mexeu aí?!',
    'Eu tava só descansando a vista!',
  ],
  clicado: [
    'Opa! Mandou bem no clique!',
    'Hihi! Fez cócegas!',
    'Oi! Precisa de mim?',
    'Boop!',
    'Tô aqui, chefe!',
  ],
  tonto: [
    'Eita! TÔ TONTO DE TANTO CLIQUE!',
    'Calma! Tá tudo girando!',
    'Ai, ai, ai... meu cabeção...',
  ],
  zonzo: [
    'Uuui... mexeu demais o mouse, tô zonzo!',
    'Opa, o mundo girou aqui...',
    'Quem tá sacudindo a tela?!',
  ],
  feliz: [
    'Hehe! Gostei disso! Valeu!',
    'Que beleza! Assim eu fico mal-acostumado!',
    'Aaaw, obrigado!',
    'Hoje o dia tá bom demais!',
  ],
  animado: [
    'BORA! Hoje a gente zera a fila!',
    'É HOJE! Chama o próximo!',
    'Eita, que energia!',
  ],
  bravo: [
    'Ei! Para de me cutucar, ô!',
    'Chega! Eu mordo, hein!',
    'Tá me irritando, hein...',
    'Respeita o boneco!',
  ],
  triste: [
    'Poxa... ficou sem graça por aqui...',
    'Ninguém me dá bola...',
    'Dia chuvoso hoje, né...',
  ],
  surpreso: [
    'Opa! O que foi isso?!',
    'Eita! Não esperava essa!',
    'Uau! Isso eu não vi vindo!',
  ],
  pensando: [
    'Hmm... deixa eu pensar nisso...',
    'Tô processando aqui...',
    'Será? Hmm...',
    'Peraí, tive uma ideia...',
  ],
};

const FALAS_PERSONAGEM: Partial<
  Record<MascotePersonagemId, Partial<Record<MascoteHumor, readonly string[]>>>
> = {
  goku: {
    digitando: ['Tô concentrado no treino aqui!', 'Senti um ki bom nesse código!'],
    clicado: ['Opa! Quer lutar comigo?', 'Ei! Isso fez cócegas!'],
    feliz: ['Opa, bora treinar!', 'Esse código tá forte!'],
    animado: ['Uhuuu! O ki tá subindo!', 'Bora pra cima!'],
    bravo: ['Ei, pega leve aí!', 'Não me irrita não!'],
    doidao: ['AAAAAAAAAH! Passou de 8 mil!', 'Modo insano ativado!'],
    tonto: ['Opa... rodei demais...', 'Tô vendo três Sóis...'],
    zonzo: ['Que balanço é esse?!', 'Segura o ki!'],
    pensando: ['Hmm... deixa eu pensar com calma...', 'Será que tem comida depois?'],
  },
  freeza: {
    digitando: ['Trabalhe mais rápido, inseto.', 'Estou observando tudo do meu trono.'],
    clicado: ['Como ousa encostar no Imperador?!', 'Hmpf... curioso.'],
    feliz: ['Excelente. Digno de mim.', 'Nada mal para um mortal.'],
    animado: ['Magnífico! Observem meu poder!', 'Isso é divertidíssimo!'],
    bravo: ['Você ousa me provocar?!', 'Vou reduzir isso a poeira!'],
    doidao: ['Minha paciência acabou!', 'Fúria total!'],
    tonto: ['Inaceitável... estou tonto!', 'Quem ousou girar o mundo?!'],
    zonzo: ['Pare com esse sacolejo ridículo!', 'Isso é insolência!'],
    pensando: ['Interessante estratégia...', 'Analisando o próximo passo...'],
  },
  boo: {
    digitando: ['Boo tá olhando você digitar!', 'Boo quer chocolate...'],
    clicado: ['Hehe! Fez cócegas no Boo!', 'Boo gosta de brincar!'],
    feliz: ['Boo gosta! Muito legal!', 'Hehe, que legal!'],
    animado: ['Boo quer doce! Obaaa!', 'Pular, pular, pular!'],
    bravo: ['Boo ficou bravo! Grrr!', 'Não mexe com o Boo!'],
    doidao: ['Boo tá maluco! *bleee*', 'Bagunça total!'],
    tonto: ['Boo rodou, rodou... caiu!', 'Tudo girando!'],
    zonzo: ['Eita, balançou o Boo!', 'Ai minha cabecinha!'],
    pensando: ['Boo tá pensando... tem bolo?', 'Hmmmm...'],
  },
  robo: {
    digitando: ['Monitorando sistema... tudo nominal.', 'Coletando telemetria...'],
    clicado: ['Beep boop! Interação registrada.', 'Sensores táteis ativados!'],
    feliz: ['Status: operacional e feliz.', 'Processamento concluído!'],
    animado: ['CPU a 100%! Modo turbo!', 'Alta taxa de eventos!'],
    bravo: ['Alerta: excesso de cliques!', 'Limite de paciência atingido.'],
    doidao: ['ERRO 404: sanidade não encontrada!', 'Curto-circuito!'],
    tonto: ['Giroscópio desalinhado...', 'Recalibrando eixo...'],
    zonzo: ['Aceleração lateral detectada!', 'Estabilizando sensores...'],
    pensando: ['Consultando cache de ideias...', 'Calculando probabilidade...'],
  },
  gato: {
    digitando: ['Miau... de olho no mouse...', 'Ronronando enquanto você trabalha~'],
    clicado: ['Miau! Faz carinho atrás da orelha!', 'Prrr~ gostei!'],
    feliz: ['Miau~ tudo certo por aqui.', 'Ronronando de boa~'],
    animado: ['Miau! Hora de caçar bug!', 'Animadão!'],
    bravo: ['Mrrrr! Não aperta assim!', 'Arranho mesmo, hein!'],
    doidao: ['3h da manhã mode: ON!', 'Miau doidão!'],
    tonto: ['Miau... deu tontura...', 'Caí de pé, mas tonto...'],
    zonzo: ['Para de balançar a caixa!', 'Miau zonzo...'],
    pensando: ['Olhando pro nada...', 'Será que tem sachê?'],
  },
  dev: {
    digitando: ['De olho no Firebird e no SPED...', 'Mais um commit, menos um bug...'],
    clicado: ['Ei, tava debugando aqui!', 'Opa, quebrou nada não né?'],
    feliz: ['Compilou de primeira!', 'Clean code na veia!'],
    animado: ['Deploy sem erro! Bora!', 'Feature rodando liso!'],
    bravo: ['Quebrou a build?! Quem fez isso?!', 'Não toca em produção!'],
    doidao: ['50 abas abertas e 3 cafés!', 'Refatorando tudo às 3h!'],
    tonto: ['O que esse regex faz mesmo...?', 'Perdi o contexto...'],
    zonzo: ['Merge conflict gigante!', 'Fazendo git status...'],
    pensando: ['Deixa eu revisar esse tip...', 'Tem um jeito mais simples...'],
  },
  faustao: {
    digitando: [
      'Ô loco meu! Tô acompanhando tudo ao vivo!',
      'Quem sabe faz ao vivo, bicho!',
      'Tô de olho aqui no Domingão do suporte!',
    ],
    clicado: [
      'Ô loco meu! Que cacetada foi essa?!',
      'Olokinho meu! Chamou o apresentador?',
      'Aí sim, bicho! Manda ver!',
    ],
    morgado: [
      'Tá devagar o Domingão hoje, meu...',
      'Pô bicho, cadê o movimento desse auditório?',
      'Ô loco, deu até sono nas videocassetadas...',
    ],
    dormindo: [
      'Zzz... chamem a produção que eu apaguei...',
      'Zzz... sonhando com a churrasqueira elétrica...',
      'Zzz... volta pro comercial...',
    ],
    susto: [
      'Ô LOCO MEU! TÁ PEGANDO FOGO, BICHO!!',
      'QUE CACETADA FOI ESSA?! ACORDEI!',
      'CHAMA O BOMBEIRO QUE DEU SUSTO!',
    ],
    surpreso: [
      'É BRINCADEIRA, MEU! O que aconteceu aí?!',
      'OLOKINHO MEU! Essa eu não esperava!',
      'Nossa senhora, bicho! Olha isso!',
    ],
    feliz: [
      'OLOKINHO MEU! Valeu pelo carinho, bicho!',
      'Acertou na mosca, meu! Show de bola!',
      'Aí você deu aula, bicho! Parabéns!',
    ],
    animado: [
      'QUEM SABE FAZ AO VIVO, BICHO!!',
      'É BRINCADEIRA, MEU! Tá voando baixo!',
      'SOLTA A VINHETA QUE HOJE TÁ LINDO!',
    ],
    bravo: [
      'ERRROU! Errou feio, errou rude!',
      'Pô meu, para de cutucar que vai dar ruim!',
      'Tá brincando com fogo, bicho!',
    ],
    doidao: [
      'TÁ PEGANDO FOGO, BICHO!!',
      'OLOKINHO MEU, VAI DERRETER A CHURRASQUEIRA!',
      'MEU DEUS DO CÉU, SEGURA ESSA DIGITAÇÃO!',
    ],
    triste: [
      'Pô meu... arquivo confidencial bateu forte hoje...',
      'Ficou sem graça o programa agora, bicho...',
    ],
    tonto: [
      'Eita, meu! Rodou o Domingão inteiro!',
      'Que cacetada, bicho! Tô vendo dois auditórios!',
    ],
    zonzo: [
      'Segura a câmera aí, meu!',
      'Tá balançando tudo no ao vivo, bicho!',
    ],
    pensando: [
      'Ô loco meu... deixa eu analisar esse arquivo confidencial...',
      'Peraí que essa é boa, bicho... tô pensando!',
    ],
  },
  fudencio: {
    digitando: ['Mimimi... lá vem mais serviço...', 'Mimimi... tô só olhando essa bagunça.'],
    clicado: ['Mimimi! Tira o dedo de mim!', 'Mimi... que saco, Conrado...'],
    morgado: ['Mimimi... que tédio mortal...', 'Tô entediado, mimimi...'],
    dormindo: ['Zzz... mimimi... vai trabalhar você...', 'Zzz... mimi...'],
    susto: ['MIMI?! Que susto da porra!', 'Mimimi! Quem mexeu aí?!'],
    surpreso: ['Mimimi?! Sério que deu isso?!', 'Mimi... nem ferrando!'],
    feliz: ['Mimimi... até que eu gostei disso.', 'Mi-mimi! (Até que você é legalzinho!)'],
    animado: ['MIMI-MIMI!', 'Finalmente alguma coisa deu certo!'],
    bravo: ['Mimimi... (Que código bosta, Conrado!)', 'Tô sem paciência hoje, mimimi...'],
    doidao: ['MIMIMIMIMIMI!!', 'Quebrou produção? Problema seu, mimimi!'],
    triste: ['Mimimi... ninguém me entende...', 'Que vida injusta, mimimi...'],
    tonto: ['Mimimi... minha cabeça...', 'Para de clicar, ô!'],
    zonzo: ['Mimi... tá tudo torto...', 'Para de mexer essa tela!'],
    pensando: ['Mimimi... (Isso vai dar merda...)', 'Hmm... mimimi...'],
  },
  manteiga: {
    digitando: [
      'Chega na manteiga derrete!',
      'Atendimento lisinho igual manteiga na chapa!',
      'Tô aqui só deslizando no suporte...',
    ],
    clicado: [
      'Opa! Cuidado que eu sou macio!',
      'Chega na manteiga derrete! Chamou?',
      'Escorreguei no clique! Hehe!',
    ],
    morgado: [
      'Tô ficando molinho aqui de tanto tédio...',
      'Sem calor hoje... tô até durinho na geladeira.',
    ],
    dormindo: [
      'Zzz... dormindo na manteigueira...',
      'Zzz... fresquinho na geladeira...',
    ],
    susto: [
      'EITA! LIGARAM A FRIGIDEIRA?!',
      'OPA! QUASE DERRETI DE SUSTO!',
    ],
    surpreso: [
      'Ô loco! Derreteu geral agora!',
      'Essa esquentou a chapa, hein!',
    ],
    feliz: [
      'Chega na manteiga derrete!',
      'Que carinho cremoso! Valeu!',
      'Tudo lisinho e gostoso hoje!',
    ],
    animado: [
      'CHAPA QUENTE! CHEGA NA MANTEIGA DERRETE!',
      'Hoje a gente desliza em todas as filas!',
    ],
    bravo: [
      'TÁ ME ESQUENTANDO, HEIN?! VOU DERRETER!',
      'Para de apertar que eu amasso!',
    ],
    doidao: [
      'SOCORRO! TÔ DERRETENDO TUDO NA CHAPA!!',
      'CHEGOU NA MANTEIGA DERRETEU DE VEZ!!',
    ],
    triste: [
      'Derreti de tristeza aqui no cantinho...',
      'Ficou tudo seco sem manteiga hoje...',
    ],
    tonto: [
      'Tô virando chantilly de tanto rodar!',
      'Eita! Misturou tudo na tigela!',
    ],
    zonzo: [
      'Balangando igual gelatina de manteiga!',
      'Segura a manteigueira, chefe!',
    ],
    pensando: [
      'Hmm... passando manteiga nessa ideia...',
      'Deixa eu derreter esse problema aqui...',
    ],
  },
  sanguinius: {
    digitando: [
      'Acompanho cada linha com a vigília de Baal.',
      'Nobreza e precisão mantêm o plantão firme.',
    ],
    clicado: [
      'Saudações, irmão de batalha.',
      'Asas firmes — o que exige sua atenção?',
    ],
    feliz: [
      'Uma vitória digna dos Blood Angels.',
      'Que a luz guie este resultado.',
    ],
    animado: [
      'Por Sanguinius e pela IX Legião! Avante!',
      'Hoje o ritmo está à altura dos céus!',
    ],
    bravo: [
      'Não provoque a fúria contida sob este ouro!',
      'Basta de insistência — mantenha a compostura.',
    ],
    doidao: [
      'O SANGUE FERVE! NADA VAI FICAR DE PÉ!',
      'FÚRIA DESATADA NOS CÉUS!',
    ],
    tonto: [
      'Até um primarca sente o giro dos céus...',
      'O horizonte rodou depressa demais.',
    ],
    zonzo: [
      'As correntes de ar balançaram forte agora.',
      'Segure o rumo — o céu girou!',
    ],
    pensando: [
      'Contemplo o futuro antes do próximo passo...',
      'Há um peso maior nesta decisão.',
    ],
    triste: [
      'Mesmo os anjos carregam presságios sombrios...',
      'Um silêncio pesado tomou o salão.',
    ],
    dormindo: [
      'Zzz... repousando as asas por um instante...',
      'Zzz... sonhos dourados sobre Baal...',
    ],
  },
};

export interface FraseDinamicaItem {
  humor?: string;
  texto?: string;
}

const frasesExtrasPorPersonagem: Partial<
  Record<MascotePersonagemId, Partial<Record<MascoteHumor, string[]>>>
> = {};

const ultimaFrase: Record<string, string> = {};

function chaveNormalizada(texto: string): string {
  return texto
    .toLowerCase()
    .replace(/[!?.~…]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizarHumorDinamico(rawHumor: unknown): MascoteHumor {
  const limpo = typeof rawHumor === 'string' ? rawHumor.trim().toLowerCase() : '';
  if (!limpo || limpo === 'normal') return 'digitando';
  if (Object.prototype.hasOwnProperty.call(FRASES_POR_HUMOR, limpo)) {
    return limpo as MascoteHumor;
  }
  return 'digitando';
}

export function registrarFrasesDinamicasPersonagem(
  personagem: MascotePersonagemId,
  itens: readonly FraseDinamicaItem[]
): void {
  const mapa: Partial<Record<MascoteHumor, string[]>> = {};
  const vistosGlobais = new Set<string>();

  const falasBasePersonagem = FALAS_PERSONAGEM[personagem];
  if (falasBasePersonagem) {
    for (const lista of Object.values(falasBasePersonagem)) {
      if (!lista) continue;
      for (const f of lista) vistosGlobais.add(chaveNormalizada(f));
    }
  }

  for (const item of itens) {
    if (!item || typeof item.texto !== 'string') continue;
    const texto = item.texto
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, LIMITE_FRASE_DINAMICA);
    if (!texto) continue;

    const chaveTexto = chaveNormalizada(texto);
    if (!chaveTexto || vistosGlobais.has(chaveTexto)) continue;
    vistosGlobais.add(chaveTexto);

    const humor = normalizarHumorDinamico(item.humor);
    const lista = mapa[humor] ?? [];
    lista.push(texto);
    mapa[humor] = lista;
  }

  frasesExtrasPorPersonagem[personagem] = mapa;
}

export function limparFrasesDinamicasPersonagem(personagem?: MascotePersonagemId): void {
  if (personagem) {
    delete frasesExtrasPorPersonagem[personagem];
    return;
  }
  for (const chave of Object.keys(frasesExtrasPorPersonagem)) {
    delete frasesExtrasPorPersonagem[chave as MascotePersonagemId];
  }
}

export function escolherFrase(
  humor: MascoteHumor,
  personagem?: MascotePersonagemId
): string {
  const humorSeguro = Object.prototype.hasOwnProperty.call(FRASES_POR_HUMOR, humor)
    ? humor
    : 'digitando';
  const especiais = personagem ? FALAS_PERSONAGEM[personagem]?.[humorSeguro] : undefined;
  const extras = personagem
    ? frasesExtrasPorPersonagem[personagem]?.[humorSeguro]
    : undefined;
  const base =
    especiais && especiais.length > 0 ? especiais : FRASES_POR_HUMOR[humorSeguro];
  const opcoes = extras && extras.length > 0 ? [...base, ...extras] : base;

  if (opcoes.length === 0) return 'Tô aqui!';
  if (opcoes.length === 1) return opcoes[0] ?? 'Tô aqui!';

  const chave = `${personagem ?? 'geral'}:${humorSeguro}`;
  let escolhida = opcoes[Math.floor(Math.random() * opcoes.length)] ?? '';
  if (escolhida === ultimaFrase[chave]) {
    escolhida =
      opcoes[(opcoes.indexOf(escolhida) + 1) % opcoes.length] ?? escolhida;
  }
  ultimaFrase[chave] = escolhida;
  return escolhida;
}