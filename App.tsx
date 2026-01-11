
import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import ChatInterface from './components/ChatInterface';
import { AppState } from './types';

const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<AppState>(AppState.LANDING);
  const [lang, setLang] = useState<'ar' | 'en'>('ar');

  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  const toggleLang = () => setLang(prev => prev === 'ar' ? 'en' : 'ar');

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 selection:bg-blue-500/30">
      {currentScreen === AppState.LANDING ? (
        <LandingPage 
          onEnter={() => setCurrentScreen(AppState.CHAT)} 
          lang={lang} 
          onToggleLang={toggleLang} 
        />
      ) : (
        <ChatInterface 
          lang={lang} 
          onToggleLang={toggleLang} 
        />
      )}
    </div>
  );
};

export default App;
