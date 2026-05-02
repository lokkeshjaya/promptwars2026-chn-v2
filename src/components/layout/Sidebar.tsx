import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, MessageSquare, Users, LogOut, FileText, Globe } from 'lucide-react';
import { logout } from '../../services/firebase';
import { usePreferences } from '../../contexts/PreferencesContext';

const Sidebar: React.FC = () => {
  const { language, setLanguage } = usePreferences();

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-full" aria-label="Sidebar Navigation">
      <div className="p-6 flex items-center gap-3 border-b border-slate-800">
        <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center">
          <span className="text-white font-bold text-xl leading-none">A</span>
        </div>
        <span className="text-white font-semibold text-lg tracking-wide">Aura OS</span>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto" aria-label="Main Menu">
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            `flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              isActive
                ? 'bg-indigo-500/10 text-indigo-400'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
            }`
          }
          aria-label="Dashboard"
        >
          <LayoutDashboard className="w-5 h-5" aria-hidden="true" />
          <span className="font-medium">Dashboard</span>
        </NavLink>

        <NavLink
          to="/chat"
          className={({ isActive }) =>
            `flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              isActive
                ? 'bg-indigo-500/10 text-indigo-400'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
            }`
          }
          aria-label="Team Chat"
        >
          <MessageSquare className="w-5 h-5" aria-hidden="true" />
          <span className="font-medium">Team Chat</span>
        </NavLink>

        <NavLink
          to="/standups"
          className={({ isActive }) =>
            `flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              isActive
                ? 'bg-indigo-500/10 text-indigo-400'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
            }`
          }
          aria-label="Standups"
        >
          <FileText className="w-5 h-5" aria-hidden="true" />
          <span className="font-medium">Standups</span>
        </NavLink>

        <NavLink
          to="/team"
          className={({ isActive }) =>
            `flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              isActive
                ? 'bg-indigo-500/10 text-indigo-400'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
            }`
          }
          aria-label="Team Directory"
        >
          <Users className="w-5 h-5" aria-hidden="true" />
          <span className="font-medium">Directory</span>
        </NavLink>
      </nav>

      <div className="p-4 border-t border-slate-800 space-y-4">
        {/* Language Selector */}
        <div className="px-2">
          <label htmlFor="language-select" className="flex items-center gap-2 text-xs text-slate-400 mb-2 font-medium uppercase tracking-wider">
            <Globe className="w-4 h-4" /> Translation
          </label>
          <select
            id="language-select"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 text-slate-200 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-2 outline-none"
            aria-label="Preferred Language"
          >
            <option value="en">English</option>
            <option value="es">Spanish</option>
            <option value="fr">French</option>
            <option value="de">German</option>
            <option value="ja">Japanese</option>
            <option value="zh">Chinese</option>
          </select>
        </div>

        <button
          onClick={logout}
          className="flex w-full items-center gap-3 px-4 py-3 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all"
          aria-label="Sign out"
        >
          <LogOut className="w-5 h-5" aria-hidden="true" />
          <span className="font-medium">Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
