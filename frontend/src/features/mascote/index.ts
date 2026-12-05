// frontend\src\features\mascote\index.ts
export { MascoteWidget } from './components/MascoteWidget';
export { MascoteBalao } from './components/balao/MascoteBalao';
export { useMascoteIa } from './hooks/ia/useMascoteIa';
export {
  buscarFrasesIaPersonagem,
  consultarMascoteIa,
  type MascoteCategoriaEvento,
  type RequisicaoConsultaIa,
  type RespostaConsultaIa,
  type RespostaFrasesIa,
} from './services/mascoteApi';
export {
  REGISTRO_PERSONAGENS,
  montarResumoCatalogoParaIa,
  obterDefinicaoPersonagem,
  registrarPersonagemNoFront,
  type DefinicaoPersonagemSaaS,
} from './personagens/registroPersonagens';
export { enviarMensagemMascote, ouvirMensagensMascote } from './utils/mascoteMensagens';
export { lerPrefsMascote, salvarPrefsMascote } from './utils/mascoteStorage';
export * from './types/mascote';