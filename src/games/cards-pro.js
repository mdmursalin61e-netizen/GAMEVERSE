import { mountGame as baseCards } from './cards.js';
export function mountGame(stage, ctxApi) {
  return baseCards(stage, ctxApi, { isPlus: true });
}