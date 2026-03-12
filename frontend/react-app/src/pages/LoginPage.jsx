import { motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { useI18n } from '../context/I18nContext';
import { staggerItem, staggerParent } from '../utils/motion';
import { sanitizeMultilineText, sanitizePlainText, validateCredentials } from '../utils/security';

const initialForm = {
  mode: 'login',
  name: '',
  email: 'valeria.ruiz@acme.dev',
  password: 'SecurePass123!'
};

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn, registerAccount, workspaceHighlights } = useAppContext();
  const { language, toggleLanguage, translate } = useI18n();
  const [form, setForm] = useState(initialForm);
  const [submitted, setSubmitted] = useState(false);

  const errors = useMemo(() => validateCredentials(form), [form]);
  const destination = location.state?.from?.pathname || '/app/overview';

  function updateField(name, value) {
    setForm((current) => ({
      ...current,
      [name]: name === 'password' ? value.trim() : sanitizePlainText(value)
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);

    if (Object.keys(errors).length > 0) {
      return;
    }

    if (form.mode === 'register') {
      registerAccount(form);
    } else {
      signIn(form);
    }

    navigate(destination, { replace: true });
  }

  function enterDemoWorkspace() {
    signIn(initialForm);
    navigate('/app/overview', { replace: true });
  }

  return (
    <div className="auth-shell">
      <motion.section className="auth-brand-panel" initial={{ opacity: 0, x: -26 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.45 }}>
        <div className="auth-brand-copy">
          <p className="eyebrow">Enterprise frontend</p>
          <h1>{translate('Build, track and secure every project through a real routed interface.')}</h1>
          <p className="body-copy muted-on-dark">
            {translate('This frontend is shaped for React routing, clean state transitions and a backend-ready security posture.')}
          </p>
        </div>

        <div className="language-switch hero-language-switch" role="group" aria-label="Language switcher">
          <button type="button" className={language === 'es' ? 'language-pill active' : 'language-pill'} onClick={() => toggleLanguage('es')}>
            ES
          </button>
          <button type="button" className={language === 'en' ? 'language-pill active' : 'language-pill'} onClick={() => toggleLanguage('en')}>
            EN
          </button>
        </div>

        <motion.div className="auth-highlight-list" variants={staggerParent} initial="initial" animate="animate">
          {workspaceHighlights.map((item) => (
            <motion.article key={item} className="glass-card dark-glass" variants={staggerItem} whileHover={{ y: -4, scale: 1.01 }}>
              <strong>{translate(item)}</strong>
            </motion.article>
          ))}
        </motion.div>

        <div className="auth-note-block">
          <p className="eyebrow">{translate('Demo access')}</p>
          <p className="body-copy muted-on-dark">
            {translate('The fields are prefilled so you can reach the routed workspace immediately.')}
          </p>
          <button type="button" className="primary-button" onClick={enterDemoWorkspace}>
            {translate('Enter demo workspace')}
          </button>
        </div>
      </motion.section>

      <motion.section className="auth-form-panel" initial={{ opacity: 0, x: 26 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.45, delay: 0.05 }}>
        <div className="panel-headline">
          <div>
            <p className="eyebrow">{translate('Protected access')}</p>
            <h2>{translate(form.mode === 'login' ? 'Sign in to the control room' : 'Register a new project identity')}</h2>
          </div>
          <button
            type="button"
            className="ghost-button"
            onClick={() => {
              setForm((current) => ({
                ...current,
                mode: current.mode === 'login' ? 'register' : 'login',
                name: ''
              }));
              setSubmitted(false);
            }}
          >
            {translate(form.mode === 'login' ? 'Create account' : 'Use existing access')}
          </button>
        </div>

        <form className="auth-grid" onSubmit={handleSubmit}>
          {form.mode === 'register' ? (
            <label className="field">
              {translate('Full name')}
              <input
                name="name"
                value={form.name}
                onChange={(event) => updateField('name', event.target.value)}
                autoComplete="name"
                maxLength="60"
              />
              {submitted && errors.name ? <span className="field-error">{translate(errors.name)}</span> : null}
            </label>
          ) : null}

          <label className="field">
            {translate('Corporate email')}
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={(event) => updateField('email', event.target.value)}
              autoComplete="username"
              inputMode="email"
            />
            {submitted && errors.email ? <span className="field-error">{translate(errors.email)}</span> : null}
          </label>

          <label className="field">
            {translate('Password')}
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={(event) => updateField('password', event.target.value)}
              autoComplete={form.mode === 'login' ? 'current-password' : 'new-password'}
            />
            {submitted && errors.password ? <span className="field-error">{translate(errors.password)}</span> : null}
          </label>

          <button type="submit" className="primary-button block-button">
            {translate(form.mode === 'login' ? 'Open workspace' : 'Create protected account')}
          </button>
        </form>

        <div className="signal-row">
          {['HttpOnly cookies', 'Short lived JWT', 'Refresh rotation', 'Audit ready UI'].map((item) => (
            <span key={item} className="tag subtle-tag">
              {translate(sanitizeMultilineText(item))}
            </span>
          ))}
        </div>
      </motion.section>
    </div>
  );
}
