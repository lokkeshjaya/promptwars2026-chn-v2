import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../services/firebase';
import { collection, addDoc, serverTimestamp, query, where, getDocs, orderBy } from 'firebase/firestore';
import { summarizeStandups } from '../services/gemini';
import { Sparkles, Send, FileText } from 'lucide-react';

const MOCK_TEAM_ID = 'demo-team';

const Standups: React.FC = () => {
  const { user } = useAuth();
  const [updateText, setUpdateText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [summary, setSummary] = useState<string | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!updateText.trim() || !user) return;

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'Standups'), {
        teamId: MOCK_TEAM_ID,
        userId: user.uid,
        userName: user.displayName || 'Unknown',
        text: updateText.trim(),
        createdAt: serverTimestamp(),
      });
      setUpdateText('');
    } catch (error) {
      console.error("Error submitting standup:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGenerateSummary = async () => {
    setIsSummarizing(true);
    try {
      // Get updates from the last 24 hours (for demo, just fetching recent ones)
      const q = query(
        collection(db, 'Standups'),
        where('teamId', '==', MOCK_TEAM_ID),
        orderBy('createdAt', 'desc')
        // In production, add: where('createdAt', '>=', new Date(Date.now() - 24 * 60 * 60 * 1000))
      );
      
      const snapshot = await getDocs(q);
      const updates = snapshot.docs.map(doc => `[${doc.data().userName}]: ${doc.data().text}`);
      
      const result = await summarizeStandups(updates);
      setSummary(result);
    } catch (error) {
      console.error("Error generating summary:", error);
      setSummary("Failed to generate summary.");
    } finally {
      setIsSummarizing(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-8 relative" aria-label="Standups Content">
      <header className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            <FileText className="text-indigo-400" /> Daily Stand-ups
          </h1>
          <p className="text-slate-400 mt-1">Share your daily updates and let AI summarize the team's progress.</p>
        </div>
      </header>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Submit Update Section */}
        <section className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 shadow-xl">
          <h2 className="text-xl font-semibold text-white mb-4">Post Your Update</h2>
          <form onSubmit={handleSubmit}>
            <textarea
              value={updateText}
              onChange={(e) => setUpdateText(e.target.value)}
              placeholder="What did you do yesterday? What will you do today? Any blockers?"
              className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-xl p-4 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all placeholder:text-slate-500 min-h-[150px] resize-none"
              aria-label="Standup update text"
              disabled={isSubmitting}
            />
            <div className="mt-4 flex justify-end">
              <button
                type="submit"
                disabled={!updateText.trim() || isSubmitting}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2.5 rounded-xl flex items-center gap-2 transition-colors font-medium disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                {isSubmitting ? 'Posting...' : 'Post Update'}
              </button>
            </div>
          </form>
        </section>

        {/* AI Summary Section */}
        <section className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-white flex items-center gap-2">
              <Sparkles className="text-indigo-400 w-5 h-5" /> AI Summary
            </h2>
            <button
              onClick={handleGenerateSummary}
              disabled={isSummarizing}
              className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-indigo-300 px-4 py-2 rounded-xl flex items-center gap-2 transition-colors text-sm font-medium"
            >
              {isSummarizing ? 'Generating...' : 'Generate 24h Summary'}
            </button>
          </div>

          <div className="flex-1 bg-slate-800/50 border border-slate-700 rounded-2xl p-4 text-slate-300 overflow-y-auto" aria-live="polite">
            {isSummarizing ? (
              <div className="flex items-center justify-center h-full">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-sm text-slate-400">Gemini is analyzing updates...</span>
                </div>
              </div>
            ) : summary ? (
              <div className="prose prose-invert prose-indigo max-w-none">
                {/* Basic markdown rendering workaround without installing react-markdown for speed */}
                {summary.split('\n').map((line, i) => (
                  <p key={i} className="mb-2">
                    {line.startsWith('*') || line.startsWith('-') ? (
                      <span className="flex gap-2"><span className="text-indigo-400">•</span><span>{line.substring(1)}</span></span>
                    ) : line.startsWith('#') ? (
                      <strong className="text-white block mt-4 mb-2">{line.replace(/#/g, '')}</strong>
                    ) : (
                      line
                    )}
                  </p>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-slate-500 text-center">
                Click generate to create an AI summary of all recent stand-ups.
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Standups;
