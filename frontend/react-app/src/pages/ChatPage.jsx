import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { useI18n } from '../context/I18nContext';

export default function ChatPage() {
  const { currentUser, messages, projects, sendMessage } = useAppContext();
  const { translate } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const [draft, setDraft] = useState('');

  const activeProjectId = searchParams.get('project') || projects[0]?.id || '';

  const projectRooms = useMemo(
    () =>
      projects.map((project) => ({
        ...project,
        preview: messages.filter((message) => message.projectId === project.id).slice(-1)[0]
      })),
    [messages, projects]
  );

  const activeMessages = useMemo(
    () => messages.filter((message) => message.projectId === activeProjectId),
    [activeProjectId, messages]
  );

  function handleSubmit(event) {
    event.preventDefault();

    if (!draft.trim() || !activeProjectId) {
      return;
    }

    sendMessage({ projectId: activeProjectId, text: draft });
    setDraft('');
  }

  return (
    <div className="chat-layout">
      <aside className="page-panel chat-sidebar">
        <div className="panel-headline">
          <div>
              <p className="eyebrow">{translate('Project rooms')}</p>
              <h2>{translate('Conversations')}</h2>
            </div>
          </div>

        <div className="card-list compact-card-list">
          {projectRooms.map((project) => (
            <button
              key={project.id}
              type="button"
              className={project.id === activeProjectId ? 'room-card active' : 'room-card'}
              onClick={() => setSearchParams({ project: project.id })}
            >
              <div className="detail-card-top">
                <span className="tag">{project.code}</span>
                <span>{translate(project.risk)}</span>
              </div>
              <h3>{translate(project.name)}</h3>
              <p className="body-copy">{translate(project.preview?.text || 'No messages yet.')}</p>
            </button>
          ))}
        </div>
      </aside>

      <section className="page-panel chat-main">
        <div className="panel-headline">
          <div>
            <p className="eyebrow">{translate('Realtime feed')}</p>
            <h2>{translate(projects.find((project) => project.id === activeProjectId)?.name || 'Select a room')}</h2>
          </div>
        </div>

        <div className="message-list">
          {activeMessages.map((message) => (
            <article
              key={message.id}
              className={message.author === currentUser?.name ? 'message-card own-message' : 'message-card'}
            >
              <div className="detail-card-top">
                <span className="tag">{message.author}</span>
                <span>{message.time}</span>
              </div>
              <p className="body-copy">{message.text}</p>
              <small>{translate(message.role)}</small>
            </article>
          ))}
        </div>

        <form className="composer-form" onSubmit={handleSubmit}>
          <label className="field">
            {translate('New message')}
            <textarea
              rows="4"
              maxLength="400"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder={translate('Write plain text only. Files and HTML stay disabled until backend scanning is available.')}
            />
          </label>
          <button type="submit" className="primary-button">
            {translate('Send message')}
          </button>
        </form>
      </section>
    </div>
  );
}
