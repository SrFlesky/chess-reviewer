import { useTranslation } from 'react-i18next';
import { Icon } from '../../../shared/ui/Icon.jsx';
import { useMoveNavigation } from '../hooks/useMoveNavigation.js';
import './NavigationControls.css';

export function NavigationControls() {
  const { t } = useTranslation();
  const nav = useMoveNavigation();

  const buttons = [
    { label: t('nav.first'), icon: 'first', onClick: nav.first, disabled: !nav.canGoBack },
    { label: t('nav.prev'), icon: 'prev', onClick: nav.prev, disabled: !nav.canGoBack },
    {
      label: nav.isPlaying ? t('nav.pause') : t('nav.play'),
      icon: nav.isPlaying ? 'pause' : 'play',
      onClick: nav.togglePlay,
      disabled: !nav.canGoForward && !nav.isPlaying,
    },
    { label: t('nav.next'), icon: 'next', onClick: nav.next, disabled: !nav.canGoForward, primary: true },
    { label: t('nav.last'), icon: 'last', onClick: nav.last, disabled: !nav.canGoForward },
  ];

  return (
    <nav className="nav-controls" aria-label="Move navigation">
      {buttons.map((button) => (
        <button
          key={button.label}
          type="button"
          className={`nav-controls__button ${button.primary ? 'nav-controls__button--primary' : ''}`}
          onClick={button.onClick}
          disabled={button.disabled}
          aria-label={button.label}
          title={button.label}
        >
          <Icon name={button.icon} />
        </button>
      ))}
    </nav>
  );
}
