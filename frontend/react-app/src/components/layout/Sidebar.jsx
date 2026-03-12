import { motion } from 'framer-motion';
import { NavLink } from 'react-router-dom';
import { useI18n } from '../../context/I18nContext';
import { staggerItem, staggerParent } from '../../utils/motion';

const navItems = [
  { to: '/app/overview', label: 'Overview', caption: 'Control room' },
  { to: '/app/projects', label: 'Projects', caption: 'Portfolio' },
  { to: '/app/board', label: 'Board', caption: 'Kanban' },
  { to: '/app/calendar', label: 'Calendar', caption: 'Agenda' },
  { to: '/app/chat', label: 'Chat', caption: 'Realtime' },
  { to: '/app/timeline', label: 'Timeline', caption: 'Audit trail' },
  { to: '/app/profile', label: 'Profile', caption: 'Session' },
  { to: '/app/security', label: 'Security', caption: 'Hardening' }
];

export function Sidebar({ currentUser, isOpen, onClose }) {
  const { translate } = useI18n();

  return (
    <motion.aside
      className={isOpen ? 'shell-sidebar open' : 'shell-sidebar'}
      initial={{ opacity: 0, x: -24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="brand-block">
        <p className="eyebrow">{translate('Project Manager Platform')}</p>
        <h1>{translate('Operational command center for secure product teams.')}</h1>
        <p className="body-copy muted-on-dark">
          {translate('Routing, collaboration, planning and security posture in a single frontend shell.')}
        </p>
      </div>

      <motion.nav className="sidebar-nav" aria-label={translate('Open menu')} variants={staggerParent} initial="initial" animate="animate">
        {navItems.map((item) => (
          <motion.div key={item.to} variants={staggerItem}>
            <NavLink
              to={item.to}
              className={({ isActive }) => (isActive ? 'sidebar-link active' : 'sidebar-link')}
              onClick={onClose}
            >
              <strong>{translate(item.label)}</strong>
              <span>{translate(item.caption)}</span>
            </NavLink>
          </motion.div>
        ))}
      </motion.nav>

      <div className="sidebar-footer">
        <div className="user-badge">{currentUser?.initials || 'PM'}</div>
        <div>
          <strong>{currentUser?.name || translate('Workspace User')}</strong>
          <p>{translate(currentUser?.role || 'Protected session')}</p>
          <span>{translate(currentUser?.team || 'Zero Trust Workspace')}</span>
        </div>
      </div>
    </motion.aside>
  );
}
