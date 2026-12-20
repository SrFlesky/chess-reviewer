import { useReviewStore } from '../../game-review/store/reviewStore.js';
import { importGame } from '../api/importGame.js';

/** Import flow: server fetch → store. Errors become translatable codes. */
export function useImportGame() {
  const status = useReviewStore((s) => s.status);
  const error = useReviewStore((s) => s.error);

  const submit = async (input) => {
    const { startImport, loadGame, failImport } = useReviewStore.getState();
    startImport();
    try {
      loadGame(await importGame(input));
    } catch (err) {
      failImport(err.code ?? 'INTERNAL');
    }
  };

  return { submit, isLoading: status === 'importing', error: status === 'error' ? error : null };
}
