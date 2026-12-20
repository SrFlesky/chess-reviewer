import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { detectInputType } from '../../../shared/utils/detectInputType.js';
import { ANALYSIS_DEPTHS } from '../../analysis/domain/analyzeGame.js';
import { useReviewStore } from '../../game-review/store/reviewStore.js';
import { EXAMPLE_PGN } from '../exampleGame.js';
import { useImportGame } from '../hooks/useImportGame.js';
import './ImportForm.css';

export function ImportForm() {
  const { t } = useTranslation();
  const [input, setInput] = useState('');
  const depth = useReviewStore((s) => s.depth);
  const setDepth = useReviewStore((s) => s.setDepth);
  const { submit, isLoading, error } = useImportGame();
  const detected = detectInputType(input);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (input.trim()) submit(input);
  };

  return (
    <form className="import-form" onSubmit={handleSubmit}>
      <label className="import-form__label" htmlFor="game-input">
        {t('import.label')}
      </label>
      <textarea
        id="game-input"
        className="import-form__input"
        value={input}
        onChange={(event) => setInput(event.target.value)}
        placeholder={t('import.placeholder')}
        rows={5}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
      />
      <div className="import-form__meta">
        {detected && (
          <span className={`import-form__detected import-form__detected--${detected}`}>
            {t(`import.detected.${detected}`)}
          </span>
        )}
        <button type="button" className="import-form__link" onClick={() => setInput(EXAMPLE_PGN)}>
          {t('import.example')}
        </button>
      </div>

      <fieldset className="import-form__depth">
        <legend>{t('import.depth')}</legend>
        {Object.entries(ANALYSIS_DEPTHS).map(([name, value]) => (
          <label key={name} className={depth === value ? 'is-active' : undefined}>
            <input type="radio" name="depth" value={value} checked={depth === value} onChange={() => setDepth(value)} />
            {t(`import.depths.${name}`)} <small>({value})</small>
          </label>
        ))}
      </fieldset>

      {error && (
        <p className="import-form__error" role="alert">
          {t(`errors.${error}`, { defaultValue: t('errors.INTERNAL') })}
        </p>
      )}

      <button type="submit" className="import-form__submit" disabled={isLoading || !input.trim()}>
        {isLoading ? t('import.loading') : t('import.submit')}
      </button>
      <p className="import-form__privacy">{t('import.privacy')}</p>
    </form>
  );
}
