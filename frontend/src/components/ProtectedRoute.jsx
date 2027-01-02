import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';

const ProtectedRoute = ({ adminOnly = false }) => {
  const { user, loading, signedOut } = useSelector((state) => state.auth);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-canvas">
        <div className="h-8 w-8 rounded-full border-2 border-racing/20 border-t-racing animate-spin" />
        <p className="text-sm font-medium text-ink-secondary">Opening garage workspace...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to={signedOut ? '/' : '/login'} replace />;
  }

  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
