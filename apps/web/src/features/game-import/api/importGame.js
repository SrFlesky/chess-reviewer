import { postJson } from '../../../shared/api/httpClient.js';

/** @returns {Promise<object>} normalized game DTO from the server */
export async function importGame(input) {
  const { game } = await postJson('/games/import', { input });
  return game;
}
