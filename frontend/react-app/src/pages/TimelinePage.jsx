import { useDeferredValue, useMemo, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { useI18n } from '../context/I18nContext';

export default function TimelinePage() {
  const { projects, timeline } = useAppContext();
  const { translate } = useI18n();
  const [query, setQuery] = useState('');
  const [projectId, setProjectId] = useState('all');
  const deferredQuery = useDeferredValue(query);

  const visibleEntries = useMemo(() => {
    const normalized = deferredQuery.toLowerCase().trim();

    return timeline.filter((entry) => {
      const matchesProject = projectId === 'all' || entry.projectId === projectId;
      const matchesQuery =
        !normalized ||
        [entry.scope, entry.actor, entry.description, entry.date].join(' ').toLowerCase().includes(normalized);

      return matchesProject && matchesQuery;
    });
  }, [deferredQuery, projectId, timeline]);

  return (
    <div className="page-stack">
      <section className="page-panel">
        <div className="panel-headline">
          <div>
            <p className="eyebrow">{translate('Audit trail')}</p>
            <h2>{translate('Filter by project, actor or event type')}</h2>
          </div>
        </div>

        <div className="filter-bar">
          <label className="field compact-field wide-field">
            {translate('Search timeline')}
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={translate('Search scope, actor or description')} />
          </label>

          <label className="field compact-field wide-field">
            {translate('Project scope')}
            <select value={projectId} onChange={(event) => setProjectId(event.target.value)}>
              <option value="all">{translate('All projects')}</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {translate(project.name)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="timeline-list long-list">
          {visibleEntries.map((entry) => (
            <article key={entry.id} className="timeline-item extended-item">
              <strong>{translate(entry.scope)}</strong>
              <div>
                <h3>{entry.description}</h3>
                <p className="body-copy">
                  {entry.date} · {entry.actor}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
