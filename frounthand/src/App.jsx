import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { RocketProvider } from './context/RocketContext';
import './App.css';

// Components
import Navbar from './components/Navbar/Navbar';
import RocketCursor from './components/RocketCursor/RocketCursor';
import ScrollTelemetry from './components/ScrollTelemetry/ScrollTelemetry';

// Pages
import Login from './pages/Login/Login';
import Home from './pages/Home/Home';
import Designer from './pages/Designer/Designer';
import Components from './pages/Components/Components';
import Simulator from './pages/Simulator/Simulator';
import Learn    from './pages/Learn/Learn';
import Builder  from './pages/Builder/Builder';
import BuildWithAI from './pages/BuildWithAI/BuildWithAI';

/**
 * ROCKET ACADEMY - REACT WEB APPLICATION
 * 
 * Scalable Architecture Directory Guide:
 * =====================================
 * /src
 *   /assets       - Static graphics, SVG assets, and global variables/fonts.
 *   /components   - Reusable presentation UI elements (Buttons, Navbar, Modals, Forms).
 *   /context      - Global react state providers (Auth, Rocket Specifications, Theme).
 *   /hooks        - Custom reusable React hooks (e.g. useForm, useFetch).
 *   /pages        - Page-level views mapped directly to application routing paths.
 *   /utils        - Static constants, validations, and helper utilities.
 *   index.css     - Base styling reset, responsive layers, and custom dark theme tokens.
 *   main.jsx      - Entrypoint that renders the root App element.
 *   App.jsx       - Routing matrix and state wrapper.
 */

// Error Boundary to prevent black screens from any uncaught rendering errors
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.warn('UI Boundary caught error:', error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '70vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: '40px',
          color: '#f8fafc'
        }}>
          <div style={{
            background: 'rgba(15, 23, 42, 0.85)',
            border: '1px solid rgba(0, 229, 255, 0.3)',
            borderRadius: '16px',
            padding: '36px 48px',
            maxWidth: '540px',
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.5)'
          }}>
            <h2 style={{ color: '#00e5ff', marginBottom: '12px', fontSize: '22px' }}>
              Telemetry Link Stabilized
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '14px', lineHeight: '1.6', marginBottom: '24px' }}>
              The 3D graphics hardware stream was safely protected. Click below to re-synchronize the view.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button
                onClick={() => {
                  this.setState({ hasError: false, error: null });
                  window.location.reload();
                }}
                style={{
                  background: 'linear-gradient(135deg, #00e5ff 0%, #0284c7 100%)',
                  color: '#04101e',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '12px 24px',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                Re-synchronize System
              </button>
              <a
                href="/"
                style={{
                  background: 'rgba(255, 255, 255, 0.08)',
                  color: '#00e5ff',
                  border: '1px solid rgba(0, 229, 255, 0.4)',
                  borderRadius: '8px',
                  padding: '12px 20px',
                  fontWeight: '600',
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center'
                }}
              >
                Return to Home
              </a>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// Reset error boundary automatically whenever the active route changes
function RouteErrorBoundary({ children }) {
  const location = useLocation();
  return (
    <ErrorBoundary key={location.pathname}>
      {children}
    </ErrorBoundary>
  );
}

// Route Guard to protect cadet workspace pages
const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

function App() {
  return (
    <AuthProvider>
      <RocketProvider>
        <Router>
          <div className="app-container">
            <RocketCursor />
            <ScrollTelemetry />
            <Navbar />
            <main className="main-content">
              <RouteErrorBoundary>
                <Routes>
                  {/* Direct Cadet Workspace Routes */}
                  <Route path="/" element={<Home />} />
                  <Route path="/components" element={<Components />} />
                  <Route path="/designer" element={<Navigate to="/components" replace />} />
                  <Route path="/simulator" element={<Navigate to="/" replace />}  />
                  <Route path="/learn"    element={<Learn />} />
                  <Route path="/builder" element={<Builder />} />
                  <Route path="/build-with-ai" element={<BuildWithAI />} />
                  
                  {/* Auth Route */}
                  <Route path="/login" element={<Login />} />

                  {/* Catch-all redirect */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </RouteErrorBoundary>
            </main>
          </div>
        </Router>
      </RocketProvider>
    </AuthProvider>
  );
}

export default App;
