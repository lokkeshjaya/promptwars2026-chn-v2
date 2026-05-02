import React, { useState } from 'react';
import { useTasks } from '../hooks/useFirestore';
import { CheckCircle2, Clock, Plus } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const MOCK_TEAM_ID = 'demo-team';

const Dashboard: React.FC = () => {
  const { tasks, loading } = useTasks(MOCK_TEAM_ID);
  const { user } = useAuth();
  
  // Example UI state to open a "new task" modal (not fully implemented in phase 1)
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="flex-1 overflow-y-auto p-8" aria-label="Dashboard Content">
      <header className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Welcome back, {user?.displayName || 'User'}</h1>
          <p className="text-slate-400 mt-1">Here's what's happening with your team today.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl flex items-center gap-2 transition-colors font-medium shadow-lg shadow-indigo-500/20"
          aria-label="Create new task"
        >
          <Plus className="w-5 h-5" aria-hidden="true" />
          <span>New Task</span>
        </button>
      </header>

      <section className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 shadow-2xl" aria-label="Task Board">
        <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
          <CheckCircle2 className="text-indigo-400 w-6 h-6" aria-hidden="true" />
          Team Tasks
        </h2>

        {loading ? (
          <div className="flex justify-center p-8">
            <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" aria-label="Loading tasks"></div>
          </div>
        ) : tasks.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-slate-700/50 rounded-2xl">
            <p className="text-slate-400">No tasks found. Create one to get started!</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {tasks.map(task => (
              <article key={task.id} className="bg-slate-800/50 hover:bg-slate-800 transition-colors border border-slate-700 p-5 rounded-2xl flex flex-col h-full" aria-labelledby={`task-title-${task.id}`}>
                <div className="flex justify-between items-start mb-4">
                  <h3 id={`task-title-${task.id}`} className="font-semibold text-slate-100">{task.title}</h3>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                    task.status === 'done' ? 'bg-green-500/10 text-green-400' :
                    task.status === 'in-progress' ? 'bg-amber-500/10 text-amber-400' :
                    'bg-slate-500/10 text-slate-400'
                  }`}>
                    {task.status}
                  </span>
                </div>
                <div className="mt-auto flex items-center justify-between text-sm text-slate-400">
                  <div className="flex items-center gap-1.5" aria-label={`Assignee: ${task.assignee || 'Unassigned'}`}>
                    <div className="w-6 h-6 bg-indigo-500/20 text-indigo-300 rounded-full flex items-center justify-center text-xs font-bold uppercase">
                      {task.assignee ? task.assignee.charAt(0) : '?'}
                    </div>
                    <span className="truncate max-w-[100px]">{task.assignee || 'Unassigned'}</span>
                  </div>
                  {task.deadline && (
                    <div className="flex items-center gap-1" aria-label={`Deadline: ${task.deadline}`}>
                      <Clock className="w-4 h-4" aria-hidden="true" />
                      <span>{task.deadline}</span>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
