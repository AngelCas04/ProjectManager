import { motion } from 'framer-motion';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { useI18n } from '../context/I18nContext';
import { floatingCard, staggerItem, staggerParent } from '../utils/motion';
import { calculateProjectProgress } from '../utils/projects';

function sortByDate(values) {
  return [...values].sort((left, right) => left.dueDate.localeCompare(right.dueDate));
}

export default function OverviewPage() {
  const { accessFeed, events, projects, tasks, timeline } = useAppContext();
  const { translate } = useI18n();

  const metrics = useMemo(() => {
    const completedTasks = tasks.filter((task) => task.status === 'DONE').length;
    const inProgressTasks = tasks.filter((task) => task.status === 'IN_PROGRESS').length;
    const dueSoonTasks = sortByDate(tasks.filter((task) => task.status !== 'DONE')).slice(0, 4);
    const avgProgress = Math.round(
      projects.reduce((total, project) => total + calculateProjectProgress(tasks, project.id), 0) /
        projects.length
    );

    return {
      activeProjects: projects.length,
      completedTasks,
      inProgressTasks,
      avgProgress,
      dueSoonTasks
    };
  }, [projects, tasks]);

  const projectPulse = useMemo(
    () =>
      projects.map((project) => ({
        ...project,
        progress: calculateProjectProgress(tasks, project.id)
      })),
    [projects, tasks]
  );

  return (
    <motion.div className="page-stack" variants={staggerParent} initial="initial" animate="animate">
      <motion.section className="hero-surface" variants={staggerItem}>
        <div>
          <p className="eyebrow">{translate('Operational pulse')}</p>
          <h1>{translate('Every critical stream of work is visible, routed and ready for secure backend integration.')}</h1>
          <p className="body-copy hero-copy">
            {translate('Move from portfolio planning to day level execution through real screens instead of one long landing page.')}
          </p>
        </div>

        <div className="hero-actions">
          <Link to="/app/projects" className="primary-button link-button">
            {translate('Manage projects')}
          </Link>
          <Link to="/app/board" className="ghost-button link-button">
            {translate('Open board')}
          </Link>
        </div>
      </motion.section>

      <motion.section className="metric-grid" variants={staggerParent}>
        <motion.article className="metric-card glass-card" variants={staggerItem} initial="rest" whileHover="hover" animate="animate">
          <span>{translate('Active projects')}</span>
          <strong>{metrics.activeProjects}</strong>
          <p className="body-copy">{translate('Private initiatives and public delivery tracks.')}</p>
        </motion.article>
        <motion.article className="metric-card glass-card" variants={staggerItem} initial="rest" whileHover="hover" animate="animate">
          <span>{translate('Completed tasks')}</span>
          <strong>{metrics.completedTasks}</strong>
          <p className="body-copy">{translate('Done items already reflected in the audit timeline.')}</p>
        </motion.article>
        <motion.article className="metric-card glass-card" variants={staggerItem} initial="rest" whileHover="hover" animate="animate">
          <span>{translate('In progress')}</span>
          <strong>{metrics.inProgressTasks}</strong>
          <p className="body-copy">{translate('Current work under active implementation and review.')}</p>
        </motion.article>
        <motion.article className="metric-card glass-card" variants={staggerItem} initial="rest" whileHover="hover" animate="animate">
          <span>{translate('Average progress')}</span>
          <strong>{metrics.avgProgress}%</strong>
          <p className="body-copy">{translate('Calculated from completed work across all project boards.')}</p>
        </motion.article>
      </motion.section>

      <motion.section className="two-column-grid" variants={staggerParent}>
        <motion.article className="page-panel" variants={staggerItem}>
          <div className="panel-headline">
            <div>
              <p className="eyebrow">{translate('Project pulse')}</p>
              <h2>{translate('Portfolio health')}</h2>
            </div>
          </div>
          <div className="card-list">
            {projectPulse.map((project) => (
              <motion.div key={project.id} variants={floatingCard} initial="rest" whileHover="hover">
              <Link to={`/app/projects/${project.id}`} className="detail-card link-card">
                <div className="detail-card-top">
                  <span className="tag">{project.code}</span>
                  <span className="risk-pill">{translate(project.risk)} {translate('Risk').toLowerCase()}</span>
                </div>
                <h3>{translate(project.name)}</h3>
                <p className="body-copy">{translate(project.summary)}</p>
                <div className="project-meta-grid">
                  <span>{translate(project.domain)}</span>
                  <span>{translate(project.permissions)}</span>
                </div>
                <div className="progress-rail">
                  <span style={{ width: `${project.progress}%` }} />
                </div>
              </Link>
              </motion.div>
            ))}
          </div>
        </motion.article>

        <motion.article className="page-panel" variants={staggerItem}>
          <div className="panel-headline">
            <div>
              <p className="eyebrow">{translate('Due next')}</p>
              <h2>{translate('Priority queue')}</h2>
            </div>
            <Link to="/app/board" className="ghost-button link-button small-link">
              {translate('Open full board')}
            </Link>
          </div>
          <div className="card-list">
            {metrics.dueSoonTasks.map((task) => (
              <motion.article key={task.id} className="detail-card" variants={floatingCard} initial="rest" whileHover="hover">
                <div className="detail-card-top">
                  <span className="tag">{task.id}</span>
                  <span className="task-priority">{translate(task.priority)}</span>
                </div>
                <h3>{task.title}</h3>
                <p className="body-copy">{task.description}</p>
                <div className="project-meta-grid">
                  <span>{task.assignee}</span>
                  <span>{task.dueDate}</span>
                </div>
              </motion.article>
            ))}
          </div>
        </motion.article>
      </motion.section>

      <motion.section className="two-column-grid" variants={staggerParent}>
        <motion.article className="page-panel" variants={staggerItem}>
          <div className="panel-headline">
            <div>
              <p className="eyebrow">{translate('Calendar')}</p>
              <h2>{translate('Upcoming events')}</h2>
            </div>
          </div>
          <div className="timeline-list">
            {events.map((event) => (
              <div key={event.id} className="timeline-item">
                <strong>{event.date}</strong>
                <div>
                  <h3>{event.title}</h3>
                  <p className="body-copy">
                    {event.time} · {event.type} · {event.owner}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.article>

        <motion.article className="page-panel" variants={staggerItem}>
          <div className="panel-headline">
            <div>
              <p className="eyebrow">{translate('Access signals')}</p>
              <h2>{translate('Live security indicators')}</h2>
            </div>
          </div>
          <div className="metric-grid nested-grid">
            {accessFeed.map((entry) => (
              <motion.article key={entry.id} className="metric-card soft-card" variants={floatingCard} initial="rest" whileHover="hover">
                <span>{translate(entry.title)}</span>
                <strong>{entry.value}</strong>
                <p className="body-copy">{translate(entry.note)}</p>
              </motion.article>
            ))}
          </div>
          <div className="timeline-list compact-list">
            {timeline.slice(0, 4).map((entry) => (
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
        </motion.article>
      </motion.section>
    </motion.div>
  );
}
