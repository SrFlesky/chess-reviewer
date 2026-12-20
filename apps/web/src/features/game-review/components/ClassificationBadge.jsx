import { useTranslation } from 'react-i18next';
import { CLASSIFICATION_STYLES } from '../config/classificationStyles.js';
import './ClassificationBadge.css';

export function ClassificationBadge({ classification, size = 'md' }) {
  const { t } = useTranslation();
  const style = CLASSIFICATION_STYLES[classification];
  if (!style) return null;
  return (
    <span
      className={`classification-badge classification-badge--${size}`}
      style={{ backgroundColor: style.color }}
      title={t(`classification.${classification}`)}
      aria-label={t(`classification.${classification}`)}
    >
      {style.symbol}
    </span>
  );
}
