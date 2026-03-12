import { createContext, useContext, useMemo, useReducer } from 'react';
import {
  accessFeed,
  eventsSeed,
  messagesSeed,
  pentestChecklist,
  projectsSeed,
  securityControls,
  tasksSeed,
  threatMatrix,
  timelineSeed,
  workspaceHighlights
} from '../data/seed';
import { buildProjectCode } from '../utils/projects';
import {
  normalizeEmail,
  sanitizeMultilineText,
  sanitizePlainText,
  toInitials
} from '../utils/security';

const AppContext = createContext(null);

const initialState = {
  session: null,
  currentUser: null,
  projects: projectsSeed,
  tasks: tasksSeed,
  events: eventsSeed,
  messages: messagesSeed,
  timeline: timelineSeed,
  accessFeed
};

function getNowParts() {
  const now = new Date();

  return {
    date: now.toISOString().slice(0, 10),
    time: new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit'
    }).format(now)
  };
}

function createTimelineEntry(scope, actor, description, projectId) {
  const { date } = getNowParts();

  return {
    id: `TL-${Date.now()}`,
    projectId,
    date,
    scope,
    actor,
    description
  };
}

function buildUser(payload, fallbackRole) {
  const email = normalizeEmail(payload.email);
  const fallbackName = email.split('@')[0].replace(/[._-]/g, ' ');
  const name = sanitizePlainText(payload.name || fallbackName)
    .split(' ')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
  const isAdmin = email.endsWith('@acme.dev') || fallbackRole === 'Administrador';

  return {
    name: name || 'Workspace User',
    role: isAdmin ? 'Administrador' : 'Miembro del proyecto',
    team: isAdmin ? 'Platform Security' : 'Product Delivery',
    email,
    initials: toInitials(name || 'Workspace User')
  };
}

function appReducer(state, action) {
  switch (action.type) {
    case 'SIGN_IN': {
      return {
        ...state,
        session: {
          id: `SESS-${Date.now()}`,
          issuedAt: Date.now()
        },
        currentUser: action.payload
      };
    }

    case 'SIGN_OUT': {
      return {
        ...state,
        session: null,
        currentUser: null
      };
    }

    case 'CREATE_PROJECT': {
      return {
        ...state,
        projects: [action.payload.project, ...state.projects],
        timeline: [action.payload.timelineEntry, ...state.timeline]
      };
    }

    case 'CREATE_TASK': {
      return {
        ...state,
        tasks: [action.payload.task, ...state.tasks],
        timeline: [action.payload.timelineEntry, ...state.timeline]
      };
    }

    case 'MOVE_TASK': {
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === action.payload.taskId ? { ...task, status: action.payload.nextStatus } : task
        ),
        timeline: [action.payload.timelineEntry, ...state.timeline]
      };
    }

    case 'CREATE_EVENT': {
      return {
        ...state,
        events: [action.payload.event, ...state.events],
        timeline: [action.payload.timelineEntry, ...state.timeline]
      };
    }

    case 'UPDATE_PROFILE': {
      return {
        ...state,
        currentUser: {
          ...state.currentUser,
          ...action.payload.profile
        },
        timeline: [action.payload.timelineEntry, ...state.timeline]
      };
    }

    case 'SEND_MESSAGE': {
      return {
        ...state,
        messages: [...state.messages, action.payload.message],
        timeline: [action.payload.timelineEntry, ...state.timeline]
      };
    }

    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const value = useMemo(() => {
    function signIn(payload) {
      const user = buildUser(payload, 'Administrador');
      dispatch({ type: 'SIGN_IN', payload: user });
      return user;
    }

    function registerAccount(payload) {
      const user = buildUser(payload, 'Miembro del proyecto');
      dispatch({ type: 'SIGN_IN', payload: user });
      return user;
    }

    function signOut() {
      dispatch({ type: 'SIGN_OUT' });
    }

    function createProject(payload) {
      const actor = state.currentUser?.name || 'Workspace User';
      const name = sanitizePlainText(payload.name);
      const projectId = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`;
      const project = {
        id: projectId,
        code: buildProjectCode(name, state.projects.length + 1),
        name,
        domain: sanitizePlainText(payload.domain),
        summary: sanitizeMultilineText(payload.summary),
        lead: sanitizePlainText(payload.lead),
        risk: sanitizePlainText(payload.risk),
        classification: sanitizePlainText(payload.classification),
        permissions: 'RBAC + policy approval',
        members: 1,
        dueDate: payload.dueDate
      };

      dispatch({
        type: 'CREATE_PROJECT',
        payload: {
          project,
          timelineEntry: createTimelineEntry('Project', actor, `Created project ${project.name}.`, projectId)
        }
      });

      return projectId;
    }

    function createTask(payload) {
      const actor = state.currentUser?.name || 'Workspace User';
      const task = {
        id: `TSK-${Date.now()}`,
        projectId: payload.projectId,
        title: sanitizePlainText(payload.title),
        description: sanitizeMultilineText(payload.description),
        priority: sanitizePlainText(payload.priority),
        status: payload.status,
        dueDate: payload.dueDate,
        assignee: sanitizePlainText(payload.assignee)
      };

      dispatch({
        type: 'CREATE_TASK',
        payload: {
          task,
          timelineEntry: createTimelineEntry('Task', actor, `Created task ${task.title}.`, task.projectId)
        }
      });
    }

    function moveTask(taskId, nextStatus) {
      const actor = state.currentUser?.name || 'Workspace User';
      const targetTask = state.tasks.find((task) => task.id === taskId);

      if (!targetTask || targetTask.status === nextStatus) {
        return;
      }

      dispatch({
        type: 'MOVE_TASK',
        payload: {
          taskId,
          nextStatus,
          timelineEntry: createTimelineEntry(
            'Board',
            actor,
            `Moved task ${targetTask.title} to ${nextStatus}.`,
            targetTask.projectId
          )
        }
      });
    }

    function createEvent(payload) {
      const actor = state.currentUser?.name || 'Workspace User';
      const event = {
        id: `EV-${Date.now()}`,
        projectId: payload.projectId,
        date: payload.date,
        time: payload.time,
        title: sanitizePlainText(payload.title),
        type: sanitizePlainText(payload.type),
        owner: sanitizePlainText(payload.owner)
      };

      dispatch({
        type: 'CREATE_EVENT',
        payload: {
          event,
          timelineEntry: createTimelineEntry('Calendar', actor, `Scheduled ${event.title}.`, event.projectId)
        }
      });
    }

    function sendMessage(payload) {
      const actor = state.currentUser?.name || 'Workspace User';
      const { time } = getNowParts();
      const message = {
        id: `MSG-${Date.now()}`,
        projectId: payload.projectId,
        author: actor,
        role: state.currentUser?.role || 'Member',
        time,
        text: sanitizeMultilineText(payload.text)
      };

      dispatch({
        type: 'SEND_MESSAGE',
        payload: {
          message,
          timelineEntry: createTimelineEntry('Chat', actor, `Posted a message in project chat.`, payload.projectId)
        }
      });
    }

    function updateProfile(payload) {
      if (!state.currentUser) {
        return;
      }

      const nextProfile = {
        name: sanitizePlainText(payload.name),
        email: normalizeEmail(payload.email),
        team: sanitizePlainText(payload.team),
        role: sanitizePlainText(payload.role),
        initials: toInitials(payload.name)
      };

      dispatch({
        type: 'UPDATE_PROFILE',
        payload: {
          profile: nextProfile,
          timelineEntry: createTimelineEntry(
            'Profile',
            nextProfile.name || state.currentUser.name,
            'Updated account profile preferences.',
            state.projects[0]?.id || 'profile'
          )
        }
      });
    }

    return {
      ...state,
      workspaceHighlights,
      securityControls,
      pentestChecklist,
      threatMatrix,
      signIn,
      registerAccount,
      signOut,
      createProject,
      createTask,
      moveTask,
      createEvent,
      sendMessage,
      updateProfile
    };
  }, [state]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('useAppContext must be used inside AppProvider.');
  }

  return context;
}
