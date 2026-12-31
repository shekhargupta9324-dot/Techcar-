import { Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUser, setLoading } from './store/authSlice';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { useTheme } from './context/ThemeContext';

import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import MyCars from './pages/MyCars';
import Documents from './pages/Documents';
import Recommendation from './pages/Recommendation';
import LocationFinder from './pages/LocationFinder';
import Chatbot from './pages/Chatbot';
import PaymentTracker from './pages/PaymentTracker';
import Profile from './pages/Profile';
import Forum from './pages/Forum';
import DiscussionDetail from './pages/DiscussionDetail';

const PUBLIC_PATHS = ['/', '/login', '/register'];

function App() {
  const dispatch = useDispatch();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);
  const { theme } = useTheme();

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

  return (
    <div className="min-h-screen bg-canvas text-ink font-body">
      <ToastContainer position="bottom-right" hideProgressBar theme={theme} autoClose={2500} />
      <Navbar useSidebar={useSidebar} />
      <main className={useSidebar ? 'lg:pl-64 pt-14 lg:pt-0 min-h-screen' : isPublic && location.pathname !== '/' ? 'min-h-screen' : 'pt-16 min-h-screen'}>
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
      </main>
    </div>
  );
}

export default App;
