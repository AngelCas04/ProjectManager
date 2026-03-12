import { motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { useI18n } from '../../context/I18nContext';
import { createSessionNotice } from '../../utils/security';

const pageMeta = {
  '/app/overview': {
    title: 'Workspace overview',
    description: 'See project pulse, due work and security signals at a glance.'
  },
  '/app/projects': {
    title: 'Project portfolio',
    description: 'Create and inspect delivery tracks with permissions and ownership.'
  },
  '/app/board': {
    title: 'Kanban board',
    description: 'Move work across statuses and create new tasks without leaving the page.'
  },
  '/app/calendar': {
    title: 'Calendar',
    description: 'Coordinate deliveries, reviews and internal meetings.'
  },
  '/app/chat': {
    title: 'Team chat',
    description: 'Project conversations stay isolated and ready for backend websocket wiring.'
  },
  '/app/timeline': {
    title: 'Version timeline',
    description: 'Every important action appears in an auditable feed.'
  },
  '/app/security': {
    title: 'Security posture',
    description: 'Frontend hardening, pentest assumptions and threat coverage.'
  },
  '/app/profile': {
    title: 'Profile settings',
    description: 'View your session identity and edit profile data used by the workspace.'
  }
};

function resolvePageMeta(pathname) {
  if (pathname.startsWith('/app/projects/')) {
    return {
      title: 'Project detail',
      description: 'Inspect one initiative, its tasks, schedule and recent activity.'
    };
  }

  return pageMeta[pathname] || pageMeta['/app/overview'];
}

export function Topbar({ onToggleNavigation, onSignOut, currentUser }) {
  const location = useLocation();
  const { language, toggleLanguage, translate } = useI18n();
  const meta = resolvePageMeta(location.pathname);

  return (
    <motion.header
      className="topbar"
      initial={{ opacity: 0, y: -18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="topbar-main">
        <button type="button" className="menu-toggle" onClick={onToggleNavigation} aria-label={translate('Open menu')}>
          <span />
          <span />
          <span />
        </button>
        <div>
          <p className="eyebrow">{translate('Security by Design')}</p>
          <h2>{translate(meta.title)}</h2>
          <p className="body-copy">{translate(meta.description)}</p>
        </div>
      </div>

      <div className="topbar-actions">
        <div className="language-switch" role="group" aria-label="Language switcher">
          <button
            type="button"
            className={language === 'es' ? 'language-pill active' : 'language-pill'}
            onClick={() => toggleLanguage('es')}
          >
            ES
          </button>
          <button
            type="button"
            className={language === 'en' ? 'language-pill active' : 'language-pill'}
            onClick={() => toggleLanguage('en')}
          >
            EN
          </button>
        </div>
        <div className="session-chip" role="status" aria-live="polite">
          {translate(createSessionNotice())}
        </div>
        <div className="session-user">
          <strong>{currentUser?.email || translate('No active identity')}</strong>
          <button type="button" className="ghost-button" onClick={onSignOut}>
            {translate('Sign out')}
          </button>
        </div>
      </div>
    </motion.header>
  );
}
