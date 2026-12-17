// Caminho: frontend/src/features/mascote/utils/areaInterativa.ts
import widgetStyles from '../styles/widget.module.css';

const SELETOR_INTERATIVO = [
  'button',
  'a',
  'input',
  'label',
  '[data-mascote-balao="true"]',
  '[data-mascote-bloqueia-drag="true"]',
  `.${widgetStyles.palco}`,
].join(', ');

/** true quando o elemento faz parte do mascote (e não da área transparente) */
export const ehAreaInterativa = (alvo: EventTarget | null): boolean =>
  alvo instanceof Element && alvo.closest(SELETOR_INTERATIVO) !== null;
