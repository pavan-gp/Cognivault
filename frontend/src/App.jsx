import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Sun, Moon, LogIn, User, History, ArrowRight } from 'lucide-react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import UploadDropzone from './components/UploadDropzone';
import AnalysisDashboard from './components/AnalysisDashboard';
import Chatbox from './components/Chatbox';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';

// Wrapper for the standard Layout
function PrivateRoute({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setIsAuthenticated(true);
    }
    setIsLoading(false);
  }, []);

  if (isLoading) return null;
  
  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center p-20 text-center">
        <h2 className="text-2xl font-bold mb-4">Authentication Required</h2>
        <p className="mb-6">Please log in to access this page.</p>
        <Link to="/auth" className="glass-button px-6 py-2 rounded-lg">Go to Login</Link>
      </div>
    );
  }
  
  return children;
}

function MainAnalyzer() {
  const [analysisResult, setAnalysisResult] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsAuthenticated(!!token);
  }, []);

  const handleReset = () => {
    setAnalysisResult(null);
  };

  return (
    <div className="flex flex-col items-center w-full">
      {!analysisResult && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16 max-w-3xl mx-auto relative z-10"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-blue-500/30 bg-blue-500/10 text-blue-400 text-sm font-medium mb-6">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
            System Live & Monitoring
          </div>
          <h2 className="text-5xl md:text-6xl font-bold mb-6 text-slate-900 dark:text-white tracking-tight leading-tight">
            AI-Powered <span className="text-gradient">Identity Validation</span>
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-400">
            Advanced CNN analysis combined with biometric liveness detection to instantly identify synthetic media and fraudulent identities with &gt;95% certainty.
          </p>
        </motion.div>
      )}

      <div className="relative z-10 w-full mb-20">
        <AnimatePresence mode="wait">
          {!isAuthenticated ? (
             <motion.div key="info" className="flex justify-center mt-10">
                <Link to="/auth" className="glass-button px-8 py-4 rounded-xl text-lg font-semibold flex items-center gap-2 text-slate-900 dark:text-white hover:text-sky-500 dark:hover:text-green-400">
                   Sign In <ArrowRight className="w-5 h-5"/>
                </Link>
             </motion.div>
          ) : !analysisResult ? (
            <motion.div key="upload" exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.3 }}>
              <UploadDropzone onAnalysisComplete={setAnalysisResult} />
            </motion.div>
          ) : (
            <motion.div key="dashboard" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}>
              <AnalysisDashboard result={analysisResult} onReset={handleReset} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Layout({ children, isDark, setIsDark }) {
  const [user, setUser] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, [location]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    window.location.href = '/';
  };

  return (
    <div className="min-h-screen relative flex flex-col">
      {/* Navbar Structure */}
      <header className="w-full border-b border-sky-100 dark:border-green-500/20 bg-white/40 dark:bg-black/40 backdrop-blur-md sticky top-0 z-50 transition-colors duration-500">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <a href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 dark:from-green-500 dark:to-emerald-600 flex items-center justify-center shadow-lg">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white leading-none">Cogni<span className="text-gradient">Vault</span></h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Deepfake KYC Engine</p>
            </div>
          </a>
          <div className="flex items-center gap-6">
            <nav className="hidden md:flex gap-6 text-sm font-medium text-slate-600 dark:text-slate-300 items-center">
              {user ? (
                <>
                  <a href="/" className={`hover:text-sky-500 dark:hover:text-green-400 flex items-center gap-1 transition-colors ${location.pathname === '/' ? 'font-bold text-slate-900 dark:text-white' : ''}`}>
                    <Shield className="w-4 h-4" /> Analyzer
                  </a>
                  <Link to="/dashboard" className={`hover:text-sky-500 dark:hover:text-green-400 flex items-center gap-1 transition-colors ${location.pathname === '/dashboard' ? 'font-bold text-slate-900 dark:text-white' : ''}`}>
                    <History className="w-4 h-4" /> History
                  </Link>
                  <div className="h-6 w-px bg-slate-300 dark:bg-slate-700 mx-2"></div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs py-1 px-2 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center gap-1">
                      <User className="w-3 h-3" /> {user.name}
                    </span>
                    <button onClick={handleLogout} className="text-xs text-red-500 hover:text-red-400 font-medium">Logout</button>
                  </div>
                </>
              ) : (
                <Link to="/auth" className="flex items-center gap-2 glass-button px-4 py-2 rounded-lg text-sm font-semibold">
                  <LogIn className="w-4 h-4" /> Sign In
                </Link>
              )}
            </nav>
            
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setIsDark(!isDark)}
                className="p-2.5 rounded-full bg-slate-200/50 dark:bg-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-300/50 dark:hover:bg-white/20 transition-all ml-1"
              >
                {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-12 md:py-16 flex flex-col items-center">
         {children}
      </main>

      {/* Decorative Background Elements */}
      <div className="bg-radial-theme"></div>

      {/* Global AI Chatbox */}
      <Chatbox />

      {/* Footer */}
      <footer className="w-full py-6 mt-auto border-t border-sky-100 dark:border-green-500/20 bg-white/40 dark:bg-black/40 backdrop-blur-md relative z-20">
        <div className="max-w-7xl mx-auto px-6 flex justify-center items-center">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
            @ Copyright Reserved Cognivault❤️
          </p>
        </div>
      </footer>
    </div>
  );
}

function App() {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  return (
    <Router>
      <Layout isDark={isDark} setIsDark={setIsDark}>
        <Routes>
          <Route path="/" element={<MainAnalyzer />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/dashboard" element={
            <PrivateRoute>
              <DashboardPage />
            </PrivateRoute>
          } />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
