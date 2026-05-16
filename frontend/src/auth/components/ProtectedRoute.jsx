import { Navigate } from 'react-router-dom';
import { useUser } from '../../UserContext';

const ProtectedRoute = ({ allowedRoles, children }) => {
  const { user } = useUser();

  if (!user?.isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  // Stops unauthorised users
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    
    return <Navigate to="/unauthorized" replace />;
  }
  return children;
};

export default ProtectedRoute;
