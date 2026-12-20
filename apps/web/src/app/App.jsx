import { useTranslation } from 'react-i18next';
import { ImportForm } from '../features/game-import/components/ImportForm.jsx';
import { ReviewPage } from '../features/game-review/components/ReviewPage.jsx';
import { useReviewStore } from '../features/game-review/store/reviewStore.js';
import { ErrorBoundary } from '../shared/ui/ErrorBoundary.jsx';
import { LanguageSwitcher } from '../shared/ui/LanguageSwitcher.jsx';
import './App.css';

export function App() {
  const { t } = useTranslation();
  const hasGame = useReviewStore((s) => Boolean(s.game));
  const reset = useReviewStore((s) => s.reset);

  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">
          <span aria-hidden="true">♞</span>
          <span className="app__title-text">{t('app.title')}</span>
        </h1>
        <div className="app__actions">
          {hasGame && (
            <button type="button" className="app__new" onClick={reset}>
              {t('app.newGame')}
            </button>
          )}
          <LanguageSwitcher />
        </div>
      </header>
      <main className="app__main">
        {hasGame ? (
          <ErrorBoundary fallback={<p className="app__tagline">{t('errors.INTERNAL')}</p>}>
            <ReviewPage />
          </ErrorBoundary>
        ) : (
          <>
            <p className="app__tagline">{t('app.tagline')}</p>
            <ImportForm />
          </>
        )}
      </main>
    </div>
  );
}
