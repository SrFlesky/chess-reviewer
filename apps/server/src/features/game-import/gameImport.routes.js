import { Router } from 'express';

/** POST /api/games/import  { input: "<url or pgn>" }  →  { game } */
export function createGameImportRouter({ service }) {
  const router = Router();
  router.post('/import', async (req, res, next) => {
    try {
      const game = await service.importGame(req.body?.input);
      res.json({ game });
    } catch (error) {
      next(error);
    }
  });
  return router;
}
