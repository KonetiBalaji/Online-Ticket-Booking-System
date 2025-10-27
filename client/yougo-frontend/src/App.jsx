import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Signup from './components/Signup';
import Events from './pages/Events';
import EventDetail from './pages/EventDetail';
import MyBookings from './pages/MyBookings';
import BookingConfirmation from './pages/BookingConfirmation';
import { useAuthStore } from './store/auth';
import './App.css';

function App() {
  const token = useAuthStore((s) => s.token);
  const logout = useAuthStore((s) => s.logout);
  const [rotateGo, setRotateGo] = useState(false);

  useEffect(() => {
    setRotateGo(true); // Only rotates GO once when app loads
  }, []);

  return (
    <BrowserRouter>
      <div className="app-container">
        <div className="cloud cloud1">☁️</div>
        <div className="cloud cloud2">☁️</div>
        <div className="cloud cloud3">☁️</div>

        <div className="title-container">
          <h1 className="yougo-text">
            <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
              you
              <span className="go-wrapper">
                <span className={rotateGo ? 'go rotate-go' : 'go'}>GO</span>
                <span className="plane">✈️</span>
              </span>
            </Link>
          </h1>
          <nav style={{ marginTop: 10 }}>
            <Link to="/events" style={{ marginRight: 12 }}>Events</Link>
            {token ? (
              <>
                <Link to="/bookings" style={{ marginRight: 12 }}>My Bookings</Link>
                <button
                  className="btn btn-ghost"
                  onClick={() => { logout(); alert('Logged out successfully'); }}
                  style={{ padding: '6px 10px' }}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" style={{ marginRight: 12 }}>Login</Link>
                <Link to="/signup">Signup</Link>
              </>
            )}
          </nav>
        </div>

        <div className="content">
          <Routes>
            <Route path="/" element={<Navigate to="/events" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/events" element={<Events />} />
            <Route path="/events/:id" element={<EventDetail />} />
            <Route path="/bookings" element={token ? <MyBookings /> : <Navigate to="/login" replace />} />
            <Route path="/booking/:id/confirm" element={token ? <BookingConfirmation /> : <Navigate to="/login" replace />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
