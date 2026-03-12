import { motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { useI18n } from '../context/I18nContext';
import { staggerItem, staggerParent } from '../utils/motion';
import { normalizeEmail, sanitizePlainText, toInitials } from '../utils/security';

function formatSessionDate(timestamp) {
  if (!timestamp) {
    return '-';
  }

  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(timestamp));
}

export default function ProfilePage() {
  const { currentUser, session, updateProfile } = useAppContext();
  const { translate } = useI18n();
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    team: currentUser?.team || '',
    role: currentUser?.role || 'Miembro del proyecto'
  });

  useEffect(() => {
    setForm({
      name: currentUser?.name || '',
      email: currentUser?.email || '',
      team: currentUser?.team || '',
      role: currentUser?.role || 'Miembro del proyecto'
    });
  }, [currentUser]);

  const sessionInfo = useMemo(
    () => ({
      sessionId: session?.id || '-',
      issuedAt: formatSessionDate(session?.issuedAt),
      initials: toInitials(form.name)
    }),
    [form.name, session?.id, session?.issuedAt]
  );

  function updateField(name, value) {
    setForm((current) => ({
      ...current,
      [name]: name === 'email' ? normalizeEmail(value) : sanitizePlainText(value)
    }));
    setSaved(false);
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!form.name || !form.email || !form.team) {
      return;
    }

    updateProfile(form);
    setSaved(true);
  }

  return (
    <motion.div className="page-stack" variants={staggerParent} initial="initial" animate="animate">
      <motion.section className="hero-surface compact-hero" variants={staggerItem}>
        <div>
          <p className="eyebrow">{translate('Profile')}</p>
          <h1>{translate('Profile settings')}</h1>
          <p className="body-copy hero-copy">
            {translate('View your session identity and edit profile data used by the workspace.')}
          </p>
        </div>
        <div className="hero-actions profile-chip-group">
          <span className="tag">{translate('Session')}: {sessionInfo.sessionId}</span>
          <span className="tag">{translate('Issued at')}: {sessionInfo.issuedAt}</span>
        </div>
      </motion.section>

      <section className="profile-layout">
        <motion.article className="page-panel profile-card-panel" variants={staggerItem}>
          <div className="profile-avatar">{sessionInfo.initials}</div>
          <h2>{form.name || translate('Workspace User')}</h2>
          <p className="body-copy">{form.role}</p>
          <dl className="profile-list">
            <div>
              <dt>{translate('Corporate email')}</dt>
              <dd>{form.email || '-'}</dd>
            </div>
            <div>
              <dt>{translate('Team')}</dt>
              <dd>{form.team || '-'}</dd>
            </div>
            <div>
              <dt>{translate('Session')}</dt>
              <dd>{sessionInfo.sessionId}</dd>
            </div>
            <div>
              <dt>{translate('Issued at')}</dt>
              <dd>{sessionInfo.issuedAt}</dd>
            </div>
          </dl>
        </motion.article>

        <motion.article className="page-panel" variants={staggerItem}>
          <div className="panel-headline">
            <div>
              <p className="eyebrow">{translate('Edit profile')}</p>
              <h2>{translate('Update your workspace identity')}</h2>
            </div>
          </div>

          <form className="form-stack" onSubmit={handleSubmit}>
            <label className="field">
              {translate('Full name')}
              <input value={form.name} onChange={(event) => updateField('name', event.target.value)} maxLength="60" required />
            </label>

            <label className="field">
              {translate('Corporate email')}
              <input type="email" value={form.email} onChange={(event) => updateField('email', event.target.value)} required />
            </label>

            <label className="field">
              {translate('Team')}
              <input value={form.team} onChange={(event) => updateField('team', event.target.value)} maxLength="60" required />
            </label>

            <label className="field">
              {translate('Role')}
              <select value={form.role} onChange={(event) => updateField('role', event.target.value)}>
                <option value="Administrador">{translate('Administrador')}</option>
                <option value="Miembro del proyecto">{translate('Miembro del proyecto')}</option>
              </select>
            </label>

            <div className="profile-actions">
              <button type="submit" className="primary-button">
                {translate('Save profile')}
              </button>
              {saved ? <span className="save-badge">{translate('Profile saved')}</span> : null}
            </div>
          </form>
        </motion.article>
      </section>
    </motion.div>
  );
}
