import React, { useState, useRef, useEffect } from 'react';
import { useMessages } from '../../hooks/useFirestore';
import { useAuth } from '../../contexts/AuthContext';
import { usePreferences } from '../../contexts/PreferencesContext';
import { extractTaskFromMessage } from '../../services/gemini';
import { translateText } from '../../services/translation';
import { db } from '../../services/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Send, Sparkles, Languages } from 'lucide-react';
import { Message } from '../../types';

const MOCK_TEAM_ID = 'demo-team';

const TranslatedMessage: React.FC<{ msg: Message; targetLang: string }> = ({ msg, targetLang }) => {
  const [displayText, setDisplayText] = useState(msg.text);
  const [isTranslating, setIsTranslating] = useState(false);

  useEffect(() => {
    let isMounted = true;
    
    const doTranslation = async () => {
      // Basic heuristic: if English is selected but text looks non-English, or vice-versa
      // Since we don't know source lang, we just pass to translation API.
      // To avoid huge bills, typically we'd only translate on demand or if user explicitly chose a non-en language.
      if (targetLang === 'en') {
        setDisplayText(msg.text);
        return;
      }
      
      setIsTranslating(true);
      const translated = await translateText(msg.text, targetLang);
      if (isMounted) {
        setDisplayText(translated);
        setIsTranslating(false);
      }
    };

    doTranslation();
    return () => { isMounted = false; };
  }, [msg.text, targetLang]);

  return (
    <div>
      <p className="text-sm leading-relaxed">{displayText}</p>
      {isTranslating && <span className="text-[10px] opacity-50 flex items-center gap-1 mt-1"><Languages className="w-3 h-3" /> translating...</span>}
    </div>
  );
};

const ChatWindow: React.FC = () => {
  const { messages, loading, sendMessage } = useMessages(MOCK_TEAM_ID);
  const { user } = useAuth();
  const { language } = usePreferences();
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !user) return;

    const messageText = inputText.trim();
    setIsSending(true);
    setInputText(''); // optimistic clear

    try {
      // 1. Send to Firestore
      await sendMessage(user.uid, messageText);
      
      // 2. Trigger Gemini API for Smart-Extract
      const extractedTask = await extractTaskFromMessage(messageText);
      if (extractedTask) {
        // Automatically create the task
        await addDoc(collection(db, 'Tasks'), {
          teamId: MOCK_TEAM_ID,
          title: extractedTask.title,
          assignee: extractedTask.assignee || null,
          deadline: extractedTask.deadline || null,
          status: 'todo',
          createdAt: serverTimestamp(),
        });
      }
    } catch (error) {
      console.error("Error sending message or extracting task:", error);
      // In production, we'd handle error UI
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-900/40 relative z-10" aria-label="Team Chat Window">
      <header className="p-4 border-b border-slate-800 bg-slate-900/60 backdrop-blur-md flex justify-between items-center">
        <div>
          <h2 className="font-semibold text-slate-100 flex items-center gap-2">
            # general-chat
          </h2>
          <p className="text-xs text-slate-400">Team collaboration space</p>
        </div>
        <div className="bg-indigo-500/10 text-indigo-400 text-xs px-2 py-1 rounded-full border border-indigo-500/20 flex items-center gap-1">
          <Sparkles className="w-3 h-3" /> AI Smart-Extract Active
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-4" aria-live="polite">
        {loading ? (
          <div className="flex justify-center p-4">
            <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" aria-label="Loading messages"></div>
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center text-slate-500 mt-10">
            No messages yet. Start the conversation!
          </div>
        ) : (
          messages.map(msg => {
            const isMe = msg.userId === user?.uid;
            return (
              <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[75%] rounded-2xl p-3 ${
                  isMe 
                    ? 'bg-indigo-600 text-white rounded-br-none' 
                    : 'bg-slate-800 text-slate-200 rounded-bl-none border border-slate-700'
                }`}>
                  {!isMe && <div className="text-xs text-slate-400 mb-1 font-medium">{msg.userId}</div>}
                  
                  {/* Real-time translation component */}
                  {isMe ? (
                     <p className="text-sm leading-relaxed">{msg.text}</p>
                  ) : (
                    <TranslatedMessage msg={msg} targetLang={language} />
                  )}
                  
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="p-4 border-t border-slate-800 bg-slate-900/80 backdrop-blur-md">
        <div className="relative flex items-center">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type a message or assign a task..."
            className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-xl pl-4 pr-12 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all placeholder:text-slate-500"
            aria-label="Message input"
            disabled={isSending}
          />
          <button
            type="submit"
            disabled={!inputText.trim() || isSending}
            className="absolute right-2 p-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg disabled:opacity-50 disabled:hover:bg-indigo-500 transition-colors"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        <p className="text-xs text-slate-500 mt-2 text-center">
          Try saying: "John needs to finish the API integration by Friday"
        </p>
      </form>
    </div>
  );
};

export default ChatWindow;
