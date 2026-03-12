import { useDeferredValue, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { useI18n } from '../context/I18nContext';
import { calculateProjectProgress } from '../utils/projects';
import { sanitizeMultilineText, sanitizePlainText, validateProjectForm } from '../utils/security';

const initialProjectForm = {
  name: '',
  domain: 'Platform',
  summary: '',
  lead: '',
  risk: 'Medium',
  classification: 'Restricted',
  dueDate: ''
};

export default function ProjectsPage() {
  const navigate = useNavigate();
  const { createProject, projects, tasks } = useAppContext();
  const { translate } = useI18n();
  const [query, setQuery] = useState('');
  const [form, setForm] = useState(initialProjectForm);
  const [submitted, setSubmitted] = useState(false);

  const deferredQuery = useDeferredValue(query);
  const errors = useMemo(() => validateProjectForm(form), [form]);

  const filteredProjects = useMemo(() => {
    const normalized = deferredQuery.toLowerCase().trim();

    return projects
      .filter((project) => {
        if (!normalized) {
          return true;
        }

        return [project.name, project.domain, project.risk, project.code]
          .join(' ')
          .toLowerCase()
          .includes(normalized);
      })
      .map((project) => ({
        ...project,
        progress: calculateProjectProgress(tasks, project.id)
      }));
  }, [deferredQuery, projects, tasks]);

  function updateField(name, value) {
    setForm((current) => ({
      ...current,
      [name]: name === 'summary' ? sanitizeMultilineText(value) : sanitizePlainText(value)
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);

    if (Object.keys(errors).length > 0) {
      return;
    }

    const projectId = createProject(form);
    setForm(initialProjectForm);
    setSubmitted(false);
    navigate(`/app/projects/${projectId}`);
  }

  return (
    <div className="page-stack">
      <section className="two-column-grid align-start-grid">
        <article className="page-panel">
          <div className="panel-headline">
            <div>
              <p className="eyebrow">{translate('Portfolio search')}</p>
              <h2>{translate('All routed project screens')}</h2>
            </div>
          </div>

          <label className="field search-field">
            {translate('Search projects')}
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={translate('Search by code, domain or risk')} />
          </label>

          <div className="card-list">
            {filteredProjects.map((project) => (
              <Link key={project.id} to={`/app/projects/${project.id}`} className="detail-card link-card">
                <div className="detail-card-top">
                  <span className="tag">{project.code}</span>
                  <span className="risk-pill">{translate(project.risk)}</span>
                </div>
                <h3>{translate(project.name)}</h3>
                <p className="body-copy">{translate(project.summary)}</p>
                <div className="project-meta-grid">
                  <span>{project.lead}</span>
                  <span>{project.dueDate}</span>
                </div>
                <div className="progress-rail">
                  <span style={{ width: `${project.progress}%` }} />
                </div>
              </Link>
            ))}
          </div>
        </article>

        <article className="page-panel sticky-panel">
          <div className="panel-headline">
            <div>
              <p className="eyebrow">{translate('Create project')}</p>
              <h2>{translate('Launch a new delivery track')}</h2>
            </div>
          </div>

          <form className="form-stack" onSubmit={handleSubmit}>
            <label className="field">
              {translate('Project name')}
              <input value={form.name} onChange={(event) => updateField('name', event.target.value)} />
              {submitted && errors.name ? <span className="field-error">{translate(errors.name)}</span> : null}
            </label>

            <label className="field">
              {translate('Domain')}
              <input value={form.domain} onChange={(event) => updateField('domain', event.target.value)} />
            </label>

            <label className="field">
              {translate('Lead')}
              <input value={form.lead} onChange={(event) => updateField('lead', event.target.value)} />
              {submitted && errors.lead ? <span className="field-error">{translate(errors.lead)}</span> : null}
            </label>

            <div className="form-row">
              <label className="field">
                {translate('Risk')}
                <select value={form.risk} onChange={(event) => updateField('risk', event.target.value)}>
                  <option value="Low">{translate('Low')}</option>
                  <option value="Medium">{translate('Medium')}</option>
                  <option value="High">{translate('High')}</option>
                </select>
              </label>

              <label className="field">
                {translate('Classification')}
                <select value={form.classification} onChange={(event) => updateField('classification', event.target.value)}>
                  <option value="Internal">{translate('Internal')}</option>
                  <option value="Restricted">{translate('Restricted')}</option>
                  <option value="Confidential">{translate('Confidential')}</option>
                </select>
              </label>
            </div>

            <label className="field">
              {translate('Summary')}
              <textarea rows="5" value={form.summary} onChange={(event) => updateField('summary', event.target.value)} />
              {submitted && errors.summary ? <span className="field-error">{translate(errors.summary)}</span> : null}
            </label>

            <label className="field">
              {translate('Target date')}
              <input type="date" value={form.dueDate} onChange={(event) => updateField('dueDate', event.target.value)} />
              {submitted && errors.dueDate ? <span className="field-error">{translate(errors.dueDate)}</span> : null}
            </label>

            <button type="submit" className="primary-button block-button">
              {translate('Create project route')}
            </button>
          </form>
        </article>
      </section>
    </div>
  );
}
