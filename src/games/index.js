import { createGame as cards } from "./cards.js";
import { createGame as flight } from "./flight.js";
import { createGame as gems } from "./gems.js";
import { createGame as symbols } from "./symbols.js";
import { createGame as reflex } from "./reflex.js";
import { createGame as cardsPro } from "./cards-pro.js";
import { createGame as maze } from "./maze.js";
import { createGame as ball } from "./ball.js";
import { createGame as wheel } from "./wheel.js";
import { createGame as fishing } from "./fishing.js";

export const GAME_MODULES = {
  cards, flight, gems, symbols, reflex, "cards-pro": cardsPro, maze, ball, wheel, fishing
};
export function createGame(id) {
  const factory = GAME_MODULES[id];
  if (typeof factory !== "function") throw new Error("Unknown game: " + id);
  return factory();
}
