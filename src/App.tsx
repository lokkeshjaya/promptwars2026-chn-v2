import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { PreferencesProvider } from './contexts/PreferencesContext';
import AppLayout from './components/layout/AppLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ChatWindow from './components/chat/ChatWindow';
import Standups from './pages/Standups';

function App() {
  return (
    <AuthProvider>
      <PreferencesProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<AppLayout />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="chat" element={<ChatWindow />} />
              <Route path="standups" element={<Standups />} />
              {/* Placeholder for Team view */}
              <Route path="team" element={
                <div className="p-8">
                  <h1 className="text-2xl font-bold text-white mb-4">Team Directory</h1>
                  <p className="text-slate-400">Team management coming soon.</p>
                </div>
              } />
            </Route>
          </Routes>
        </BrowserRouter>
      </PreferencesProvider>
    </AuthProvider>
  );
}

export default App;
