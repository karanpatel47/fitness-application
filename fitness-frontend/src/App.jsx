import { useContext, useEffect, useState } from 'react';
import { Navigate, Route, BrowserRouter as Router, Routes } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AuthContext } from 'react-oauth2-code-pkce';
import { setCredentials, logout as logoutAction } from './store/authSlice';

import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import ActivityList from './components/ActivityList';
import ActivityDetails from './components/ActivityDetails';
import Profile from './components/Profile';

function App() {
  const { token, tokenData, logIn, logOut } = useContext(AuthContext);
  const dispatch = useDispatch();
  const [authReady, setAuthReady] = useState(false);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (token && tokenData) {
      dispatch(setCredentials({ token, user: tokenData }));
      setAuthReady(true);
    } else {
      setAuthReady(true);
    }
  }, [token, tokenData, dispatch]);

  const handleLogout = () => {
    dispatch(logoutAction());
    logOut();
  };

  if (!authReady) {
    return (
      <div className="login-page">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <Router>
      {!token ? (
        <div className="login-page">
          <div className="login-card">
            <h1>FitPulse</h1>
            <p>Your AI-powered fitness journey starts here.</p>
            <button className="login-btn" onClick={() => logIn()}>
              Continue with Keycloak
              <span>→</span>
            </button>
            
            <div className="login-features">
              <div className="login-feature">
                <div className="icon">🧠</div>
                <div className="title">AI Analysis</div>
                <div className="desc">Get smart insights on your workouts</div>
              </div>
              <div className="login-feature">
                <div className="icon">📊</div>
                <div className="title">Track Progress</div>
                <div className="desc">Monitor your fitness journey over time</div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="app-layout">
          <Navbar user={user} onLogout={handleLogout} />
          
          <main className="main-content">
            <Routes>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/activities" element={<ActivityList />} />
              <Route path="/activities/:id" element={<ActivityDetails />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </main>

          {/* Mobile Bottom Navigation */}
          <nav className="mobile-nav">
            <a href="/dashboard" className="mobile-nav-item active">
              <span className="nav-icon">📊</span>
              Dashboard
            </a>
            <a href="/activities" className="mobile-nav-item">
              <span className="nav-icon">🏃</span>
              Activities
            </a>
            <a href="/profile" className="mobile-nav-item">
              <span className="nav-icon">👤</span>
              Profile
            </a>
            <button className="mobile-nav-item" onClick={handleLogout} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', font: 'inherit', padding: 0 }}>
              <span className="nav-icon">🚪</span>
              Logout
            </button>
          </nav>
        </div>
      )}
    </Router>
  );
}

export default App;
