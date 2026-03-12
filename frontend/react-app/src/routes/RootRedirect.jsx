import { Navigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';

export function RootRedirect() {
  const { session } = useAppContext();

  return <Navigate to={session ? '/app/overview' : '/login'} replace />;
}
