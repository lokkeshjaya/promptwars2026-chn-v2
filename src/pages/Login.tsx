import React, { useState } from 'react';
import { loginWithGoogle } from '../services/firebase';
import { LogIn, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Login: React.FC = () => {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      setError(null);
      setLoading(true);
      await loginWithGoogle();
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Failed to login with Google');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-indigo-500 rounded-full mix-blend-multiply filter blur-[128px] opacity-20 animate-blob"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-[128px] opacity-20 animate-blob animation-delay-2000"></div>

      <div className="z-10 bg-slate-900/50 backdrop-blur-xl border border-slate-800 p-8 sm:p-12 rounded-3xl shadow-2xl max-w-md w-full text-center">
        <div className="flex justify-center mb-6">
          <div className="p-3 bg-indigo-500/20 rounded-2xl">
            <Sparkles className="w-10 h-10 text-indigo-400" aria-hidden="true" />
          </div>
        </div>
        
        <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">Project Aura</h1>
        <p className="text-slate-400 mb-8 text-sm">Next-Generation Collaboration OS</p>

        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-400 text-sm p-3 rounded-lg mb-6" role="alert">
            {error}
          </div>
        )}

        <button
          onClick={handleLogin}
          disabled={loading}
          aria-label="Sign in with Google"
          className="w-full relative group overflow-hidden bg-white text-slate-900 font-semibold py-3 px-6 rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 disabled:hover:scale-100 flex items-center justify-center gap-3"
        >
          <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-indigo-100 to-purple-100 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <LogIn className="w-5 h-5 relative z-10" aria-hidden="true" />
          <span className="relative z-10">{loading ? 'Signing in...' : 'Continue with Google'}</span>
        </button>

        <div className="mt-8 text-xs text-slate-500">
          By signing in, you agree to our Terms of Service.
        </div>
      </div>
    </main>
  );
};

export default Login;
