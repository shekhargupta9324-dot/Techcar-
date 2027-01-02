import { Routes, Route, useLocation } from 'react-router-dom';
import { useEffect, useState, lazy, Suspense } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUser, setLoading } from './store/authSlice';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import CommandPalette from './components/CommandPalette';
import { useTheme } from './context/ThemeContext';

import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const MyCars = lazy(() => import('./pages/MyCars'));
const Documents = lazy(() => import('./pages/Documents'));
const Recommendation = lazy(() => import('./pages/Recommendation'));
const LocationFinder = lazy(() => import('./pages/LocationFinder'));
const Chatbot = lazy(() => import('./pages/Chatbot'));
const PaymentTracker = lazy(() => import('./pages/PaymentTracker'));
const Profile = lazy(() => import('./pages/Profile'));
const Forum = lazy(() => import('./pages/Forum'));
const DiscussionDetail = lazy(() => import('./pages/DiscussionDetail'));

const PUBLIC_PATHS = ['/', '/login', '/register'];

const RouteFallback = () => (
  <div className="page-container space-y-5">
    <div className="h-12 w-56 rounded-xl bg-paper-muted animate-pulse" />
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="h-28 rounded-xl bg-paper border border-line animate-pulse" />
      ))}
    </div>
  </div>
);

function App() {
  const dispatch = useDispatch();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);
  const { theme } = useTheme();
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      dispatch(fetchUser());
    } else {
      dispatch(setLoading(false));
    }
  }, [dispatch]);

  const isPublic = PUBLIC_PATHS.includes(location.pathname);
  const useSidebar = Boolean(user) && !isPublic;

  useEffect(() => {
    if (!useSidebar) return;
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [useSidebar]);

  return (
    <div className="min-h-screen bg-canvas text-ink font-body">
      <ToastContainer position="bottom-right" hideProgressBar theme={theme} autoClose={2500} />
      <Navbar useSidebar={useSidebar} onOpenSearch={() => setPaletteOpen(true)} />
      {useSidebar && <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />}
      <main className={useSidebar ? 'lg:pl-64 pt-14 lg:pt-0 min-h-screen' : isPublic && location.pathname !== '/' ? 'min-h-screen' : 'pt-16 min-h-screen'}>
        <Suspense fallback={<RouteFallback />}>
          <div key={location.pathname} className="animate-page">
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/my-cars" element={<MyCars />} />
                <Route path="/documents" element={<Documents />} />
                <Route path="/recommend" element={<Recommendation />} />
                <Route path="/location" element={<LocationFinder />} />
                <Route path="/chatbot" element={<Chatbot />} />
                <Route path="/payments" element={<PaymentTracker />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/forum" element={<Forum />} />
                <Route path="/forum/:id" element={<DiscussionDetail />} />
              </Route>
            </Routes>
          </div>
        </Suspense>
      </main>
    </div>
  );
}

export default App;
