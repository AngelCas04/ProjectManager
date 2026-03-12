import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { useI18n } from '../context/I18nContext';
import { calculateProjectProgress } from '../utils/projects';
import { sanitizeMultilineText, sanitizePlainText, validateTaskForm } from '../utils/security';

const initialTaskForm = {
  title: '',
  description: '',
  assignee: '',
  dueDate: '',
  priority: 'Medium',
  status: 'TODO'
};

export default function ProjectDetailPage() {
  const { projectId } = useParams();
  const { createTask, events, messages, projects, tasks, timeline } = useAppContext();
  const { translate } = useI18n();
  const [form, setForm] = useState(initialTaskForm);
  const [submitted, setSubmitted] = useState(false);

  const project = useMemo(() => projects.find((item) => item.id === projectId), [projectId, projects]);
  const projectTasks = useMemo(() => tasks.filter((task) => task.projectId === projectId), [projectId, tasks]);
  const projectEvents = useMemo(() => events.filter((event) => event.projectId === projectId), [events, projectId]);
  const projectMessages = useMemo(() => messages.filter((message) => message.projectId === projectId), [messages, projectId]);
  const projectTimeline = useMemo(() => timeline.filter((entry) => entry.projectId === projectId), [projectId, timeline]);
  const progress = useMemo(() => calculateProjectProgress(tasks, projectId), [projectId, tasks]);
  const errors = useMemo(() => validateTaskForm({ ...form, projectId }), [form, projectId]);

  if (!project) {
    return (
      <section className="page-panel empty-state">
        <p className="eyebrow">{translate('Not found')}</p>
        <h2>{translate('That project route does not exist.')}</h2>
        <Link to="/app/projects" className="primary-button link-button">
          {translate('Back to projects')}
        </Link>
      </section>
    );
  }

  function updateField(name, value) {
    setForm((current) => ({
      ...current,
      [name]: name === 'description' ? sanitizeMultilineText(value) : sanitizePlainText(value)
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);

    if (Object.keys(errors).length > 0) {
      return;
    }

    createTask({ ...form, projectId });
    setForm(initialTaskForm);
    setSubmitted(false);
  }

  return (
    <div className="page-stack">
      <section className="hero-surface compact-hero">
        <div>
          <p className="eyebrow">{project.code}</p>
          <h1>{translate(project.name)}</h1>
          <p className="body-copy hero-copy">{translate(project.summary)}</p>
        </div>

        <div className="hero-actions project-links">
          <Link to={`/app/board?project=${project.id}`} className="primary-button link-button">
            {translate('Open board')}
          </Link>
          <Link to={`/app/chat?project=${project.id}`} className="ghost-button link-button">
            {translate('Open chat')}
          </Link>
          <Link to={`/app/calendar?project=${project.id}`} className="ghost-button link-button">
            {translate('Open calendar')}
          </Link>
        </div>
      </section>

      <section className="metric-grid">
        <article className="metric-card glass-card">
          <span>{translate('Lead')}</span>
          <strong>{project.lead}</strong>
          <p className="body-copy">{translate('Primary owner for approvals and direction.')}</p>
        </article>
        <article className="metric-card glass-card">
          <span>{translate('Progress')}</span>
          <strong>{progress}%</strong>
          <p className="body-copy">{translate('Calculated from DONE tasks in this project route.')}</p>
        </article>
        <article className="metric-card glass-card">
          <span>{translate('Classification')}</span>
          <strong>{translate(project.classification)}</strong>
          <p className="body-copy">{translate('Visibility level expected from the backend permission layer.')}</p>
        </article>
        <article className="metric-card glass-card">
          <span>{translate('Members')}</span>
          <strong>{project.members}</strong>
          <p className="body-copy">{translate('Assigned operators and delivery specialists.')}</p>
        </article>
      </section>

      <section className="two-column-grid align-start-grid">
        <article className="page-panel">
          <div className="panel-headline">
            <div>
              <p className="eyebrow">{translate('Tasks')}</p>
              <h2>{translate('Project board summary')}</h2>
            </div>
          </div>
          <div className="card-list">
            {projectTasks.map((task) => (
              <article key={task.id} className="detail-card">
                <div className="detail-card-top">
                  <span className="tag">{translate(task.status)}</span>
                  <span className="task-priority">{translate(task.priority)}</span>
                </div>
                <h3>{task.title}</h3>
                <p className="body-copy">{task.description}</p>
                <div className="project-meta-grid">
                  <span>{task.assignee}</span>
                  <span>{task.dueDate}</span>
                </div>
              </article>
            ))}
          </div>
        </article>

        <article className="page-panel sticky-panel">
          <div className="panel-headline">
            <div>
              <p className="eyebrow">{translate('Quick task')}</p>
              <h2>{translate('Add a new task')}</h2>
            </div>
          </div>

          <form className="form-stack" onSubmit={handleSubmit}>
            <label className="field">
              {translate('Title')}
              <input value={form.title} onChange={(event) => updateField('title', event.target.value)} />
              {submitted && errors.title ? <span className="field-error">{translate(errors.title)}</span> : null}
            </label>

            <label className="field">
              {translate('Description')}
              <textarea rows="4" value={form.description} onChange={(event) => updateField('description', event.target.value)} />
            </label>

            <div className="form-row">
              <label className="field">
                {translate('Assignee')}
                <input value={form.assignee} onChange={(event) => updateField('assignee', event.target.value)} />
                {submitted && errors.assignee ? <span className="field-error">{translate(errors.assignee)}</span> : null}
              </label>

              <label className="field">
                {translate('Due date')}
                <input type="date" value={form.dueDate} onChange={(event) => updateField('dueDate', event.target.value)} />
                {submitted && errors.dueDate ? <span className="field-error">{translate(errors.dueDate)}</span> : null}
              </label>
            </div>

            <div className="form-row">
              <label className="field">
                {translate('Priority')}
                <select value={form.priority} onChange={(event) => updateField('priority', event.target.value)}>
                  <option value="Low">{translate('Low')}</option>
                  <option value="Medium">{translate('Medium')}</option>
                  <option value="High">{translate('High')}</option>
                  <option value="Critical">{translate('Critical')}</option>
                </select>
              </label>

              <label className="field">
                {translate('Status')}
                <select value={form.status} onChange={(event) => updateField('status', event.target.value)}>
                  <option value="TODO">{translate('TODO')}</option>
                  <option value="IN_PROGRESS">{translate('IN_PROGRESS')}</option>
                  <option value="DONE">{translate('DONE')}</option>
                </select>
              </label>
            </div>

            <button type="submit" className="primary-button block-button">
              {translate('Add task to project')}
            </button>
          </form>
        </article>
      </section>

      <section className="three-column-grid">
        <article className="page-panel">
          <div className="panel-headline">
            <div>
              <p className="eyebrow">{translate('Schedule')}</p>
              <h2>{translate('Upcoming events')}</h2>
            </div>
          </div>
          <div className="timeline-list compact-list">
            {projectEvents.map((event) => (
              <div key={event.id} className="timeline-item compact-item">
                <strong>{event.date}</strong>
                <div>
                  <h3>{event.title}</h3>
                  <p className="body-copy">
                    {event.time} · {event.type}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="page-panel">
          <div className="panel-headline">
            <div>
              <p className="eyebrow">{translate('Chat preview')}</p>
              <h2>{translate('Recent messages')}</h2>
            </div>
          </div>
          <div className="card-list compact-card-list">
            {projectMessages.map((message) => (
              <article key={message.id} className="detail-card">
                <div className="detail-card-top">
                  <span className="tag">{message.author}</span>
                  <span>{message.time}</span>
                </div>
                <p className="body-copy">{message.text}</p>
              </article>
            ))}
          </div>
        </article>

        <article className="page-panel">
          <div className="panel-headline">
            <div>
              <p className="eyebrow">{translate('Timeline')}</p>
              <h2>{translate('Recent activity')}</h2>
            </div>
          </div>
          <div className="timeline-list compact-list">
            {projectTimeline.map((entry) => (
              <div key={entry.id} className="timeline-item compact-item">
                <strong>{entry.scope}</strong>
                <div>
                  <h3>{entry.description}</h3>
                  <p className="body-copy">
                    {entry.date} · {entry.actor}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}
