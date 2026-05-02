import React, { createContext, useContext, useState, useEffect } from 'react';

interface PreferencesContextType {
  language: string;
  setLanguage: (lang: string) => void;
}

const PreferencesContext = createContext<PreferencesContextType>({
  language: 'en',
  setLanguage: () => {},
});

export const PreferencesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('aura_language') || 'en';
  });

  useEffect(() => {
    localStorage.setItem('aura_language', language);
  }, [language]);

  return (
    <PreferencesContext.Provider value={{ language, setLanguage }}>
      {children}
    </PreferencesContext.Provider>
  );
};

export const usePreferences = () => useContext(PreferencesContext);
